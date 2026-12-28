import type {
  PaymentStatus,
  PublicVerificationRecord,
  RegistrationInput,
  RegistrationRecord,
  RegistrationStatus,
} from "./validation";
import {
  sanitizeAuditMetadata,
  type CompanyAuditAction,
  type CompanyAuditEntry,
  type CompanyAuditOutcome,
} from "./audit";

export type SheetsErrorCode =
  | "SHEETS_NOT_CONFIGURED"
  | "SHEETS_UNAVAILABLE"
  | "DUPLICATE_REGISTRATION"
  | "DUPLICATE_APPROVED_ROLL"
  | "DUPLICATE_ADMIN_EMAIL"
  | "LAST_SUPER_ADMIN_PROTECTED"
  | "SELF_ACTION_PROTECTED"
  | "INVALID_TRANSITION"
  | "SYNC_FAILED"
  | "REVOKE_FAILED"
  | "NOT_FOUND"
  | "UNAUTHORIZED"
  | "VALIDATION_ERROR";

export type SheetsResult<T> =
  | { ok: true; data: T }
  | {
      ok: false;
      code: SheetsErrorCode;
      error: string;
      existingRegistrationId?: string;
      existingStatus?: string;
      conflictingRegistrationId?: string;
      auditWarning?: string;
    };

function getConfig() {
  const url = process.env.GOOGLE_APPS_SCRIPT_URL?.trim();
  const secret = process.env.GOOGLE_APPS_SCRIPT_SECRET?.trim();
  return { url, secret };
}

export function isSheetsConfigured(): boolean {
  const { url, secret } = getConfig();
  return Boolean(url && secret && url.startsWith("https://"));
}

async function callAppsScript<T>(
  body: Record<string, unknown>,
  timeoutMs = 12000
): Promise<SheetsResult<T>> {
  const { url, secret } = getConfig();
  if (!url || !secret) {
    return {
      ok: false,
      code: "SHEETS_NOT_CONFIGURED",
      error:
        "Google Sheets backend integration is not configured yet. Set GOOGLE_APPS_SCRIPT_URL and GOOGLE_APPS_SCRIPT_SECRET in server environment variables.",
    };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  const action = String(body.action || "unknown");
  const endsWithExec = url.endsWith("/exec");
  const isScriptHost = /^https:\/\/script\.google\.com\/macros\/s\//.test(url);

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...body, secret }),
      redirect: "follow",
      cache: "no-store",
      signal: controller.signal,
    });

    const contentType = response.headers.get("content-type") || "";

    if (!response.ok) {
      console.error("[sheets-client] non-ok HTTP", {
        action,
        status: response.status,
        contentType,
        endsWithExec,
        isScriptHost,
      });
      return {
        ok: false,
        code: "SHEETS_UNAVAILABLE",
        error: `Google Sheets service returned HTTP ${response.status}.`,
      };
    }

    if (!contentType.includes("json")) {
      console.error("[sheets-client] non-json response", {
        action,
        status: response.status,
        contentType,
        endsWithExec,
        isScriptHost,
      });
      return {
        ok: false,
        code: "SHEETS_UNAVAILABLE",
        error: "Google Sheets service returned an unexpected response format.",
      };
    }

    const json = (await response.json()) as Record<string, unknown>;
    if (!json.ok) {
      const code = String(json.code || "SHEETS_UNAVAILABLE") as SheetsErrorCode;
      console.error("[sheets-client] app error", {
        action,
        code,
        endsWithExec,
        isScriptHost,
      });
      return {
        ok: false,
        code,
        error: String(json.error || "Google Sheets request failed."),
        existingRegistrationId: json.existingRegistrationId
          ? String(json.existingRegistrationId)
          : undefined,
        existingStatus: json.existingStatus
          ? String(json.existingStatus)
          : undefined,
        conflictingRegistrationId: json.conflictingRegistrationId
          ? String(json.conflictingRegistrationId)
          : undefined,
        auditWarning: json.auditWarning ? String(json.auditWarning) : undefined,
      };
    }

    return { ok: true, data: json as unknown as T };
  } catch (err) {
    console.error("[sheets-client] fetch/parse exception", {
      action,
      errName: err instanceof Error ? err.name : typeof err,
      endsWithExec,
      isScriptHost,
    });
    return {
      ok: false,
      code: "SHEETS_UNAVAILABLE",
      error: "Unable to reach Google Sheets right now.",
    };
  } finally {
    clearTimeout(timer);
  }
}

export async function insertRegistrationInSheet(
  data: RegistrationInput,
  idempotencyKey: string
): Promise<SheetsResult<{ record: RegistrationRecord; deduplicated?: boolean }>> {
  return callAppsScript<{ record: RegistrationRecord; deduplicated?: boolean }>({
    action: "register",
    data: {
      ...data,
      paymentStatus: "Unpaid",
      registrationStatus: "Pending",
    },
    idempotencyKey,
  });
}

export async function verifyRegistrationInSheet(
  collegeName: string,
  rollNumber: string
): Promise<SheetsResult<{ found: boolean; record?: PublicVerificationRecord }>> {
  return callAppsScript<{ found: boolean; record?: PublicVerificationRecord }>({
    action: "verify",
    collegeName,
    rollNumber,
  });
}

export async function verifyRollOnlyInSheet(
  rollNumber: string,
  options?: {
    spreadsheetId?: string;
    worksheetName?: string;
    rollColumn?: string;
  }
): Promise<SheetsResult<{ verified: boolean }>> {
  return callAppsScript<{ verified: boolean }>({
    action: "verify_roll",
    rollNumber,
    spreadsheetId: options?.spreadsheetId,
    worksheetName: options?.worksheetName,
    rollColumn: options?.rollColumn,
  });
}

export async function listRegistrationsFromSheet(): Promise<
  SheetsResult<{ records: RegistrationRecord[] }>
> {
  return callAppsScript<{ records: RegistrationRecord[] }>({
    action: "admin_list",
  });
}

export interface AdminMutationPayload {
  record: RegistrationRecord;
  deduplicated?: boolean;
  syncWarning?: string;
  auditWarning?: string;
}

export async function updateRegistrationInSheet(
  registrationId: string,
  updates: {
    paymentStatus?: PaymentStatus;
    registrationStatus?: RegistrationStatus;
    reviewedBy?: string;
    actorAdminId?: string;
  }
): Promise<SheetsResult<AdminMutationPayload>> {
  return callAppsScript<AdminMutationPayload>({
    action: "admin_update",
    registrationId,
    ...updates,
  });
}

export async function resyncRegistrationInSheet(
  registrationId: string,
  reviewedBy: string,
  actorAdminId?: string
): Promise<SheetsResult<AdminMutationPayload>> {
  return callAppsScript<AdminMutationPayload>({
    action: "admin_resync",
    registrationId,
    reviewedBy,
    actorAdminId,
  });
}

export type AdminRole = "super_admin" | "admin";
export type AdminAccountStatus = "active" | "deactivated" | "removed";

export interface PublicAdminAccount {
  adminId: string;
  email: string;
  displayName: string;
  role: AdminRole;
  status: AdminAccountStatus;
  tokenVersion: number;
  createdAt: string;
  createdBy: string;
  updatedAt: string;
  updatedBy: string;
}

export interface ServerAdminAuthAccount extends PublicAdminAccount {
  passwordHash: string;
}

export async function lookupAdminAccountForLogin(params: {
  email: string;
  bootstrapEmail?: string;
  bootstrapDisplayName?: string;
  bootstrapPasswordHash?: string;
}): Promise<SheetsResult<{ found: boolean; account?: ServerAdminAuthAccount }>> {
  return callAppsScript<{ found: boolean; account?: ServerAdminAuthAccount }>({
    action: "admin_auth_lookup",
    ...params,
  });
}

export async function checkAdminAccountSession(
  adminId: string
): Promise<SheetsResult<{ found: boolean; account?: PublicAdminAccount }>> {
  return callAppsScript<{ found: boolean; account?: PublicAdminAccount }>({
    action: "admin_session_check",
    adminId,
  });
}

export async function listAdminAccountsFromSheet(): Promise<
  SheetsResult<{ accounts: PublicAdminAccount[] }>
> {
  return callAppsScript<{ accounts: PublicAdminAccount[] }>({
    action: "admin_account_list",
  });
}

export async function createAdminAccountInSheet(params: {
  email: string;
  displayName: string;
  role: AdminRole;
  passwordHash: string;
  actorEmail: string;
  actorAdminId?: string;
}): Promise<SheetsResult<{ account: PublicAdminAccount; auditWarning?: string }>> {
  return callAppsScript<{ account: PublicAdminAccount; auditWarning?: string }>({
    action: "admin_account_create",
    ...params,
  });
}

export async function updateAdminAccountInSheet(params: {
  adminId: string;
  actorEmail: string;
  actorAdminId?: string;
  role?: AdminRole;
  status?: "active" | "deactivated";
  displayName?: string;
  passwordHash?: string;
}): Promise<SheetsResult<{ account: PublicAdminAccount; auditWarning?: string }>> {
  return callAppsScript<{ account: PublicAdminAccount; auditWarning?: string }>({
    action: "admin_account_update",
    ...params,
  });
}

export async function removeAdminAccountInSheet(
  adminId: string,
  actorEmail: string,
  actorAdminId?: string
): Promise<SheetsResult<{ adminId: string; auditWarning?: string }>> {
  return callAppsScript<{ adminId: string; auditWarning?: string }>({
    action: "admin_account_remove",
    adminId,
    actorEmail,
    actorAdminId,
  });
}

export async function appendCompanyAuditLog(entry: {
  adminId: string;
  adminEmail: string;
  action: CompanyAuditAction;
  targetType: string;
  targetId?: string;
  outcome: CompanyAuditOutcome;
  metadata?: Record<string, unknown> | string;
}): Promise<SheetsResult<{ eventId: string }>> {
  return callAppsScript<{ eventId: string }>({
    action: "audit_log_append",
    entry: {
      timestamp: new Date().toISOString(),
      adminId: entry.adminId,
      adminEmail: entry.adminEmail,
      action: entry.action,
      targetType: entry.targetType,
      targetId: entry.targetId || "",
      outcome: entry.outcome,
      metadata: sanitizeAuditMetadata(entry.metadata),
    },
  });
}

export async function listCompanyAuditLogs(params: {
  filterAdminId?: string;
  filterAction?: string;
  filterOutcome?: string;
  filterEmail?: string;
  search?: string;
  limit?: number;
}): Promise<SheetsResult<{ entries: CompanyAuditEntry[] }>> {
  return callAppsScript<{ entries: CompanyAuditEntry[] }>({
    action: "audit_log_list",
    ...params,
  });
}
