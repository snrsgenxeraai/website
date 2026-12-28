import assert from "node:assert/strict";
import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import test from "node:test";
import vm from "node:vm";

const require = createRequire(import.meta.url);
const audit = require("./audit.ts") as typeof import("./audit");

test("sanitizeAuditMetadata strips sensitive keys and scrypt hashes while keeping safe fields", () => {
  const result = audit.sanitizeAuditMetadata({
    targetEmail: "admin2@example.com",
    role: "admin",
    password: "plaintext-password",
    passwordHash: "scrypt:0123456789abcdef:fedcba9876543210",
    sessionSecret: "super-secret",
    studentPhone: "9876543210",
    rollNumber: "26CSU131",
    from: "Pending",
    to: "Approved",
  });

  const parsed = JSON.parse(result) as Record<string, unknown>;
  assert.equal(parsed.targetEmail, "admin2@example.com");
  assert.equal(parsed.role, "admin");
  assert.equal(parsed.from, "Pending");
  assert.equal(parsed.to, "Approved");
  assert.equal("password" in parsed, false);
  assert.equal("passwordHash" in parsed, false);
  assert.equal("sessionSecret" in parsed, false);
  assert.equal("studentPhone" in parsed, false);
  assert.equal("rollNumber" in parsed, false);
});

test("sanitizeAuditMetadata redacts embedded scrypt hashes in plain strings", () => {
  const result = audit.sanitizeAuditMetadata(
    "attempted scrypt:abcdef123456:123456abcdef"
  );
  assert.equal(result, "attempted [REDACTED]");
});

test("buildAuditQueryParams enforces own adminId and drops adminEmail for standard admin", () => {
  const params = audit.buildAuditQueryParams(
    { adminId: "ADM-002", role: "admin" },
    {
      action: "LOGIN_SUCCESS",
      outcome: "SUCCESS",
      adminEmail: "other@example.com",
      search: "ADM-001",
      limit: 9999,
    }
  );

  assert.equal(params.filterAdminId, "ADM-002");
  assert.equal(params.filterEmail, undefined);
  assert.equal(params.filterAction, "LOGIN_SUCCESS");
  assert.equal(params.filterOutcome, "SUCCESS");
  assert.equal(params.search, "ADM-001");
  assert.equal(params.limit, 500);
});

test("buildAuditQueryParams allows company-wide and adminEmail filtering for super_admin", () => {
  const params = audit.buildAuditQueryParams(
    { adminId: "ADM-001", role: "super_admin" },
    {
      adminEmail: "Admin2@Example.com",
      limit: 50,
    }
  );

  assert.equal(params.filterAdminId, undefined);
  assert.equal(params.filterEmail, "admin2@example.com");
  assert.equal(params.limit, 50);
});

test("filterAuditEntriesForSession isolates standard admin to own entries only", () => {
  const entries = [
    {
      eventId: "AUD-1",
      timestamp: "2026-12-27T10:00:00.000Z",
      adminId: "ADM-001",
      adminEmail: "super@example.com",
      action: "LOGIN_SUCCESS",
      targetType: "admin_session",
      targetId: "ADM-001",
      outcome: "SUCCESS",
      metadata: "",
    },
    {
      eventId: "AUD-2",
      timestamp: "2026-12-27T10:05:00.000Z",
      adminId: "ADM-002",
      adminEmail: "admin2@example.com",
      action: "REG_APPROVED",
      targetType: "registration",
      targetId: "SNRS-GXA-2026-TEST",
      outcome: "SUCCESS",
      metadata: "",
    },
  ];

  const superView = audit.filterAuditEntriesForSession(entries, {
    adminId: "ADM-001",
    role: "super_admin",
  });
  assert.equal(superView.length, 2);

  const standardView = audit.filterAuditEntriesForSession(entries, {
    adminId: "ADM-002",
    role: "admin",
  });
  assert.equal(standardView.length, 1);
  assert.equal(standardView[0].eventId, "AUD-2");
});

test("sanitizeAuditMetadata recursively strips nested sensitive keys and redacts scrypt strings", () => {
  const result = audit.sanitizeAuditMetadata({
    targetEmail: "admin2@example.com",
    nested: {
      from: "Pending",
      to: "Approved",
      secretToken: "should-be-dropped",
      deep: ["scrypt:112233:445566", "ok"],
    },
  });

  const parsed = JSON.parse(result) as {
    targetEmail: string;
    nested: { from: string; to: string; deep: string[]; secretToken?: string };
  };
  assert.equal(parsed.targetEmail, "admin2@example.com");
  assert.equal(parsed.nested.from, "Pending");
  assert.equal(parsed.nested.to, "Approved");
  assert.equal("secretToken" in parsed.nested, false);
  assert.deepEqual(parsed.nested.deep, ["[REDACTED]", "ok"]);
});

function createAppsScriptHarness(initialSheets: Record<string, unknown[][]>) {
  const sheets = new Map<string, unknown[][]>();
  for (const [name, rows] of Object.entries(initialSheets)) {
    sheets.set(
      name,
      rows.map((r) => [...r])
    );
  }

  function makeSheet(name: string) {
    const getRows = () => sheets.get(name) || [];
    return {
      appendRow(row: unknown[]) {
        const rows = getRows();
        rows.push([...row]);
        sheets.set(name, rows);
      },
      deleteRow(rowNum: number) {
        const rows = getRows();
        if (rowNum >= 1 && rowNum <= rows.length) {
          rows.splice(rowNum - 1, 1);
          sheets.set(name, rows);
        }
      },
      getLastRow() {
        return getRows().length;
      },
      getLastColumn() {
        const rows = getRows();
        return rows.length > 0 ? rows[0].length : 0;
      },
      getRange(row: number, col: number, numRows = 1, numCols = 1) {
        return {
          getValues() {
            const rows = getRows();
            const out: unknown[][] = [];
            for (let r = 0; r < numRows; r++) {
              const src = rows[row - 1 + r] || [];
              const slice: unknown[] = [];
              for (let c = 0; c < numCols; c++) {
                slice.push(src[col - 1 + c] ?? "");
              }
              out.push(slice);
            }
            return out;
          },
          setValue(val: unknown) {
            const rows = getRows();
            while (rows.length < row) rows.push([]);
            while (rows[row - 1].length < col) rows[row - 1].push("");
            rows[row - 1][col - 1] = val;
            sheets.set(name, rows);
          },
          setFontWeight() {},
          setBackground() {},
          setFontColor() {},
        };
      },
      setFrozenRows() {},
      hideSheet() {},
    };
  }

  const spreadsheet = {
    getSheetByName(name: string) {
      return sheets.has(name) ? makeSheet(name) : null;
    },
    insertSheet(name: string) {
      sheets.set(name, []);
      return makeSheet(name);
    },
  };

  const context: Record<string, unknown> = {
    SpreadsheetApp: {
      getActiveSpreadsheet: () => spreadsheet,
      openById: () => {
        if (sheets.has("Approved_Registrations")) {
          return spreadsheet;
        }
        throw new Error("Verification sheet unavailable");
      },
    },
    PropertiesService: {
      getScriptProperties: () => ({
        getProperty: (k: string) =>
          k === "SPREADSHEET_ID" && sheets.has("Approved_Registrations")
            ? "STAGING_VERIFY_ID"
            : "",
      }),
    },
    LockService: {
      getScriptLock: () => ({
        waitLock() {},
        releaseLock() {},
      }),
    },
    ContentService: {
      MimeType: { JSON: "application/json" },
      createTextOutput: (text: string) => ({
        text,
        setMimeType() {
          return this;
        },
        getContent() {
          return text;
        },
      }),
    },
  };

  const codePath = path.resolve(process.cwd(), "google-apps-script/Code.gs");
  const code = fs.readFileSync(codePath, "utf8");
  vm.runInNewContext(code, context);
  return { context, sheets };
}

test("Code.gs sanitizeAuditMetadataString serializes objects as JSON and strips sensitive keys", () => {
  const { context } = createAppsScriptHarness({});
  const fn = context.sanitizeAuditMetadataString as (raw: unknown) => string;
  const serialized = fn({
    targetEmail: "admin2@example.com",
    role: "admin",
    password: "secret",
  });
  assert.notEqual(serialized, "[object Object]");
  const parsed = JSON.parse(serialized) as Record<string, unknown>;
  assert.equal(parsed.targetEmail, "admin2@example.com");
  assert.equal(parsed.role, "admin");
  assert.equal("password" in parsed, false);
});

test("Code.gs handleAdminUpdate rejects invalid transition before mutating paymentStatus", () => {
  const { context, sheets } = createAppsScriptHarness({
    Registrations: [
      [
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
      ],
      [
        "SNRS-GXA-2026-TEST01",
        "Test Student",
        "26TEST001",
        "Test College",
        "CSE",
        "3rd Year",
        "student@example.com",
        "9876543210",
        "AI",
        "2026-12-27T00:00:00.000Z",
        "Unpaid",
        "Pending",
        "",
        "",
        "",
        "N/A",
      ],
    ],
  });

  const handleAdminUpdate = context.handleAdminUpdate as (
    body: Record<string, unknown>
  ) => { getContent(): string };
  // Invalid: Pending -> Pending is a no-op, so test invalid status string or Rejected -> Approved!
  // Wait: Rejected -> Approved is NOT allowed (must go Rejected -> Pending first).
  const regRows = sheets.get("Registrations")!;
  regRows[1][11] = "Rejected";

  const out = JSON.parse(
    handleAdminUpdate({
      registrationId: "SNRS-GXA-2026-TEST01",
      paymentStatus: "Paid",
      registrationStatus: "Approved",
      reviewedBy: "super@example.com",
      actorAdminId: "ADM-001",
    }).getContent()
  ) as { ok: boolean; code: string };

  assert.equal(out.ok, false);
  assert.equal(out.code, "INVALID_TRANSITION");
  assert.equal(sheets.get("Registrations")![1][10], "Unpaid");
  assert.equal(sheets.has("CompanyAuditLog"), false);
});

test("Code.gs handleAdminResync records REG_RESYNC for failed Approved resyncs and non-Approved revocation resyncs", () => {
  const { context, sheets } = createAppsScriptHarness({
    Registrations: [
      [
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
      ],
      [
        "SNRS-GXA-2026-APP01",
        "Approved Student",
        "26APP001",
        "Test College",
        "CSE",
        "3rd Year",
        "app@example.com",
        "9876543210",
        "AI",
        "2026-12-27T00:00:00.000Z",
        "Unpaid",
        "Approved",
        "super@example.com",
        "2026-12-27T00:00:00.000Z",
        "Approved",
        "Pending Approval Sync",
      ],
      [
        "SNRS-GXA-2026-REJ01",
        "Rejected Student",
        "26REJ001",
        "Test College",
        "CSE",
        "3rd Year",
        "rej@example.com",
        "9876543210",
        "AI",
        "2026-12-27T00:00:00.000Z",
        "Unpaid",
        "Rejected",
        "super@example.com",
        "2026-12-27T00:00:00.000Z",
        "Rejected",
        "Pending Revoke Sync",
      ],
    ],
  });

  const handleAdminResync = context.handleAdminResync as (
    body: Record<string, unknown>
  ) => { getContent(): string };

  // Both will fail to open Verification sheet (stubbed to throw), emitting FAILED REG_RESYNC
  const appOut = JSON.parse(
    handleAdminResync({
      registrationId: "SNRS-GXA-2026-APP01",
      reviewedBy: "super@example.com",
      actorAdminId: "ADM-001",
    }).getContent()
  ) as { ok: boolean };
  assert.equal(appOut.ok, false);

  const rejOut = JSON.parse(
    handleAdminResync({
      registrationId: "SNRS-GXA-2026-REJ01",
      reviewedBy: "super@example.com",
      actorAdminId: "ADM-001",
    }).getContent()
  ) as { ok: boolean };
  assert.equal(rejOut.ok, false);

  const auditRows = sheets.get("CompanyAuditLog")!;
  assert.equal(auditRows.length, 3); // header + 2 REG_RESYNC FAILED rows
  assert.equal(auditRows[1][4], "REG_RESYNC");
  assert.equal(auditRows[1][7], "FAILED");
  assert.equal(auditRows[2][4], "REG_RESYNC");
  assert.equal(auditRows[2][7], "FAILED");
});

test("Code.gs handleAuditList supports partial email substring matching", () => {
  const { context } = createAppsScriptHarness({
    CompanyAuditLog: [
      [
        "Event ID",
        "Timestamp",
        "Admin ID",
        "Admin Email",
        "Action",
        "Target Type",
        "Target ID",
        "Outcome",
        "Metadata",
      ],
      [
        "AUD-1",
        "2026-12-27T10:00:00.000Z",
        "ADM-002",
        "immaheshr9999@gmail.com",
        "LOGIN_SUCCESS",
        "admin_session",
        "ADM-002",
        "SUCCESS",
        "{}",
      ],
    ],
  });

  const handleAuditList = context.handleAuditList as (
    body: Record<string, unknown>
  ) => { getContent(): string };

  const res = JSON.parse(
    handleAuditList({ filterEmail: "mahesh" }).getContent()
  ) as { ok: boolean; entries: Array<{ eventId: string }> };
  assert.equal(res.ok, true);
  assert.equal(res.entries.length, 1);
  assert.equal(res.entries[0].eventId, "AUD-1");
});

test("export, login fail-closed audit checks, and AdminAccountsPanel auditWarning are wired", () => {
  const exportSrc = fs.readFileSync(
    path.resolve(process.cwd(), "src/app/api/admin/export/route.ts"),
    "utf8"
  );
  assert.equal(exportSrc.includes("AUDIT_WRITE_FAILED"), true);
  assert.equal(exportSrc.includes(".catch(() => {})"), false);

  const loginSrc = fs.readFileSync(
    path.resolve(process.cwd(), "src/app/api/admin/login/route.ts"),
    "utf8"
  );
  assert.equal(loginSrc.includes("AUDIT_WRITE_FAILED"), true);
  assert.equal(loginSrc.includes("missing_credentials"), true);

  const accountsPanelSrc = fs.readFileSync(
    path.resolve(process.cwd(), "src/components/admin/AdminAccountsPanel.tsx"),
    "utf8"
  );
  assert.equal(accountsPanelSrc.includes("auditWarning"), true);
});

test("Code.gs Super Admin self-protection blocks self-removal/deactivation/demotion and preserves other-admin & last-super-admin rules", () => {
  const { context, sheets } = createAppsScriptHarness({
    AdminAccounts: [
      [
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
      ],
      [
        "ADM-SUP1",
        "sup1@example.com",
        "Super 1",
        "super_admin",
        "active",
        "scrypt:00112233445566778899aabbccddeeff:00112233",
        1,
        "2026-12-28T00:00:00.000Z",
        "system",
        "2026-12-28T00:00:00.000Z",
        "system",
      ],
      [
        "ADM-STD1",
        "std1@example.com",
        "Std 1",
        "admin",
        "active",
        "scrypt:00112233445566778899aabbccddeeff:00112233",
        1,
        "2026-12-28T00:00:00.000Z",
        "system",
        "2026-12-28T00:00:00.000Z",
        "system",
      ],
      [
        "ADM-STD2",
        "std2@example.com",
        "Std 2",
        "admin",
        "active",
        "scrypt:00112233445566778899aabbccddeeff:00112233",
        1,
        "2026-12-28T00:00:00.000Z",
        "system",
        "2026-12-28T00:00:00.000Z",
        "system",
      ],
    ],
  });

  const handleUpdate = context.handleAdminAccountUpdate as (
    body: Record<string, unknown>
  ) => { getContent(): string };
  const handleRemove = context.handleAdminAccountRemove as (
    body: Record<string, unknown>
  ) => { getContent(): string };

  // 1. Self-removal rejected
  const selfRem = JSON.parse(
    handleRemove({
      adminId: "ADM-SUP1",
      actorAdminId: "ADM-SUP1",
      actorEmail: "sup1@example.com",
    }).getContent()
  ) as { ok: boolean; code: string };
  assert.equal(selfRem.ok, false);
  assert.equal(selfRem.code, "SELF_ACTION_PROTECTED");

  // 2. Self-deactivation rejected
  const selfDeact = JSON.parse(
    handleUpdate({
      adminId: "ADM-SUP1",
      actorAdminId: "ADM-SUP1",
      actorEmail: "sup1@example.com",
      status: "deactivated",
    }).getContent()
  ) as { ok: boolean; code: string };
  assert.equal(selfDeact.ok, false);
  assert.equal(selfDeact.code, "SELF_ACTION_PROTECTED");

  // 3. Self-demotion rejected
  const selfDemote = JSON.parse(
    handleUpdate({
      adminId: "ADM-SUP1",
      actorAdminId: "ADM-SUP1",
      actorEmail: "sup1@example.com",
      role: "admin",
    }).getContent()
  ) as { ok: boolean; code: string };
  assert.equal(selfDemote.ok, false);
  assert.equal(selfDemote.code, "SELF_ACTION_PROTECTED");

  // 4. Last Super Admin cannot be removed by another admin
  const lastSupRem = JSON.parse(
    handleRemove({
      adminId: "ADM-SUP1",
      actorAdminId: "ADM-OTHER",
      actorEmail: "other@example.com",
    }).getContent()
  ) as { ok: boolean; code: string };
  assert.equal(lastSupRem.ok, false);
  assert.equal(lastSupRem.code, "LAST_SUPER_ADMIN_PROTECTED");

  // 5. Another eligible Admin can be deactivated & role-changed
  const deactStd = JSON.parse(
    handleUpdate({
      adminId: "ADM-STD1",
      actorAdminId: "ADM-SUP1",
      actorEmail: "sup1@example.com",
      status: "deactivated",
      role: "super_admin",
    }).getContent()
  ) as { ok: boolean; account: { status: string; role: string; tokenVersion: number } };
  assert.equal(deactStd.ok, true);
  assert.equal(deactStd.account.status, "deactivated");
  assert.equal(deactStd.account.role, "super_admin");
  assert.equal(deactStd.account.tokenVersion, 2);

  // 6. Another eligible Admin can be removed
  const remStd2 = JSON.parse(
    handleRemove({
      adminId: "ADM-STD2",
      actorAdminId: "ADM-SUP1",
      actorEmail: "sup1@example.com",
    }).getContent()
  ) as { ok: boolean; adminId: string };
  assert.equal(remStd2.ok, true);
  assert.equal(remStd2.adminId, "ADM-STD2");

  // Verify CompanyAuditLog recorded 3 ADMIN_SELF_ACTION_BLOCKED DENIED events
  const auditRows = sheets.get("CompanyAuditLog")!;
  const blocked = auditRows.filter((r) => r[4] === "ADMIN_SELF_ACTION_BLOCKED");
  assert.equal(blocked.length, 3);
  assert.equal(blocked.every((r) => r[7] === "DENIED"), true);

  // 7. Explicit logout route remains intact
  const logoutSrc = fs.readFileSync(
    path.resolve(process.cwd(), "src/app/api/admin/logout/route.ts"),
    "utf8"
  );
  assert.equal(logoutSrc.includes("buildAdminCookieOptions(0)"), true);
});

test("Code.gs handleAdminDeleteRegistrations deletes only specified IDs and aborts cleanly on failure", () => {
  // 1. Failure path: Verification spreadsheet unavailable -> aborts before touching Registrations
  const failHarness = createAppsScriptHarness({
    Registrations: [
      ["Registration ID", "Student Name"],
      ["SNRS-GXA-2026-DEL1", "Del 1"],
    ],
  });
  const failDelete = failHarness.context.handleAdminDeleteRegistrations as (
    body: Record<string, unknown>
  ) => { getContent(): string };
  const failRes = JSON.parse(
    failDelete({
      registrationIds: ["SNRS-GXA-2026-DEL1"],
      actorEmail: "s.n.r.s.genxeraai@gmail.com",
      actorAdminId: "ADM-8DR32J",
    }).getContent()
  ) as { ok: boolean; code: string };
  assert.equal(failRes.ok, false);
  assert.equal(failRes.code, "DELETE_APPROVED_FAILED");
  assert.equal(failHarness.sheets.get("Registrations")!.length, 2);

  // 2. Success path: deletes specified IDs across Registrations, IdempotencyLog, Approved_Registrations
  const { context, sheets } = createAppsScriptHarness({
    Registrations: [
      ["Registration ID", "Student Name"],
      ["SNRS-GXA-2026-DEL1", "Del 1"],
      ["SNRS-GXA-2026-KEEP", "Keep 1"],
    ],
    IdempotencyLog: [
      ["Idempotency Key", "Registration ID", "Created At"],
      ["k1", "SNRS-GXA-2026-DEL1", "2026-12-28T00:00:00.000Z"],
      ["k2", "SNRS-GXA-2026-KEEP", "2026-12-28T00:00:00.000Z"],
    ],
    Approved_Registrations: [
      ["Roll Number", "Registration ID", "Student Name"],
      ["26DEL1", "SNRS-GXA-2026-DEL1", "Del 1"],
      ["26KEEP", "SNRS-GXA-2026-KEEP", "Keep 1"],
    ],
    Sheet1: [
      ["Roll Number"],
      ["26MANUAL01"],
    ],
    CompanyAuditLog: [
      [
        "Event ID",
        "Timestamp",
        "Admin ID",
        "Admin Email",
        "Action",
        "Target Type",
        "Target ID",
        "Outcome",
        "Metadata",
      ],
      ["AUD-OLD", "2026-12-28T00:00:00.000Z", "ADM-8DR32J", "s.n.r.s.genxeraai@gmail.com", "LOGIN_SUCCESS", "admin_session", "ADM-8DR32J", "SUCCESS", "{}"],
    ],
  });

  const handleDelete = context.handleAdminDeleteRegistrations as (
    body: Record<string, unknown>
  ) => { getContent(): string };

  const res = JSON.parse(
    handleDelete({
      registrationIds: ["SNRS-GXA-2026-DEL1"],
      actorEmail: "s.n.r.s.genxeraai@gmail.com",
      actorAdminId: "ADM-8DR32J",
    }).getContent()
  ) as {
    ok: boolean;
    deletedRegistrations: number;
    deletedApproved: number;
    deletedIdempotency: number;
    remainingRegistrations: number;
  };

  assert.equal(res.ok, true);
  assert.equal(res.deletedRegistrations, 1);
  assert.equal(res.deletedApproved, 1);
  assert.equal(res.deletedIdempotency, 1);
  assert.equal(res.remainingRegistrations, 1);
  assert.equal(sheets.get("Registrations")!.length, 2);
  assert.equal(sheets.get("Registrations")![1][0], "SNRS-GXA-2026-KEEP");
  assert.equal(sheets.get("IdempotencyLog")!.length, 2);
  assert.equal(sheets.get("Approved_Registrations")!.length, 2);
  assert.equal(sheets.get("Approved_Registrations")![1][1], "SNRS-GXA-2026-KEEP");
  assert.equal(sheets.get("Sheet1")!.length, 2); // Manual record preserved
  assert.equal(sheets.get("CompanyAuditLog")!.length, 3); // preserved AUD-OLD + added REG_BULK_DELETED
});
