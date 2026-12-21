import type {
  PaymentStatus,
  PublicVerificationRecord,
  RegistrationInput,
  RegistrationRecord,
  RegistrationStatus,
} from "./validation";

export type SheetsErrorCode =
  | "SHEETS_NOT_CONFIGURED"
  | "SHEETS_UNAVAILABLE"
  | "DUPLICATE_REGISTRATION"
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

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...body, secret }),
      redirect: "follow",
      cache: "no-store",
      signal: controller.signal,
    });

    if (!response.ok) {
      return {
        ok: false,
        code: "SHEETS_UNAVAILABLE",
        error: `Google Sheets service returned HTTP ${response.status}.`,
      };
    }

    const json = (await response.json()) as Record<string, unknown>;
    if (!json.ok) {
      const code = String(json.code || "SHEETS_UNAVAILABLE") as SheetsErrorCode;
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
      };
    }

    return { ok: true, data: json as unknown as T };
  } catch {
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
  options?: { worksheetName?: string; rollColumn?: string }
): Promise<SheetsResult<{ verified: boolean }>> {
  return callAppsScript<{ verified: boolean }>({
    action: "verify_roll",
    rollNumber,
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

export async function updateRegistrationInSheet(
  registrationId: string,
  updates: {
    paymentStatus?: PaymentStatus;
    registrationStatus?: RegistrationStatus;
  }
): Promise<SheetsResult<{ record: RegistrationRecord }>> {
  return callAppsScript<{ record: RegistrationRecord }>({
    action: "admin_update",
    registrationId,
    ...updates,
  });
}
