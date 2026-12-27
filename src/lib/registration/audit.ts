export type CompanyAuditOutcome = "SUCCESS" | "FAILED" | "DENIED";

export type CompanyAuditAction =
  | "LOGIN_SUCCESS"
  | "LOGIN_FAILED"
  | "LOGOUT"
  | "ADMIN_BOOTSTRAP"
  | "ADMIN_CREATED"
  | "ADMIN_DEACTIVATED"
  | "ADMIN_REACTIVATED"
  | "ADMIN_REMOVED"
  | "PASSWORD_RESET"
  | "ROLE_CHANGED"
  | "REG_APPROVED"
  | "REG_REJECTED"
  | "REG_REVOKED"
  | "REG_RECONSIDERED"
  | "REG_RESYNC"
  | "PAYMENT_UPDATED"
  | "EXPORT_CSV"
  | "EXPORT_XLSX"
  | string;

export interface CompanyAuditEntry {
  eventId: string;
  timestamp: string;
  adminId: string;
  adminEmail: string;
  action: CompanyAuditAction;
  targetType: string;
  targetId: string;
  outcome: CompanyAuditOutcome | string;
  metadata: string;
}

export interface CompanyAuditFilters {
  action?: string;
  outcome?: string;
  adminEmail?: string;
  search?: string;
  limit?: number;
}

const SENSITIVE_KEY_PATTERN =
  /password|hash|secret|token|cookie|authorization|phone|mobile|roll|student|fullName|college|email/i;

const ALLOWED_SAFE_KEYS = new Set([
  "targetEmail",
  "role",
  "from",
  "to",
  "reason",
  "format",
  "count",
  "syncStatus",
  "paymentStatus",
  "registrationStatus",
  "previousRole",
  "method",
]);

function sanitizeValueRecursive(value: unknown, depth: number): unknown {
  if (value === undefined || value === null || depth > 3) return undefined;
  if (typeof value === "string") {
    return value.replace(/scrypt:[a-f0-9:]+/gi, "[REDACTED]").slice(0, 120);
  }
  if (typeof value === "number" || typeof value === "boolean") {
    return value;
  }
  if (Array.isArray(value)) {
    const arr: unknown[] = [];
    for (const item of value.slice(0, 20)) {
      const cleaned = sanitizeValueRecursive(item, depth + 1);
      if (cleaned !== undefined) arr.push(cleaned);
    }
    return arr;
  }
  if (typeof value === "object") {
    const safe: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v === undefined || v === null) continue;
      if (!ALLOWED_SAFE_KEYS.has(k) && SENSITIVE_KEY_PATTERN.test(k)) {
        continue;
      }
      const cleaned = sanitizeValueRecursive(v, depth + 1);
      if (cleaned !== undefined) safe[k] = cleaned;
    }
    return Object.keys(safe).length > 0 ? safe : undefined;
  }
  return undefined;
}

/**
 * Strips any potentially sensitive keys (passwords, hashes, tokens, secrets,
 * or student PII) recursively from audit metadata before persisting or returning.
 */
export function sanitizeAuditMetadata(
  raw: Record<string, unknown> | string | undefined | null
): string {
  if (!raw) return "";
  if (typeof raw === "string") {
    const trimmed = raw.trim();
    if (!trimmed) return "";
    try {
      const parsed = JSON.parse(trimmed) as unknown;
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        return sanitizeAuditMetadata(parsed as Record<string, unknown>);
      }
    } catch {
      // Plain text summary — cap length and strip common secret/PII patterns
      return trimmed
        .replace(/scrypt:[a-f0-9:]+/gi, "[REDACTED]")
        .slice(0, 240);
    }
    return trimmed
      .replace(/scrypt:[a-f0-9:]+/gi, "[REDACTED]")
      .slice(0, 240);
  }

  const cleaned = sanitizeValueRecursive(raw, 0);
  if (
    !cleaned ||
    typeof cleaned !== "object" ||
    Array.isArray(cleaned) ||
    Object.keys(cleaned as Record<string, unknown>).length === 0
  ) {
    return "";
  }
  return JSON.stringify(cleaned);
}

/**
 * Builds backend query parameters for listing CompanyAuditLog entries.
 * Enforces server-side isolation: standard `"admin"` role is ALWAYS restricted
 * to their own `adminId` and cannot query other admins' emails.
 */
export function buildAuditQueryParams(
  session: { adminId: string; role: "super_admin" | "admin" },
  filters: CompanyAuditFilters = {}
): {
  filterAdminId?: string;
  filterAction?: string;
  filterOutcome?: string;
  filterEmail?: string;
  search?: string;
  limit: number;
} {
  const rawLimit = Number(filters.limit);
  const limit =
    Number.isFinite(rawLimit) && rawLimit > 0
      ? Math.min(500, Math.floor(rawLimit))
      : 200;

  const isSuper = session.role === "super_admin";

  return {
    filterAdminId: isSuper ? undefined : session.adminId,
    filterAction: filters.action?.trim() || undefined,
    filterOutcome: filters.outcome?.trim() || undefined,
    filterEmail: isSuper
      ? filters.adminEmail?.trim().toLowerCase() || undefined
      : undefined,
    search: filters.search?.trim() || undefined,
    limit,
  };
}

/**
 * Defense-in-depth filter applied to audit entries in Next.js before returning
 * to the client, guaranteeing standard admins never receive another admin's rows.
 */
export function filterAuditEntriesForSession(
  entries: CompanyAuditEntry[],
  session: { adminId: string; role: "super_admin" | "admin" }
): CompanyAuditEntry[] {
  if (session.role === "super_admin") {
    return entries;
  }
  return entries.filter((entry) => entry.adminId === session.adminId);
}
