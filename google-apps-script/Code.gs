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
const COMPANY_AUDIT_SHEET_NAME = "CompanyAuditLog";
const ADMIN_ACCOUNTS_SHEET_NAME = "AdminAccounts";
const DEFAULT_APPROVED_SHEET_NAME = "Approved_Registrations";

const COMPANY_AUDIT_HEADERS = [
  "Event ID",
  "Timestamp",
  "Admin ID",
  "Admin Email",
  "Action",
  "Target Type",
  "Target ID",
  "Outcome",
  "Metadata",
];

const ADMIN_ROLES = ["super_admin", "admin"];
const ADMIN_ACCOUNT_STATUSES = ["active", "deactivated", "removed"];
const ADMIN_ACCOUNT_HEADERS = [
  "Admin ID",
  "Email",
  "Display Name",
  "Role",
  "Status",
  "Password Hash",
  "Token Version",
  "Created At",
  "Created By",
  "Updated At",
  "Updated By",
];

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

function getCompanyAuditSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(COMPANY_AUDIT_SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(COMPANY_AUDIT_SHEET_NAME);
    sheet.appendRow(COMPANY_AUDIT_HEADERS);
    sheet.setFrozenRows(1);
    const headerRange = sheet.getRange(1, 1, 1, COMPANY_AUDIT_HEADERS.length);
    headerRange.setFontWeight("bold");
    headerRange.setBackground("#0A101D");
    headerRange.setFontColor("#F2F6FC");
    sheet.hideSheet();
  } else if (sheet.getLastRow() === 0) {
    sheet.appendRow(COMPANY_AUDIT_HEADERS);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function sanitizeAuditObject(obj, depth) {
  if (!obj || typeof obj !== "object" || depth > 3) return undefined;
  if (Array.isArray(obj)) {
    const arr = [];
    for (let i = 0; i < Math.min(obj.length, 20); i++) {
      const v = obj[i];
      if (v === null || v === undefined) continue;
      if (typeof v === "object") {
        const nested = sanitizeAuditObject(v, depth + 1);
        if (nested !== undefined) arr.push(nested);
      } else if (typeof v === "string" || typeof v === "number" || typeof v === "boolean") {
        arr.push(
          typeof v === "string"
            ? v.replace(/scrypt:[a-f0-9:]+/gi, "[REDACTED]").slice(0, 120)
            : v
        );
      }
    }
    return arr;
  }
  const sensitivePattern =
    /password|hash|secret|token|cookie|authorization|phone|mobile|roll|student|fullName|college|email/i;
  const allowedSafeKeys = {
    targetEmail: true,
    role: true,
    from: true,
    to: true,
    fromStatus: true,
    toStatus: true,
    fromPaymentStatus: true,
    toPaymentStatus: true,
    reason: true,
    format: true,
    count: true,
    syncStatus: true,
    paymentStatus: true,
    registrationStatus: true,
    previousRole: true,
    removedCount: true,
    method: true,
  };
  const safe = {};
  const keys = Object.keys(obj);
  for (let i = 0; i < keys.length; i++) {
    const k = keys[i];
    const v = obj[k];
    if (v === undefined || v === null) continue;
    if (!allowedSafeKeys[k] && sensitivePattern.test(k)) continue;
    if (typeof v === "object") {
      const nested = sanitizeAuditObject(v, depth + 1);
      if (nested !== undefined) safe[k] = nested;
    } else if (typeof v === "string" || typeof v === "number" || typeof v === "boolean") {
      safe[k] =
        typeof v === "string"
          ? v.replace(/scrypt:[a-f0-9:]+/gi, "[REDACTED]").slice(0, 120)
          : v;
    }
  }
  return safe;
}

function sanitizeAuditMetadataString(raw) {
  if (raw === null || raw === undefined) return "";
  let s = "";
  if (typeof raw === "object") {
    try {
      const cleaned = sanitizeAuditObject(raw, 0);
      s = cleaned ? JSON.stringify(cleaned) : "";
    } catch (e) {
      s = "";
    }
  } else {
    s = String(raw).trim();
  }
  if (!s) return "";
  s = s.replace(/scrypt:[a-f0-9:]+/gi, "[REDACTED]");
  if (/passwordHash/i.test(s)) {
    return "[REDACTED]";
  }
  if (s.length > 500) s = s.slice(0, 500);
  return sanitizeCell(s);
}

function recordCompanyAudit(entry) {
  try {
    const sheet = getCompanyAuditSheet();
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let suffix = "";
    for (let i = 0; i < 6; i++) {
      suffix += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    const eventId = `AUD-${Date.now().toString().slice(-6)}-${suffix}`;
    const timestamp = String(entry.timestamp || new Date().toISOString());
    const adminId = String(entry.adminId || "unknown").trim();
    const adminEmail = String(entry.adminEmail || "").trim().toLowerCase();
    const action = String(entry.action || "UNKNOWN").trim();
    const targetType = String(entry.targetType || "system").trim();
    const targetId = String(entry.targetId || "").trim();
    const outcome = String(entry.outcome || "SUCCESS").trim();
    const metadata = sanitizeAuditMetadataString(entry.metadata || "");

    sheet.appendRow([
      eventId,
      timestamp,
      sanitizeCell(adminId),
      sanitizeCell(adminEmail),
      sanitizeCell(action),
      sanitizeCell(targetType),
      sanitizeCell(targetId),
      sanitizeCell(outcome),
      metadata,
    ]);
    return { ok: true, eventId: eventId };
  } catch (err) {
    return {
      ok: false,
      error: "Failed to persist CompanyAuditLog entry.",
    };
  }
}

function handleAuditAppend(body) {
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const res = recordCompanyAudit(body.entry || {});
    if (!res.ok) {
      return jsonResponse({
        ok: false,
        code: "AUDIT_WRITE_FAILED",
        error: res.error,
      });
    }
    return jsonResponse({ ok: true, eventId: res.eventId });
  } finally {
    lock.releaseLock();
  }
}

function handleAuditList(body) {
  const sheet = getCompanyAuditSheet();
  const lastRow = sheet.getLastRow();
  if (lastRow <= 1) {
    return jsonResponse({ ok: true, entries: [] });
  }

  const filterAdminId = String(body.filterAdminId || "").trim();
  const filterAction = String(body.filterAction || "").trim();
  const filterOutcome = String(body.filterOutcome || "").trim();
  const filterEmail = String(body.filterEmail || "").trim().toLowerCase();
  const search = String(body.search || "").trim().toLowerCase();
  const rawLimit = parseInt(body.limit, 10);
  const limit =
    Number.isFinite(rawLimit) && rawLimit > 0 ? Math.min(500, rawLimit) : 200;

  const rows = sheet
    .getRange(2, 1, lastRow - 1, COMPANY_AUDIT_HEADERS.length)
    .getValues();

  const entries = [];
  for (let i = rows.length - 1; i >= 0; i--) {
    const row = rows[i];
    const item = {
      eventId: String(row[0] || ""),
      timestamp:
        row[1] instanceof Date ? row[1].toISOString() : String(row[1] || ""),
      adminId: String(row[2] || ""),
      adminEmail: String(row[3] || "").toLowerCase(),
      action: String(row[4] || ""),
      targetType: String(row[5] || ""),
      targetId: String(row[6] || ""),
      outcome: String(row[7] || ""),
      metadata: String(row[8] || ""),
    };

    if (filterAdminId && item.adminId !== filterAdminId) continue;
    if (filterAction && item.action !== filterAction) continue;
    if (filterOutcome && item.outcome !== filterOutcome) continue;
    if (filterEmail && item.adminEmail.indexOf(filterEmail) === -1) continue;
    if (
      search &&
      item.eventId.toLowerCase().indexOf(search) === -1 &&
      item.adminEmail.indexOf(search) === -1 &&
      item.action.toLowerCase().indexOf(search) === -1 &&
      item.targetId.toLowerCase().indexOf(search) === -1 &&
      item.metadata.toLowerCase().indexOf(search) === -1
    ) {
      continue;
    }

    entries.push(item);
    if (entries.length >= limit) break;
  }

  return jsonResponse({ ok: true, entries: entries });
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
    const actorAdminId = String(body.actorAdminId || "admin").trim();

    let syncWarning = "";
    let auditWarning = "";
    let deduplicated = false;
    const nowIso = new Date().toISOString();
    const rollNorm = normalizeRoll(currentRecord.rollNumber);

    // Pre-validate registrationStatus transition & duplicate-roll constraints
    // BEFORE mutating paymentStatus so rejected requests leave zero partial mutations.
    if (registrationStatus !== undefined) {
      const fromStatus = currentRecord.registrationStatus;
      if (fromStatus !== registrationStatus) {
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
      }
    }

    if (paymentStatus !== undefined) {
      const prevPaymentStatus = currentRecord.paymentStatus;
      sheet.getRange(targetRowIndex, 11).setValue(paymentStatus);
      if (paymentStatus !== prevPaymentStatus) {
        const payAudit = recordCompanyAudit({
          timestamp: nowIso,
          adminId: actorAdminId,
          adminEmail: reviewedBy || String(body.actorEmail || ""),
          action: "PAYMENT_UPDATED",
          targetType: "registration",
          targetId: registrationId,
          outcome: "SUCCESS",
          metadata: JSON.stringify({
            fromPaymentStatus: prevPaymentStatus,
            toPaymentStatus: paymentStatus,
          }),
        });
        if (!payAudit.ok) auditWarning = payAudit.error;
      }
    }

    if (registrationStatus !== undefined) {
      const fromStatus = currentRecord.registrationStatus;
      if (fromStatus === registrationStatus) {
        deduplicated = true;
      } else {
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
        const companyAction =
          registrationStatus === "Approved"
            ? "REG_APPROVED"
            : fromStatus === "Approved" && registrationStatus === "Rejected"
            ? "REG_REVOKED"
            : registrationStatus === "Rejected"
            ? "REG_REJECTED"
            : "REG_RECONSIDERED";
        const compRevAudit = recordCompanyAudit({
          timestamp: nowIso,
          adminId: actorAdminId,
          adminEmail: reviewedBy,
          action: companyAction,
          targetType: "registration",
          targetId: registrationId,
          outcome: "SUCCESS",
          metadata: JSON.stringify({
            fromStatus: fromStatus,
            toStatus: registrationStatus,
          }),
        });
        if (!compRevAudit.ok && !auditWarning) {
          auditWarning = compRevAudit.error;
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
    const actorAdminId = String(body.actorAdminId || "admin").trim();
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
        const compResyncFail = recordCompanyAudit({
          timestamp: nowIso,
          adminId: actorAdminId,
          adminEmail: actor,
          action: "REG_RESYNC",
          targetType: "registration",
          targetId: registrationId,
          outcome: "FAILED",
          metadata: JSON.stringify({
            syncStatus: "Pending Approval Sync",
            reason: syncRes.code || "SYNC_FAILED",
          }),
        });
        if (!compResyncFail.ok && !auditWarning) {
          auditWarning = compResyncFail.error;
        }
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
      const compResyncOk = recordCompanyAudit({
        timestamp: nowIso,
        adminId: actorAdminId,
        adminEmail: actor,
        action: "REG_RESYNC",
        targetType: "registration",
        targetId: registrationId,
        outcome: "SUCCESS",
        metadata: JSON.stringify({ syncStatus: "Synced" }),
      });
      if (!compResyncOk.ok && !auditWarning) auditWarning = compResyncOk.error;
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
        const compRevokeFail = recordCompanyAudit({
          timestamp: nowIso,
          adminId: actorAdminId,
          adminEmail: actor,
          action: "REG_RESYNC",
          targetType: "registration",
          targetId: registrationId,
          outcome: "FAILED",
          metadata: JSON.stringify({
            syncStatus: "Pending Revoke Sync",
            reason: revokeRes.code || "REVOKE_FAILED",
          }),
        });
        if (!compRevokeFail.ok && !auditWarning) {
          auditWarning = compRevokeFail.error;
        }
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
      const compRevokeOk = recordCompanyAudit({
        timestamp: nowIso,
        adminId: actorAdminId,
        adminEmail: actor,
        action: "REG_RESYNC",
        targetType: "registration",
        targetId: registrationId,
        outcome: "SUCCESS",
        metadata: JSON.stringify({
          syncStatus: "N/A",
          removedCount: revokeRes.removedCount,
        }),
      });
      if (!compRevokeOk.ok && !auditWarning) {
        auditWarning = compRevokeOk.error;
      }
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

function getAdminAccountsSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(ADMIN_ACCOUNTS_SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(ADMIN_ACCOUNTS_SHEET_NAME);
    sheet.appendRow(ADMIN_ACCOUNT_HEADERS);
    sheet.setFrozenRows(1);
    const headerRange = sheet.getRange(1, 1, 1, ADMIN_ACCOUNT_HEADERS.length);
    headerRange.setFontWeight("bold");
    headerRange.setBackground("#0A101D");
    headerRange.setFontColor("#F2F6FC");
    sheet.hideSheet();
  } else if (sheet.getLastRow() === 0) {
    sheet.appendRow(ADMIN_ACCOUNT_HEADERS);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function generateAdminId(existingIds) {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  for (let attempt = 0; attempt < 20; attempt++) {
    let suffix = "";
    for (let i = 0; i < 6; i++) {
      suffix += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    const candidate = `ADM-${suffix}`;
    if (!existingIds[candidate]) {
      return candidate;
    }
  }
  return `ADM-${Date.now().toString().slice(-6)}`;
}

function rowToPublicAdminAccount(row) {
  return {
    adminId: String(row[0] || "").trim(),
    email: String(row[1] || "").trim().toLowerCase(),
    displayName: String(row[2] || "").trim(),
    role: ADMIN_ROLES.includes(String(row[3] || "").trim())
      ? String(row[3]).trim()
      : "admin",
    status: ADMIN_ACCOUNT_STATUSES.includes(String(row[4] || "").trim())
      ? String(row[4]).trim()
      : "active",
    tokenVersion: Math.max(1, parseInt(row[6], 10) || 1),
    createdAt:
      row[7] instanceof Date ? row[7].toISOString() : String(row[7] || ""),
    createdBy: String(row[8] || "").trim(),
    updatedAt:
      row[9] instanceof Date ? row[9].toISOString() : String(row[9] || ""),
    updatedBy: String(row[10] || "").trim(),
  };
}

function countActiveSuperAdmins(rows, excludeAdminId) {
  let count = 0;
  for (let i = 0; i < rows.length; i++) {
    const id = String(rows[i][0] || "").trim();
    const role = String(rows[i][3] || "").trim();
    const status = String(rows[i][4] || "").trim();
    if (id !== excludeAdminId && role === "super_admin" && status === "active") {
      count++;
    }
  }
  return count;
}

function handleAdminAuthLookup(body) {
  const email = String(body.email || "").trim().toLowerCase();
  const bootstrapEmail = String(body.bootstrapEmail || "").trim().toLowerCase();
  const bootstrapDisplayName = String(
    body.bootstrapDisplayName || "Super Admin"
  ).trim();
  const bootstrapPasswordHash = String(body.bootstrapPasswordHash || "").trim();

  if (!email) {
    return jsonResponse({
      ok: false,
      code: "VALIDATION_ERROR",
      error: "Email is required.",
    });
  }

  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const sheet = getAdminAccountsSheet();
    const lastRow = sheet.getLastRow();
    const rows =
      lastRow > 1
        ? sheet.getRange(2, 1, lastRow - 1, ADMIN_ACCOUNT_HEADERS.length).getValues()
        : [];

    const existingIds = {};
    for (let i = 0; i < rows.length; i++) {
      existingIds[String(rows[i][0] || "").trim()] = true;
      const rowEmail = String(rows[i][1] || "").trim().toLowerCase();
      const rowStatus = String(rows[i][4] || "").trim();
      if (rowEmail === email && rowStatus !== "removed") {
        const pub = rowToPublicAdminAccount(rows[i]);
        return jsonResponse({
          ok: true,
          found: true,
          account: {
            ...pub,
            passwordHash: String(rows[i][5] || "").trim(),
          },
        });
      }
    }

    // Safe bootstrap of initial Super Admin from server env vars if not yet seeded
    if (bootstrapEmail && email === bootstrapEmail && bootstrapPasswordHash) {
      const adminId = generateAdminId(existingIds);
      const nowIso = new Date().toISOString();
      const newRow = [
        adminId,
        email,
        sanitizeCell(bootstrapDisplayName),
        "super_admin",
        "active",
        bootstrapPasswordHash,
        1,
        nowIso,
        "system:bootstrap",
        nowIso,
        "system:bootstrap",
      ];
      sheet.appendRow(newRow);
      appendAuditLog({
        timestamp: nowIso,
        registrationId: adminId,
        rollNumber: "",
        fromStatus: "none",
        toStatus: "super_admin:active",
        eventType: "ADMIN_BOOTSTRAP",
        actor: email,
        outcome: "SUCCESS",
        details: "Initial Super Admin bootstrapped",
      });
      recordCompanyAudit({
        timestamp: nowIso,
        adminId: adminId,
        adminEmail: email,
        action: "ADMIN_BOOTSTRAP",
        targetType: "admin_account",
        targetId: adminId,
        outcome: "SUCCESS",
        metadata: { role: "super_admin" },
      });
      return jsonResponse({
        ok: true,
        found: true,
        bootstrapped: true,
        account: {
          ...rowToPublicAdminAccount(newRow),
          passwordHash: bootstrapPasswordHash,
        },
      });
    }

    return jsonResponse({ ok: true, found: false });
  } finally {
    lock.releaseLock();
  }
}

function handleAdminSessionCheck(body) {
  const adminId = String(body.adminId || "").trim();
  if (!adminId) {
    return jsonResponse({
      ok: false,
      code: "VALIDATION_ERROR",
      error: "adminId is required.",
    });
  }
  const sheet = getAdminAccountsSheet();
  const lastRow = sheet.getLastRow();
  if (lastRow <= 1) {
    return jsonResponse({ ok: true, found: false });
  }
  const rows = sheet
    .getRange(2, 1, lastRow - 1, ADMIN_ACCOUNT_HEADERS.length)
    .getValues();
  for (let i = 0; i < rows.length; i++) {
    if (String(rows[i][0] || "").trim() === adminId) {
      return jsonResponse({
        ok: true,
        found: true,
        account: rowToPublicAdminAccount(rows[i]),
      });
    }
  }
  return jsonResponse({ ok: true, found: false });
}

function handleAdminAccountList() {
  const sheet = getAdminAccountsSheet();
  const lastRow = sheet.getLastRow();
  if (lastRow <= 1) {
    return jsonResponse({ ok: true, accounts: [] });
  }
  const rows = sheet
    .getRange(2, 1, lastRow - 1, ADMIN_ACCOUNT_HEADERS.length)
    .getValues();
  const accounts = [];
  for (let i = 0; i < rows.length; i++) {
    const pub = rowToPublicAdminAccount(rows[i]);
    if (pub.status !== "removed") {
      accounts.push(pub);
    }
  }
  return jsonResponse({ ok: true, accounts: accounts });
}

function handleAdminAccountCreate(body) {
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const email = String(body.email || "").trim().toLowerCase();
    const displayName = sanitizeCell(body.displayName || "");
    const role = String(body.role || "admin").trim();
    const passwordHash = String(body.passwordHash || "").trim();
    const actorEmail = String(body.actorEmail || "").trim().toLowerCase();
    const actorAdminId = String(body.actorAdminId || "super_admin").trim();

    if (!email || !displayName || !passwordHash || !actorEmail) {
      return jsonResponse({
        ok: false,
        code: "VALIDATION_ERROR",
        error: "email, displayName, passwordHash, and actorEmail are required.",
      });
    }
    if (!ADMIN_ROLES.includes(role)) {
      return jsonResponse({
        ok: false,
        code: "VALIDATION_ERROR",
        error: "Invalid administrator role.",
      });
    }
    if (!passwordHash.startsWith("scrypt:")) {
      return jsonResponse({
        ok: false,
        code: "VALIDATION_ERROR",
        error: "Invalid password hash format.",
      });
    }

    const sheet = getAdminAccountsSheet();
    const lastRow = sheet.getLastRow();
    const rows =
      lastRow > 1
        ? sheet.getRange(2, 1, lastRow - 1, ADMIN_ACCOUNT_HEADERS.length).getValues()
        : [];
    const existingIds = {};
    for (let i = 0; i < rows.length; i++) {
      existingIds[String(rows[i][0] || "").trim()] = true;
      const existingEmail = String(rows[i][1] || "").trim().toLowerCase();
      const existingStatus = String(rows[i][4] || "").trim();
      if (existingEmail === email && existingStatus !== "removed") {
        return jsonResponse({
          ok: false,
          code: "DUPLICATE_ADMIN_EMAIL",
          error: "An administrator account with this email already exists.",
        });
      }
    }

    const adminId = generateAdminId(existingIds);
    const nowIso = new Date().toISOString();
    const newRow = [
      adminId,
      email,
      displayName,
      role,
      "active",
      passwordHash,
      1,
      nowIso,
      sanitizeCell(actorEmail),
      nowIso,
      sanitizeCell(actorEmail),
    ];
    sheet.appendRow(newRow);

    appendAuditLog({
      timestamp: nowIso,
      registrationId: adminId,
      rollNumber: "",
      fromStatus: "none",
      toStatus: role + ":active",
      eventType: "ADMIN_CREATED",
      actor: actorEmail,
      outcome: "SUCCESS",
      details: "Created " + role + " account",
    });

    const companyAuditRes = recordCompanyAudit({
      timestamp: nowIso,
      adminId: actorAdminId,
      adminEmail: actorEmail,
      action: "ADMIN_CREATED",
      targetType: "admin_account",
      targetId: adminId,
      outcome: "SUCCESS",
      metadata: { targetEmail: email, role: role },
    });

    return jsonResponse({
      ok: true,
      account: rowToPublicAdminAccount(newRow),
      auditWarning: companyAuditRes.ok ? undefined : companyAuditRes.error,
    });
  } finally {
    lock.releaseLock();
  }
}

function handleAdminAccountUpdate(body) {
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const adminId = String(body.adminId || "").trim();
    const actorEmail = String(body.actorEmail || "").trim().toLowerCase();
    const actorAdminId = String(body.actorAdminId || "super_admin").trim();
    const nextRole = body.role !== undefined ? String(body.role).trim() : undefined;
    const nextStatus =
      body.status !== undefined ? String(body.status).trim() : undefined;
    const nextDisplayName =
      body.displayName !== undefined ? sanitizeCell(body.displayName) : undefined;
    const nextPasswordHash =
      body.passwordHash !== undefined
        ? String(body.passwordHash).trim()
        : undefined;

    if (!adminId || !actorEmail) {
      return jsonResponse({
        ok: false,
        code: "VALIDATION_ERROR",
        error: "adminId and actorEmail are required.",
      });
    }
    if (nextRole !== undefined && !ADMIN_ROLES.includes(nextRole)) {
      return jsonResponse({
        ok: false,
        code: "VALIDATION_ERROR",
        error: "Invalid role value.",
      });
    }
    if (
      nextStatus !== undefined &&
      nextStatus !== "active" &&
      nextStatus !== "deactivated"
    ) {
      return jsonResponse({
        ok: false,
        code: "VALIDATION_ERROR",
        error: "Invalid account status value.",
      });
    }
    if (nextPasswordHash !== undefined && !nextPasswordHash.startsWith("scrypt:")) {
      return jsonResponse({
        ok: false,
        code: "VALIDATION_ERROR",
        error: "Invalid password hash format.",
      });
    }

    const sheet = getAdminAccountsSheet();
    const lastRow = sheet.getLastRow();
    if (lastRow <= 1) {
      return jsonResponse({
        ok: false,
        code: "NOT_FOUND",
        error: "Administrator account not found.",
      });
    }

    const rows = sheet
      .getRange(2, 1, lastRow - 1, ADMIN_ACCOUNT_HEADERS.length)
      .getValues();
    let targetRowIndex = -1;
    let currentRow = null;
    for (let i = 0; i < rows.length; i++) {
      if (String(rows[i][0] || "").trim() === adminId) {
        targetRowIndex = i + 2;
        currentRow = rows[i];
        break;
      }
    }
    if (targetRowIndex === -1 || !currentRow || String(currentRow[4]).trim() === "removed") {
      return jsonResponse({
        ok: false,
        code: "NOT_FOUND",
        error: "Administrator account not found.",
      });
    }

    const currentRole = String(currentRow[3] || "admin").trim();
    const currentStatus = String(currentRow[4] || "active").trim();
    const currentTokenVersion = Math.max(1, parseInt(currentRow[6], 10) || 1);

    const effectiveRole = nextRole !== undefined ? nextRole : currentRole;
    const effectiveStatus = nextStatus !== undefined ? nextStatus : currentStatus;
    const targetEmail = String(currentRow[1] || "").trim().toLowerCase();

    // Prevent self-demotion or self-deactivation
    if (
      adminId === actorAdminId &&
      ((nextRole !== undefined && nextRole !== "super_admin") ||
        nextStatus === "deactivated")
    ) {
      const reason =
        nextStatus === "deactivated" ? "self_deactivation" : "self_demotion";
      recordCompanyAudit({
        timestamp: new Date().toISOString(),
        adminId: actorAdminId,
        adminEmail: actorEmail,
        action: "ADMIN_SELF_ACTION_BLOCKED",
        targetType: "admin_account",
        targetId: adminId,
        outcome: "DENIED",
        metadata: { targetEmail: targetEmail, reason: reason },
      });
      return jsonResponse({
        ok: false,
        code: "SELF_ACTION_PROTECTED",
        error: "Super Admins cannot deactivate or demote their own account.",
      });
    }

    // Protect last active Super Admin from demotion or deactivation
    if (
      currentRole === "super_admin" &&
      currentStatus === "active" &&
      (effectiveRole !== "super_admin" || effectiveStatus !== "active")
    ) {
      const remaining = countActiveSuperAdmins(rows, adminId);
      if (remaining === 0) {
        return jsonResponse({
          ok: false,
          code: "LAST_SUPER_ADMIN_PROTECTED",
          error:
            "Cannot demote or deactivate the last active Super Admin account.",
        });
      }
    }

    let shouldBumpToken = false;
    const events = [];
    const nowIso = new Date().toISOString();

    if (nextDisplayName !== undefined && nextDisplayName) {
      sheet.getRange(targetRowIndex, 3).setValue(nextDisplayName);
    }
    if (nextRole !== undefined && nextRole !== currentRole) {
      sheet.getRange(targetRowIndex, 4).setValue(nextRole);
      shouldBumpToken = true;
      events.push(["ROLE_CHANGED", currentRole, nextRole]);
    }
    if (nextStatus !== undefined && nextStatus !== currentStatus) {
      sheet.getRange(targetRowIndex, 5).setValue(nextStatus);
      if (nextStatus === "deactivated") {
        shouldBumpToken = true;
        events.push(["ADMIN_DEACTIVATED", currentStatus, nextStatus]);
      } else {
        events.push(["ADMIN_REACTIVATED", currentStatus, nextStatus]);
      }
    }
    if (nextPasswordHash !== undefined) {
      sheet.getRange(targetRowIndex, 6).setValue(nextPasswordHash);
      shouldBumpToken = true;
      events.push(["PASSWORD_RESET", "hash", "rotated"]);
    }

    if (shouldBumpToken) {
      sheet.getRange(targetRowIndex, 7).setValue(currentTokenVersion + 1);
    }
    sheet.getRange(targetRowIndex, 10).setValue(nowIso);
    sheet.getRange(targetRowIndex, 11).setValue(sanitizeCell(actorEmail));

    let companyAuditWarning = undefined;
    for (let e = 0; e < events.length; e++) {
      appendAuditLog({
        timestamp: nowIso,
        registrationId: adminId,
        rollNumber: "",
        fromStatus: events[e][1],
        toStatus: events[e][2],
        eventType: events[e][0],
        actor: actorEmail,
        outcome: "SUCCESS",
        details: shouldBumpToken ? "Session tokenVersion incremented" : "Updated",
      });
      const caRes = recordCompanyAudit({
        timestamp: nowIso,
        adminId: actorAdminId,
        adminEmail: actorEmail,
        action: events[e][0],
        targetType: "admin_account",
        targetId: adminId,
        outcome: "SUCCESS",
        metadata: {
          targetEmail: targetEmail,
          from: events[e][1],
          to: events[e][2],
        },
      });
      if (!caRes.ok) {
        companyAuditWarning = caRes.error;
      }
    }

    const updatedRow = sheet
      .getRange(targetRowIndex, 1, 1, ADMIN_ACCOUNT_HEADERS.length)
      .getValues()[0];
    return jsonResponse({
      ok: true,
      account: rowToPublicAdminAccount(updatedRow),
      auditWarning: companyAuditWarning,
    });
  } finally {
    lock.releaseLock();
  }
}

function handleAdminAccountRemove(body) {
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const adminId = String(body.adminId || "").trim();
    const actorEmail = String(body.actorEmail || "").trim().toLowerCase();
    const actorAdminId = String(body.actorAdminId || "super_admin").trim();
    if (!adminId || !actorEmail) {
      return jsonResponse({
        ok: false,
        code: "VALIDATION_ERROR",
        error: "adminId and actorEmail are required.",
      });
    }

    const sheet = getAdminAccountsSheet();
    const lastRow = sheet.getLastRow();
    if (lastRow <= 1) {
      return jsonResponse({
        ok: false,
        code: "NOT_FOUND",
        error: "Administrator account not found.",
      });
    }

    const rows = sheet
      .getRange(2, 1, lastRow - 1, ADMIN_ACCOUNT_HEADERS.length)
      .getValues();
    let targetRowIndex = -1;
    let currentRow = null;
    for (let i = 0; i < rows.length; i++) {
      if (String(rows[i][0] || "").trim() === adminId) {
        targetRowIndex = i + 2;
        currentRow = rows[i];
        break;
      }
    }
    if (targetRowIndex === -1 || !currentRow || String(currentRow[4]).trim() === "removed") {
      return jsonResponse({
        ok: false,
        code: "NOT_FOUND",
        error: "Administrator account not found.",
      });
    }

    const currentRole = String(currentRow[3] || "admin").trim();
    const currentStatus = String(currentRow[4] || "active").trim();
    const currentTokenVersion = Math.max(1, parseInt(currentRow[6], 10) || 1);
    const targetEmail = String(currentRow[1] || "").trim().toLowerCase();

    // Prevent self-removal
    if (adminId === actorAdminId) {
      recordCompanyAudit({
        timestamp: new Date().toISOString(),
        adminId: actorAdminId,
        adminEmail: actorEmail,
        action: "ADMIN_SELF_ACTION_BLOCKED",
        targetType: "admin_account",
        targetId: adminId,
        outcome: "DENIED",
        metadata: { targetEmail: targetEmail, reason: "self_removal" },
      });
      return jsonResponse({
        ok: false,
        code: "SELF_ACTION_PROTECTED",
        error: "Administrators cannot remove their own account.",
      });
    }

    if (currentRole === "super_admin" && currentStatus === "active") {
      if (countActiveSuperAdmins(rows, adminId) === 0) {
        return jsonResponse({
          ok: false,
          code: "LAST_SUPER_ADMIN_PROTECTED",
          error: "Cannot remove the last active Super Admin account.",
        });
      }
    }

    const nowIso = new Date().toISOString();
    sheet.getRange(targetRowIndex, 5).setValue("removed");
    sheet.getRange(targetRowIndex, 6).setValue("");
    sheet.getRange(targetRowIndex, 7).setValue(currentTokenVersion + 1);
    sheet.getRange(targetRowIndex, 10).setValue(nowIso);
    sheet.getRange(targetRowIndex, 11).setValue(sanitizeCell(actorEmail));

    appendAuditLog({
      timestamp: nowIso,
      registrationId: adminId,
      rollNumber: "",
      fromStatus: currentRole + ":" + currentStatus,
      toStatus: "removed",
      eventType: "ADMIN_REMOVED",
      actor: actorEmail,
      outcome: "SUCCESS",
      details: "Account removed and sessions invalidated",
    });

    const companyAuditRes = recordCompanyAudit({
      timestamp: nowIso,
      adminId: actorAdminId,
      adminEmail: actorEmail,
      action: "ADMIN_REMOVED",
      targetType: "admin_account",
      targetId: adminId,
      outcome: "SUCCESS",
      metadata: { targetEmail: targetEmail, previousRole: currentRole },
    });

    return jsonResponse({
      ok: true,
      adminId: adminId,
      auditWarning: companyAuditRes.ok ? undefined : companyAuditRes.error,
    });
  } finally {
    lock.releaseLock();
  }
}

function handleAdminDeleteRegistrations(body) {
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const rawIds = Array.isArray(body.registrationIds)
      ? body.registrationIds
      : [];
    const targetIds = {};
    let targetCount = 0;
    for (let i = 0; i < rawIds.length; i++) {
      const id = String(rawIds[i] || "").trim();
      if (id && !targetIds[id]) {
        targetIds[id] = true;
        targetCount++;
      }
    }
    const actorEmail = String(body.actorEmail || "").trim().toLowerCase();
    const actorAdminId = String(body.actorAdminId || "").trim();

    if (targetCount === 0 || targetCount > 100 || !actorEmail || !actorAdminId) {
      return jsonResponse({
        ok: false,
        code: "VALIDATION_ERROR",
        error:
          "registrationIds (1-100), actorEmail, and actorAdminId are required.",
      });
    }

    // 1. Delete matching Approved_Registrations rows first so a verification-sheet
    //    failure aborts cleanly before mutating Registrations or IdempotencyLog.
    let deletedApproved = 0;
    try {
      const approvedSheet = getApprovedSheet(false);
      if (approvedSheet) {
        const appLast = approvedSheet.getLastRow();
        if (appLast > 1) {
          const appRows = approvedSheet.getRange(2, 1, appLast - 1, 2).getValues();
          for (let i = appRows.length - 1; i >= 0; i--) {
            const regId = String(appRows[i][1] || "").trim();
            if (targetIds[regId]) {
              approvedSheet.deleteRow(i + 2);
              deletedApproved++;
            }
          }
        }
      }
    } catch (appErr) {
      return jsonResponse({
        ok: false,
        code: "DELETE_APPROVED_FAILED",
        error:
          "Aborted before deleting Registrations because Approved_Registrations could not be updated.",
      });
    }

    // 2. Delete matching IdempotencyLog rows (Registration ID is column 2)
    let deletedIdempotency = 0;
    const idemSheet = getIdempotencySheet();
    const idemLast = idemSheet.getLastRow();
    if (idemLast > 1) {
      const idemRows = idemSheet.getRange(2, 1, idemLast - 1, 2).getValues();
      for (let i = idemRows.length - 1; i >= 0; i--) {
        const regId = String(idemRows[i][1] || "").trim();
        if (targetIds[regId]) {
          idemSheet.deleteRow(i + 2);
          deletedIdempotency++;
        }
      }
    }

    // 3. Delete matching Registrations rows (Registration ID is column 1)
    let deletedRegistrations = 0;
    const regSheet = getRegistrationsSheet();
    const regLast = regSheet.getLastRow();
    if (regLast > 1) {
      const regRows = regSheet.getRange(2, 1, regLast - 1, 1).getValues();
      for (let i = regRows.length - 1; i >= 0; i--) {
        const regId = String(regRows[i][0] || "").trim();
        if (targetIds[regId]) {
          regSheet.deleteRow(i + 2);
          deletedRegistrations++;
        }
      }
    }

    const remainingRegistrations = Math.max(0, regSheet.getLastRow() - 1);
    const auditRes = recordCompanyAudit({
      timestamp: new Date().toISOString(),
      adminId: actorAdminId,
      adminEmail: actorEmail,
      action: "REG_BULK_DELETED",
      targetType: "registration",
      targetId: "bulk:" + deletedRegistrations,
      outcome: "SUCCESS",
      metadata: {
        count: deletedRegistrations,
        deletedApproved: deletedApproved,
        deletedIdempotency: deletedIdempotency,
      },
    });

    return jsonResponse({
      ok: true,
      deletedRegistrations: deletedRegistrations,
      deletedApproved: deletedApproved,
      deletedIdempotency: deletedIdempotency,
      remainingRegistrations: remainingRegistrations,
      auditWarning: auditRes.ok ? undefined : auditRes.error,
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
      case "admin_delete_registrations":
        return handleAdminDeleteRegistrations(body);
      case "admin_auth_lookup":
        return handleAdminAuthLookup(body);
      case "admin_session_check":
        return handleAdminSessionCheck(body);
      case "admin_account_list":
        return handleAdminAccountList();
      case "admin_account_create":
        return handleAdminAccountCreate(body);
      case "admin_account_update":
        return handleAdminAccountUpdate(body);
      case "admin_account_remove":
        return handleAdminAccountRemove(body);
      case "audit_log_append":
        return handleAuditAppend(body);
      case "audit_log_list":
        return handleAuditList(body);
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
