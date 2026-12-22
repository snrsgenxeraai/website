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
 *        - API_SECRET        : Strong random secret (min 32 chars), identical to
 *                              server env var GOOGLE_APPS_SCRIPT_SECRET
 *        - SPREADSHEET_ID    : Target spreadsheet ID for Student Verification
 *                              (Internships_Student_Data)
 *        - VERIFY_SHEET_NAME : Dedicated verification worksheet (default "Sheet1";
 *                              never overridden by SHEET_NAME)
 *        - ROLL_COLUMN       : Dedicated roll-number column (default "A")
 *        - SHEET_NAME        : (optional) registration database tab, default "Registrations"
 *   4. Deploy -> New deployment -> Web app:
 *        - Execute as: Me (s.n.r.s.genxeraai@gmail.com)
 *        - Who has access: Anyone (requests are still strictly authenticated
 *          via API_SECRET; never expose the Web App URL or secret in frontend code)
 */

const DEFAULT_SHEET_NAME = "Registrations";
const IDEMPOTENCY_SHEET_NAME = "IdempotencyLog";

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
      // Strictly minimal non-PII response — NO email, mobile, or payment details!
      return jsonResponse({
        ok: true,
        found: true,
        record: {
          registrationId: String(rows[i][0] || ""),
          studentName: String(rows[i][1] || ""),
          collegeName: String(rows[i][3] || ""),
          department: String(rows[i][4] || ""),
          internshipDomain: String(rows[i][8] || ""),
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

  // Dedicated verification worksheet & column — never overridden by SHEET_NAME.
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

  const lastRow = sheet.getLastRow();
  if (lastRow <= 1) {
    return jsonResponse({ ok: true, verified: false });
  }

  // Read strictly from row 2 onward (e.g. Sheet1!A2:A), never mutating the sheet.
  const rollColumn = sheet.getRange(2, colIndex, lastRow - 1, 1).getValues();
  for (let i = 0; i < rollColumn.length; i++) {
    const storedRoll = normalizeRoll(rollColumn[i][0]);
    if (!storedRoll) continue;
    if (storedRoll === rollNorm) {
      // Strictly boolean outcome — zero PII returned.
      return jsonResponse({ ok: true, verified: true });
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

    if (paymentStatus !== undefined) {
      sheet.getRange(targetRowIndex, 11).setValue(paymentStatus);
    }
    if (registrationStatus !== undefined) {
      sheet.getRange(targetRowIndex, 12).setValue(registrationStatus);
    }

    const updatedRow = sheet
      .getRange(targetRowIndex, 1, 1, HEADERS.length)
      .getValues()[0];
    return jsonResponse({ ok: true, record: rowToRecord(updatedRow) });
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
