/**
 * S.N.R.S. GenXEraAI – Internship Registration Database (Google Apps Script)
 *
 * Owner Account: s.n.r.s.genxeraai@gmail.com
 * Spreadsheet Name: S.N.R.S. GenXEraAI – Internship Registration Database
 *
 * Setup (Script Properties — NEVER hardcode secrets in code):
 *   1. Open Extensions -> Apps Script from the company spreadsheet.
 *   2. Paste this file into Code.gs and save.
 *   3. Project Settings -> Script Properties -> Add:
 *        - API_SECRET          : Strong random secret (min 32 chars), identical to
 *                                server env var GOOGLE_APPS_SCRIPT_SECRET
 *        - SPREADSHEET_ID      : Target spreadsheet ID for Student Verification
 *                                (Internships_Student_Data)
 *        - VERIFY_SHEET_NAME   : Dedicated manual verification worksheet (default "Sheet1";
 *                                never overridden by SHEET_NAME; strictly read-only)
 *        - ROLL_COLUMN         : Dedicated roll-number column (default "A")
 *        - SHEET_NAME          : (optional) registration database tab, default "Registrations"
 *        - APPROVED_SHEET_NAME : (optional) GENXERAAI-managed approval tab inside
 *                                SPREADSHEET_ID, default "Approved_Registrations"
 *   4. Deploy -> New deployment -> Web app:
 *        - Execute as: Me (s.n.r.s.genxeraai@gmail.com)
 *        - Who has access: Anyone (requests are still strictly authenticated
 *          via API_SECRET; never expose the Web App URL or secret in frontend code)
 */

const DEFAULT_SHEET_NAME = "Registrations";
const IDEMPOTENCY_SHEET_NAME = "IdempotencyLog";
const REVIEW_AUDIT_SHEET_NAME = "ReviewAuditLog";
const DEFAULT_APPROVED_SHEET_NAME = "Approved_Registrations";

const HEADERS = [
  "Registration ID",
  "Student Name",
  "Roll Number",
  "College Name",
  "Department",
  "Academic Year",
  "Email Address",
  "Mobile Number",
  "Internship Domain",
  "Registration Date",
  "Payment Status",
  "Registration Status",
  "Reviewed By",
  "Reviewed At",
  "Review Action",
  "Sync Status",
];

const APPROVED_HEADERS = [
  "Roll Number",
  "Registration ID",
  "College Name",
  "Approved By",
  "Approved At",
];

const AUDIT_HEADERS = [
  "Timestamp",
  "Registration ID",
  "Roll Number",
  "From Status",
  "To Status",
  "Event Type",
  "Actor",
  "Outcome",
  "Details",
];

const PAYMENT_STATUSES = [
  "Unpaid",
  "Pending Verification",
  "Paid",
  "Refunded",
];

const REGISTRATION_STATUSES = [
  "Pending",
  "Registered",
  "Approved",
  "Rejected",
];

function jsonResponse(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(
    ContentService.MimeType.JSON
  );
}

function constantTimeEquals(a, b) {
  if (typeof a !== "string" || typeof b !== "string") return false;
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

function normalizeText(value) {
  return String(value || "")
    .trim()
    .replace(/\s+/g, " ")
    .toLowerCase();
}

function normalizeRoll(value) {
  return String(value || "")
    .trim()
    .replace(/\s+/g, "")
    .toUpperCase();
}

function sanitizeCell(value) {
  const s = String(value == null ? "" : value).trim();
  if (/^[=+\-@\t\r]/.test(s)) {
    return "'" + s;
  }
  return s;
}

function getRegistrationsSheet() {
  const props = PropertiesService.getScriptProperties();
  const sheetName = props.getProperty("SHEET_NAME") || DEFAULT_SHEET_NAME;
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(sheetName);
  if (!sheet) {
    sheet = ss.insertSheet(sheetName);
  }
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.setFrozenRows(1);
    const headerRange = sheet.getRange(1, 1, 1, HEADERS.length);
    headerRange.setFontWeight("bold");
    headerRange.setBackground("#0A101D");
    headerRange.setFontColor("#F2F6FC");
  } else if (sheet.getLastColumn() < HEADERS.length) {
    // Backward-compatible upgrade: append audit/sync headers (M-P) without touching cols A-L.
    for (let col = sheet.getLastColumn() + 1; col <= HEADERS.length; col++) {
      const cell = sheet.getRange(1, col);
      cell.setValue(HEADERS[col - 1]);
      cell.setFontWeight("bold");
      cell.setBackground("#0A101D");
      cell.setFontColor("#F2F6FC");
    }
  }
  return sheet;
}

function getIdempotencySheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(IDEMPOTENCY_SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(IDEMPOTENCY_SHEET_NAME);
    sheet.appendRow(["Idempotency Key", "Registration ID", "Created At"]);
    sheet.setFrozenRows(1);
    sheet.hideSheet();
  }
  return sheet;
}

function appendAuditLog(entry) {
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    let sheet = ss.getSheetByName(REVIEW_AUDIT_SHEET_NAME);
    if (!sheet) {
      sheet = ss.insertSheet(REVIEW_AUDIT_SHEET_NAME);
      sheet.appendRow(AUDIT_HEADERS);
      sheet.setFrozenRows(1);
      sheet.hideSheet();
    }
    sheet.appendRow([
      String(entry.timestamp || new Date().toISOString()),
      String(entry.registrationId || ""),
      sanitizeCell(normalizeRoll(entry.rollNumber || "")),
      String(entry.fromStatus || ""),
      String(entry.toStatus || ""),
      String(entry.eventType || "REVIEW"),
      sanitizeCell(entry.actor || ""),
      String(entry.outcome || "SUCCESS"),
      sanitizeCell(entry.details || ""),
    ]);
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: "Failed to persist ReviewAuditLog entry.",
    };
  }
}

function generateRegistrationId(existingIds) {
  const year = new Date().getFullYear();
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  for (let attempt = 0; attempt < 20; attempt++) {
    let suffix = "";
    for (let i = 0; i < 6; i++) {
      suffix += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    const candidate = `SNRS-GXA-${year}-${suffix}`;
    if (!existingIds[candidate]) {
      return candidate;
    }
  }
  return `SNRS-GXA-${year}-${Date.now().toString().slice(-6)}`;
}

function rowToRecord(row) {
  return {
    registrationId: String(row[0] || ""),
    studentName: String(row[1] || ""),
    rollNumber: String(row[2] || ""),
    collegeName: String(row[3] || ""),
    department: String(row[4] || ""),
    academicYear: String(row[5] || ""),
    email: String(row[6] || ""),
    mobile: String(row[7] || ""),
    internshipDomain: String(row[8] || ""),
    registrationDate:
      row[9] instanceof Date ? row[9].toISOString() : String(row[9] || ""),
    paymentStatus: String(row[10] || "Unpaid"),
    registrationStatus: String(row[11] || "Pending"),
    reviewedBy: String(row[12] || ""),
    reviewedAt:
      row[13] instanceof Date ? row[13].toISOString() : String(row[13] || ""),
    reviewAction: String(row[14] || ""),
    syncStatus: String(row[15] || "N/A"),
  };
}

function handleRegister(body) {
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const sheet = getRegistrationsSheet();
    const idemSheet = getIdempotencySheet();
    const data = body.data || {};
    const idempotencyKey = String(body.idempotencyKey || "").trim();

    const rollNorm = normalizeRoll(data.rollNumber);
    const collegeNorm = normalizeText(data.collegeName);
    const studentName = sanitizeCell(data.studentName);
    const collegeName = sanitizeCell(data.collegeName);
    const department = sanitizeCell(data.department);
    const academicYear = sanitizeCell(data.academicYear);
    const email = sanitizeCell(data.email).toLowerCase();
    const mobile = sanitizeCell(data.mobile);
    const internshipDomain = sanitizeCell(data.internshipDomain);

    if (
      !studentName ||
      !rollNorm ||
      !collegeName ||
      !department ||
      !academicYear ||
      !email ||
      !mobile ||
      !internshipDomain
    ) {
      return jsonResponse({
        ok: false,
        code: "VALIDATION_ERROR",
        error: "Missing required registration fields.",
      });
    }

    // Check idempotency key first (safe retries never create duplicates)
    if (idempotencyKey) {
      const idemRows =
        idemSheet.getLastRow() > 1
          ? idemSheet.getRange(2, 1, idemSheet.getLastRow() - 1, 2).getValues()
          : [];
      for (let i = 0; i < idemRows.length; i++) {
        if (String(idemRows[i][0]) === idempotencyKey) {
          const existingRegId = String(idemRows[i][1]);
          const found = findRecordById(sheet, existingRegId);
          return jsonResponse({
            ok: true,
            deduplicated: true,
            record: found || { registrationId: existingRegId },
          });
        }
      }
    }

    const lastRow = sheet.getLastRow();
    const rows =
      lastRow > 1 ? sheet.getRange(2, 1, lastRow - 1, HEADERS.length).getValues() : [];

    const existingIds = {};
    for (let i = 0; i < rows.length; i++) {
      existingIds[String(rows[i][0])] = true;
      const existingRoll = normalizeRoll(rows[i][2]);
      const existingCollege = normalizeText(rows[i][3]);
      if (existingRoll === rollNorm && existingCollege === collegeNorm) {
        return jsonResponse({
          ok: false,
          code: "DUPLICATE_REGISTRATION",
          error:
            "A registration already exists for this college and roll number.",
          existingRegistrationId: String(rows[i][0]),
          existingStatus: String(rows[i][11] || "Pending"),
        });
      }
    }

    const registrationId = generateRegistrationId(existingIds);
    const registrationDate = new Date().toISOString();
    const paymentStatus = PAYMENT_STATUSES.includes(data.paymentStatus)
      ? data.paymentStatus
      : "Unpaid";
    const registrationStatus = REGISTRATION_STATUSES.includes(
      data.registrationStatus
    )
      ? data.registrationStatus
      : "Pending";

    const newRow = [
      registrationId,
      studentName,
      sanitizeCell(rollNorm),
      collegeName,
      department,
      academicYear,
      email,
      mobile,
      internshipDomain,
      registrationDate,
      paymentStatus,
      registrationStatus,
      "",
      "",
      "",
      "N/A",
    ];

    sheet.appendRow(newRow);

    if (idempotencyKey) {
      idemSheet.appendRow([idempotencyKey, registrationId, registrationDate]);
    }

    return jsonResponse({
      ok: true,
      record: rowToRecord(newRow),
    });
  } finally {
    lock.releaseLock();
  }
}

function findRecordById(sheet, registrationId) {
  const lastRow = sheet.getLastRow();
  if (lastRow <= 1) return null;
  const rows = sheet
    .getRange(2, 1, lastRow - 1, HEADERS.length)
    .getValues();
  for (let i = 0; i < rows.length; i++) {
    if (String(rows[i][0]) === registrationId) {
      return rowToRecord(rows[i]);
    }
  }
  return null;
}

function handleVerify(body) {
  const sheet = getRegistrationsSheet();
  const collegeNorm = normalizeText(body.collegeName);
  const rollNorm = normalizeRoll(body.rollNumber);

  if (!collegeNorm || !rollNorm) {
    return jsonResponse({
      ok: false,
      code: "VALIDATION_ERROR",
      error: "College name and roll number are required.",
    });
  }

  const lastRow = sheet.getLastRow();
  if (lastRow <= 1) {
    return jsonResponse({ ok: true, found: false });
  }

  const rows = sheet
    .getRange(2, 1, lastRow - 1, HEADERS.length)
    .getValues();

  for (let i = 0; i < rows.length; i++) {
    if (
      normalizeText(rows[i][3]) === collegeNorm &&
      normalizeRoll(rows[i][2]) === rollNorm
    ) {
      // Strictly minimized public verification response — NO name, department,
      // domain, email, mobile, or payment details!
      return jsonResponse({
        ok: true,
        found: true,
        record: {
          registrationId: String(rows[i][0] || ""),
          registrationStatus: String(rows[i][11] || "Pending"),
        },
      });
    }
  }

  return jsonResponse({ ok: true, found: false });
}

function columnLetterToIndex(col) {
  const s = String(col || "A")
    .trim()
    .toUpperCase();
  if (/^\d+$/.test(s)) {
    const n = parseInt(s, 10);
    return n >= 1 ? n : 1;
  }
  let index = 0;
  for (let i = 0; i < s.length; i++) {
    const code = s.charCodeAt(i);
    if (code >= 65 && code <= 90) {
      index = index * 26 + (code - 64);
    }
  }
  return index >= 1 ? index : 1;
}

function getApprovedSheet(createIfMissing) {
  const props = PropertiesService.getScriptProperties();
  const spreadsheetId = String(props.getProperty("SPREADSHEET_ID") || "").trim();
  if (!spreadsheetId) {
    throw new Error("SPREADSHEET_ID script property is not configured.");
  }
  const approvedSheetName =
    String(props.getProperty("APPROVED_SHEET_NAME") || "").trim() ||
    DEFAULT_APPROVED_SHEET_NAME;
  const ss = SpreadsheetApp.openById(spreadsheetId);
  let sheet = ss.getSheetByName(approvedSheetName);
  if (!sheet) {
    if (!createIfMissing) return null;
    sheet = ss.insertSheet(approvedSheetName);
    sheet.appendRow(APPROVED_HEADERS);
    sheet.setFrozenRows(1);
    const headerRange = sheet.getRange(1, 1, 1, APPROVED_HEADERS.length);
    headerRange.setFontWeight("bold");
    headerRange.setBackground("#0A101D");
    headerRange.setFontColor("#F2F6FC");
  } else if (sheet.getLastRow() === 0 && createIfMissing) {
    sheet.appendRow(APPROVED_HEADERS);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function checkDuplicateApprovedRoll(rollNorm, registrationId) {
  const sheet = getApprovedSheet(false);
  if (!sheet) return null;
  const lastRow = sheet.getLastRow();
  if (lastRow <= 1) return null;
  const rows = sheet.getRange(2, 1, lastRow - 1, 2).getValues();
  for (let i = 0; i < rows.length; i++) {
    const existingRoll = normalizeRoll(rows[i][0]);
    const existingRegId = String(rows[i][1] || "").trim();
    if (existingRoll === rollNorm && existingRegId && existingRegId !== registrationId) {
      return existingRegId;
    }
  }
  return null;
}

function syncApprovedRoll(record, actor, timestamp) {
  try {
    const rollNorm = normalizeRoll(record.rollNumber);
    if (!rollNorm) {
      return { ok: false, code: "VALIDATION_ERROR", error: "Missing roll number." };
    }
    const sheet = getApprovedSheet(true);
    const lastRow = sheet.getLastRow();
    const rows =
      lastRow > 1 ? sheet.getRange(2, 1, lastRow - 1, APPROVED_HEADERS.length).getValues() : [];

    for (let i = 0; i < rows.length; i++) {
      const existingRoll = normalizeRoll(rows[i][0]);
      const existingRegId = String(rows[i][1] || "").trim();
      if (existingRoll === rollNorm && existingRegId && existingRegId !== record.registrationId) {
        return {
          ok: false,
          code: "DUPLICATE_APPROVED_ROLL",
          error:
            "Duplicate roll number conflict: another registration (" +
            existingRegId +
            ") already holds an active approval for this roll number.",
          conflictingRegistrationId: existingRegId,
        };
      }
      if (existingRegId === record.registrationId) {
        // Idempotent: already synced for this registration ID
        return { ok: true, alreadySynced: true };
      }
    }

    sheet.appendRow([
      sanitizeCell(rollNorm),
      record.registrationId,
      sanitizeCell(record.collegeName),
      sanitizeCell(actor),
      timestamp,
    ]);
    return { ok: true, alreadySynced: false };
  } catch (err) {
    return {
      ok: false,
      code: "SYNC_FAILED",
      error: "Unable to write to Approved_Registrations worksheet.",
    };
  }
}

function revokeApprovedRoll(registrationId) {
  try {
    const sheet = getApprovedSheet(false);
    if (!sheet) return { ok: true, removedCount: 0 };
    const lastRow = sheet.getLastRow();
    if (lastRow <= 1) return { ok: true, removedCount: 0 };
    const rows = sheet.getRange(2, 1, lastRow - 1, 2).getValues();
    let removedCount = 0;
    for (let i = rows.length - 1; i >= 0; i--) {
      const existingRegId = String(rows[i][1] || "").trim();
      if (existingRegId === registrationId) {
        sheet.deleteRow(i + 2);
        removedCount++;
      }
    }
    return { ok: true, removedCount: removedCount };
  } catch (err) {
    return {
      ok: false,
      code: "REVOKE_FAILED",
      error: "Unable to revoke record from Approved_Registrations worksheet.",
    };
  }
}

function isAllowedStatusTransition(fromStatus, toStatus) {
  if (fromStatus === toStatus) return true;
  if (fromStatus === "Pending" && (toStatus === "Approved" || toStatus === "Rejected")) return true;
  if (fromStatus === "Registered" && (toStatus === "Approved" || toStatus === "Rejected")) return true;
  if (fromStatus === "Approved" && toStatus === "Rejected") return true;
  if (fromStatus === "Rejected" && toStatus === "Pending") return true;
  return false;
}

function handleVerifyRollOnly(body) {
  const props = PropertiesService.getScriptProperties();

  const spreadsheetId =
    String(props.getProperty("SPREADSHEET_ID") || "").trim() ||
    String(body.spreadsheetId || "").trim();
  if (!spreadsheetId) {
    return jsonResponse({
      ok: false,
      code: "SERVER_MISCONFIGURED",
      error: "SPREADSHEET_ID script property is not configured.",
    });
  }

  // Dedicated manual verification worksheet & column — never overridden by SHEET_NAME.
  const sheetName =
    String(props.getProperty("VERIFY_SHEET_NAME") || "").trim() ||
    String(body.worksheetName || "").trim() ||
    "Sheet1";
  const rollColSpec =
    String(props.getProperty("ROLL_COLUMN") || "").trim() ||
    String(body.rollColumn || "").trim() ||
    "A";
  const colIndex = columnLetterToIndex(rollColSpec);

  const ss = SpreadsheetApp.openById(spreadsheetId);
  const sheet = ss.getSheetByName(sheetName);
  if (!sheet) {
    return jsonResponse({
      ok: false,
      code: "SHEET_NOT_FOUND",
      error: "Configured verification worksheet tab was not found.",
    });
  }

  const rollNorm = normalizeRoll(body.rollNumber);
  if (!rollNorm) {
    return jsonResponse({
      ok: false,
      code: "VALIDATION_ERROR",
      error: "Roll number is required.",
    });
  }

  // Step 1: Check manually maintained verification sheet (read-only).
  const lastRow = sheet.getLastRow();
  if (lastRow > 1) {
    const rollColumn = sheet.getRange(2, colIndex, lastRow - 1, 1).getValues();
    for (let i = 0; i < rollColumn.length; i++) {
      const storedRoll = normalizeRoll(rollColumn[i][0]);
      if (!storedRoll) continue;
      if (storedRoll === rollNorm) {
        return jsonResponse({ ok: true, verified: true });
      }
    }
  }

  // Step 2: Check GENXERAAI-managed Approved_Registrations sheet.
  const approvedSheetName =
    String(props.getProperty("APPROVED_SHEET_NAME") || "").trim() ||
    DEFAULT_APPROVED_SHEET_NAME;
  const approvedSheet = ss.getSheetByName(approvedSheetName);
  if (approvedSheet && approvedSheet.getLastRow() > 1) {
    const approvedRows = approvedSheet
      .getRange(2, 1, approvedSheet.getLastRow() - 1, 1)
      .getValues();
    for (let i = 0; i < approvedRows.length; i++) {
      const storedApprovedRoll = normalizeRoll(approvedRows[i][0]);
      if (!storedApprovedRoll) continue;
      if (storedApprovedRoll === rollNorm) {
        return jsonResponse({ ok: true, verified: true });
      }
    }
  }

  return jsonResponse({ ok: true, verified: false });
}

function handleAdminList() {
  const sheet = getRegistrationsSheet();
  const lastRow = sheet.getLastRow();
  if (lastRow <= 1) {
    return jsonResponse({ ok: true, records: [] });
  }
  const rows = sheet
    .getRange(2, 1, lastRow - 1, HEADERS.length)
    .getValues();
  const records = rows.map(rowToRecord);
  return jsonResponse({ ok: true, records: records });
}

function handleAdminUpdate(body) {
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const registrationId = String(body.registrationId || "").trim();
    const paymentStatus = body.paymentStatus;
    const registrationStatus = body.registrationStatus;
    const reviewedBy = String(body.reviewedBy || "").trim();

    if (!registrationId) {
      return jsonResponse({
        ok: false,
        code: "VALIDATION_ERROR",
        error: "registrationId is required.",
      });
    }

    if (
      paymentStatus !== undefined &&
      !PAYMENT_STATUSES.includes(paymentStatus)
    ) {
      return jsonResponse({
        ok: false,
        code: "VALIDATION_ERROR",
        error: "Invalid paymentStatus value.",
      });
    }

    if (
      registrationStatus !== undefined &&
      !REGISTRATION_STATUSES.includes(registrationStatus)
    ) {
      return jsonResponse({
        ok: false,
        code: "VALIDATION_ERROR",
        error: "Invalid registrationStatus value.",
      });
    }

    if (registrationStatus !== undefined && !reviewedBy) {
      return jsonResponse({
        ok: false,
        code: "VALIDATION_ERROR",
        error: "Authenticated reviewer identity is required for status changes.",
      });
    }

    const sheet = getRegistrationsSheet();
    const lastRow = sheet.getLastRow();
    if (lastRow <= 1) {
      return jsonResponse({
        ok: false,
        code: "NOT_FOUND",
        error: "Registration record not found.",
      });
    }

    const ids = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
    let targetRowIndex = -1;
    for (let i = 0; i < ids.length; i++) {
      if (String(ids[i][0]) === registrationId) {
        targetRowIndex = i + 2;
        break;
      }
    }

    if (targetRowIndex === -1) {
      return jsonResponse({
        ok: false,
        code: "NOT_FOUND",
        error: "Registration record not found.",
      });
    }

    const currentRow = sheet
      .getRange(targetRowIndex, 1, 1, HEADERS.length)
      .getValues()[0];
    const currentRecord = rowToRecord(currentRow);

    if (paymentStatus !== undefined) {
      sheet.getRange(targetRowIndex, 11).setValue(paymentStatus);
    }

    let syncWarning = "";
    let auditWarning = "";
    let deduplicated = false;

    if (registrationStatus !== undefined) {
      const fromStatus = currentRecord.registrationStatus;
      if (fromStatus === registrationStatus) {
        deduplicated = true;
      } else {
        if (!isAllowedStatusTransition(fromStatus, registrationStatus)) {
          return jsonResponse({
            ok: false,
            code: "INVALID_TRANSITION",
            error:
              "Status transition from " +
              fromStatus +
              " to " +
              registrationStatus +
              " is not permitted.",
          });
        }

        const nowIso = new Date().toISOString();
        const rollNorm = normalizeRoll(currentRecord.rollNumber);

        // Pre-check duplicate approved roll BEFORE mutating Registrations to Approved
        if (registrationStatus === "Approved") {
          try {
            const conflictingId = checkDuplicateApprovedRoll(rollNorm, registrationId);
            if (conflictingId) {
              const dupAudit = appendAuditLog({
                timestamp: nowIso,
                registrationId: registrationId,
                rollNumber: rollNorm,
                fromStatus: fromStatus,
                toStatus: registrationStatus,
                eventType: "SYNC",
                actor: reviewedBy,
                outcome: "FAILED",
                details: "Duplicate roll conflict with " + conflictingId,
              });
              if (!dupAudit.ok) {
                auditWarning = dupAudit.error;
              }
              return jsonResponse({
                ok: false,
                code: "DUPLICATE_APPROVED_ROLL",
                error:
                  "Duplicate roll number conflict: registration " +
                  conflictingId +
                  " already holds an active approval for this roll number.",
                conflictingRegistrationId: conflictingId,
                ...(auditWarning ? { auditWarning: auditWarning } : {}),
              });
            }
          } catch (preErr) {
            // Verification spreadsheet unreachable during pre-check; proceed and mark Pending Approval Sync
          }
        }

        const reviewAction =
          registrationStatus === "Approved"
            ? "Approved"
            : fromStatus === "Approved" && registrationStatus === "Rejected"
            ? "Revoked"
            : registrationStatus === "Rejected"
            ? "Rejected"
            : "Reconsidered";

        sheet.getRange(targetRowIndex, 12).setValue(registrationStatus);
        sheet.getRange(targetRowIndex, 13).setValue(sanitizeCell(reviewedBy));
        sheet.getRange(targetRowIndex, 14).setValue(nowIso);
        sheet.getRange(targetRowIndex, 15).setValue(reviewAction);

        const reviewAudit = appendAuditLog({
          timestamp: nowIso,
          registrationId: registrationId,
          rollNumber: rollNorm,
          fromStatus: fromStatus,
          toStatus: registrationStatus,
          eventType: "REVIEW",
          actor: reviewedBy,
          outcome: "SUCCESS",
          details: reviewAction,
        });
        if (!reviewAudit.ok) {
          auditWarning = reviewAudit.error;
        }

        if (registrationStatus === "Approved") {
          const syncRes = syncApprovedRoll(currentRecord, reviewedBy, nowIso);
          if (syncRes.ok) {
            sheet.getRange(targetRowIndex, 16).setValue("Synced");
            const syncAudit = appendAuditLog({
              timestamp: nowIso,
              registrationId: registrationId,
              rollNumber: rollNorm,
              fromStatus: fromStatus,
              toStatus: registrationStatus,
              eventType: "SYNC",
              actor: reviewedBy,
              outcome: "SUCCESS",
              details: syncRes.alreadySynced ? "Already synced" : "Added to Approved_Registrations",
            });
            if (!syncAudit.ok) auditWarning = syncAudit.error;
          } else {
            sheet.getRange(targetRowIndex, 16).setValue("Pending Approval Sync");
            syncWarning = syncRes.error;
            const failAudit = appendAuditLog({
              timestamp: nowIso,
              registrationId: registrationId,
              rollNumber: rollNorm,
              fromStatus: fromStatus,
              toStatus: registrationStatus,
              eventType: "SYNC",
              actor: reviewedBy,
              outcome: "FAILED",
              details: syncRes.error,
            });
            if (!failAudit.ok) auditWarning = failAudit.error;
          }
        } else {
          // Rejected or Pending (reconsideration): ensure any GENXERAAI-owned approval is removed
          const revokeRes = revokeApprovedRoll(registrationId);
          if (revokeRes.ok) {
            sheet.getRange(targetRowIndex, 16).setValue("N/A");
            if (fromStatus === "Approved" || revokeRes.removedCount > 0) {
              const revAudit = appendAuditLog({
                timestamp: nowIso,
                registrationId: registrationId,
                rollNumber: rollNorm,
                fromStatus: fromStatus,
                toStatus: registrationStatus,
                eventType: "REVOKE",
                actor: reviewedBy,
                outcome: "SUCCESS",
                details: "Removed " + revokeRes.removedCount + " row(s) from Approved_Registrations",
              });
              if (!revAudit.ok) auditWarning = revAudit.error;
            }
          } else {
            sheet.getRange(targetRowIndex, 16).setValue("Pending Revoke Sync");
            syncWarning = revokeRes.error;
            const revFailAudit = appendAuditLog({
              timestamp: nowIso,
              registrationId: registrationId,
              rollNumber: rollNorm,
              fromStatus: fromStatus,
              toStatus: registrationStatus,
              eventType: "REVOKE",
              actor: reviewedBy,
              outcome: "FAILED",
              details: revokeRes.error,
            });
            if (!revFailAudit.ok) auditWarning = revFailAudit.error;
          }
        }
      }
    }

    const updatedRow = sheet
      .getRange(targetRowIndex, 1, 1, HEADERS.length)
      .getValues()[0];
    return jsonResponse({
      ok: true,
      record: rowToRecord(updatedRow),
      ...(deduplicated ? { deduplicated: true } : {}),
      ...(syncWarning ? { syncWarning: syncWarning } : {}),
      ...(auditWarning ? { auditWarning: auditWarning } : {}),
    });
  } finally {
    lock.releaseLock();
  }
}

function handleAdminResync(body) {
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const registrationId = String(body.registrationId || "").trim();
    const actor = String(body.reviewedBy || "").trim();
    if (!registrationId || !actor) {
      return jsonResponse({
        ok: false,
        code: "VALIDATION_ERROR",
        error: "registrationId and authenticated reviewer identity are required.",
      });
    }

    const sheet = getRegistrationsSheet();
    const lastRow = sheet.getLastRow();
    if (lastRow <= 1) {
      return jsonResponse({
        ok: false,
        code: "NOT_FOUND",
        error: "Registration record not found.",
      });
    }

    const ids = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
    let targetRowIndex = -1;
    for (let i = 0; i < ids.length; i++) {
      if (String(ids[i][0]) === registrationId) {
        targetRowIndex = i + 2;
        break;
      }
    }
    if (targetRowIndex === -1) {
      return jsonResponse({
        ok: false,
        code: "NOT_FOUND",
        error: "Registration record not found.",
      });
    }

    const currentRow = sheet
      .getRange(targetRowIndex, 1, 1, HEADERS.length)
      .getValues()[0];
    const currentRecord = rowToRecord(currentRow);
    const currentStatus = currentRecord.registrationStatus;
    const rollNorm = normalizeRoll(currentRecord.rollNumber);
    const nowIso = new Date().toISOString();

    let syncWarning = "";
    let auditWarning = "";

    // Stale retry protection: always enforce the registration's CURRENT status
    if (currentStatus === "Approved") {
      const syncRes = syncApprovedRoll(currentRecord, actor, nowIso);
      if (!syncRes.ok) {
        sheet.getRange(targetRowIndex, 16).setValue("Pending Approval Sync");
        const failAudit = appendAuditLog({
          timestamp: nowIso,
          registrationId: registrationId,
          rollNumber: rollNorm,
          fromStatus: currentStatus,
          toStatus: currentStatus,
          eventType: "RESYNC",
          actor: actor,
          outcome: "FAILED",
          details: syncRes.error,
        });
        if (!failAudit.ok) auditWarning = failAudit.error;
        return jsonResponse({
          ok: false,
          code: syncRes.code || "SYNC_FAILED",
          error: syncRes.error,
          ...(syncRes.conflictingRegistrationId
            ? { conflictingRegistrationId: syncRes.conflictingRegistrationId }
            : {}),
          ...(auditWarning ? { auditWarning: auditWarning } : {}),
        });
      }
      sheet.getRange(targetRowIndex, 16).setValue("Synced");
      const okAudit = appendAuditLog({
        timestamp: nowIso,
        registrationId: registrationId,
        rollNumber: rollNorm,
        fromStatus: currentStatus,
        toStatus: currentStatus,
        eventType: "RESYNC",
        actor: actor,
        outcome: "SUCCESS",
        details: "Synchronized Approved_Registrations",
      });
      if (!okAudit.ok) auditWarning = okAudit.error;
    } else {
      // Pending, Registered, or Rejected: NEVER approve on retry; ensure revoked if needed
      const revokeRes = revokeApprovedRoll(registrationId);
      if (!revokeRes.ok) {
        sheet.getRange(targetRowIndex, 16).setValue("Pending Revoke Sync");
        const failRevAudit = appendAuditLog({
          timestamp: nowIso,
          registrationId: registrationId,
          rollNumber: rollNorm,
          fromStatus: currentStatus,
          toStatus: currentStatus,
          eventType: "RESYNC",
          actor: actor,
          outcome: "FAILED",
          details: revokeRes.error,
        });
        if (!failRevAudit.ok) auditWarning = failRevAudit.error;
        return jsonResponse({
          ok: false,
          code: revokeRes.code || "REVOKE_FAILED",
          error: revokeRes.error,
          ...(auditWarning ? { auditWarning: auditWarning } : {}),
        });
      }
      sheet.getRange(targetRowIndex, 16).setValue("N/A");
      const okRevAudit = appendAuditLog({
        timestamp: nowIso,
        registrationId: registrationId,
        rollNumber: rollNorm,
        fromStatus: currentStatus,
        toStatus: currentStatus,
        eventType: "RESYNC",
        actor: actor,
        outcome: "SUCCESS",
        details: "Verified revocation (" + revokeRes.removedCount + " row(s) removed)",
      });
      if (!okRevAudit.ok) auditWarning = okRevAudit.error;
    }

    const updatedRow = sheet
      .getRange(targetRowIndex, 1, 1, HEADERS.length)
      .getValues()[0];
    return jsonResponse({
      ok: true,
      record: rowToRecord(updatedRow),
      ...(syncWarning ? { syncWarning: syncWarning } : {}),
      ...(auditWarning ? { auditWarning: auditWarning } : {}),
    });
  } finally {
    lock.releaseLock();
  }
}

function doPost(e) {
  try {
    const props = PropertiesService.getScriptProperties();
    const configuredSecret = props.getProperty("API_SECRET");
    if (!configuredSecret || configuredSecret.length < 16) {
      return jsonResponse({
        ok: false,
        code: "SERVER_MISCONFIGURED",
        error: "API_SECRET script property is not configured.",
      });
    }

    const body =
      e && e.postData && e.postData.contents
        ? JSON.parse(e.postData.contents)
        : {};

    if (!constantTimeEquals(String(body.secret || ""), configuredSecret)) {
      return jsonResponse({
        ok: false,
        code: "UNAUTHORIZED",
        error: "Unauthorized API request.",
      });
    }

    switch (body.action) {
      case "register":
        return handleRegister(body);
      case "verify":
        return handleVerify(body);
      case "verify_roll":
        return handleVerifyRollOnly(body);
      case "admin_list":
        return handleAdminList();
      case "admin_update":
        return handleAdminUpdate(body);
      case "admin_resync":
        return handleAdminResync(body);
      default:
        return jsonResponse({
          ok: false,
          code: "INVALID_ACTION",
          error: "Unsupported action.",
        });
    }
  } catch (err) {
    return jsonResponse({
      ok: false,
      code: "INTERNAL_ERROR",
      error: "Failed to process spreadsheet request.",
    });
  }
}

function doGet() {
  return jsonResponse({
    ok: false,
    code: "METHOD_NOT_ALLOWED",
    error: "Use authenticated POST requests only.",
  });
}
