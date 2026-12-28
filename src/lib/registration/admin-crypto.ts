import crypto from "node:crypto";

export type AdminRole = "super_admin" | "admin";

export interface AdminSessionClaims {
  adminId: string;
  email: string;
  role: AdminRole;
  tokenVersion: number;
}

const SESSION_TTL_MS = 1000 * 60 * 60 * 8; // 8 hours

export function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function isSessionSecretConfigured(): boolean {
  return Boolean(
    process.env.ADMIN_SESSION_SECRET &&
      process.env.ADMIN_SESSION_SECRET.length >= 24
  );
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto
    .scryptSync(password, Buffer.from(salt, "hex"), 64)
    .toString("hex");
  return `scrypt:${salt}:${derived}`;
}

export function verifyPasswordAgainstHash(
  provided: string,
  hashSpec: string
): boolean {
  if (!provided || !hashSpec || !hashSpec.startsWith("scrypt:")) {
    return false;
  }
  const parts = hashSpec.split(":");
  if (parts.length !== 3) return false;
  const salt = Buffer.from(parts[1], "hex");
  const expected = Buffer.from(parts[2], "hex");
  if (salt.length === 0 || expected.length === 0) return false;
  const derived = crypto.scryptSync(provided, salt, expected.length);
  return crypto.timingSafeEqual(derived, expected);
}

function signPayload(payloadB64: string): string {
  const secret = process.env.ADMIN_SESSION_SECRET || "";
  return crypto
    .createHmac("sha256", secret)
    .update(payloadB64)
    .digest("base64url");
}

export function createSessionToken(claims: AdminSessionClaims): string {
  const payload = JSON.stringify({
    adminId: claims.adminId,
    email: claims.email.trim().toLowerCase(),
    role: claims.role,
    tokenVersion: claims.tokenVersion,
    exp: Date.now() + SESSION_TTL_MS,
    nonce: crypto.randomBytes(8).toString("hex"),
  });
  const payloadB64 = Buffer.from(payload, "utf8").toString("base64url");
  const sig = signPayload(payloadB64);
  return `${payloadB64}.${sig}`;
}

export function verifySessionToken(
  token: string | undefined
):
  | { valid: true; claims: AdminSessionClaims }
  | { valid: false } {
  if (!token || !isSessionSecretConfigured()) return { valid: false };
  const parts = token.split(".");
  if (parts.length !== 2) return { valid: false };
  const [payloadB64, sig] = parts;
  const expectedSig = signPayload(payloadB64);
  if (!safeEqual(sig, expectedSig)) return { valid: false };

  try {
    const parsed = JSON.parse(
      Buffer.from(payloadB64, "base64url").toString("utf8")
    ) as {
      adminId?: unknown;
      email?: unknown;
      role?: unknown;
      tokenVersion?: unknown;
      exp?: unknown;
    };

    // Reject legacy tokens lacking adminId, role, or tokenVersion
    if (
      typeof parsed.adminId !== "string" ||
      !parsed.adminId.trim() ||
      typeof parsed.email !== "string" ||
      !parsed.email.trim() ||
      (parsed.role !== "super_admin" && parsed.role !== "admin") ||
      typeof parsed.tokenVersion !== "number" ||
      !Number.isInteger(parsed.tokenVersion) ||
      parsed.tokenVersion < 1 ||
      typeof parsed.exp !== "number" ||
      Date.now() > parsed.exp
    ) {
      return { valid: false };
    }

    return {
      valid: true,
      claims: {
        adminId: parsed.adminId.trim(),
        email: parsed.email.trim().toLowerCase(),
        role: parsed.role,
        tokenVersion: parsed.tokenVersion,
      },
    };
  } catch {
    return { valid: false };
  }
}

export function evaluateAdminSelfProtection(params: {
  actorAdminId: string;
  targetAdminId: string;
  action: "update" | "remove";
  nextRole?: AdminRole;
  nextStatus?: "active" | "deactivated";
}):
  | { allowed: true }
  | {
      allowed: false;
      code: "SELF_ACTION_PROTECTED";
      reason: "self_removal" | "self_deactivation" | "self_demotion";
      error: string;
    } {
  if (params.actorAdminId !== params.targetAdminId) {
    return { allowed: true };
  }
  if (params.action === "remove") {
    return {
      allowed: false,
      code: "SELF_ACTION_PROTECTED",
      reason: "self_removal",
      error: "Administrators cannot remove their own account.",
    };
  }
  if (params.nextStatus === "deactivated") {
    return {
      allowed: false,
      code: "SELF_ACTION_PROTECTED",
      reason: "self_deactivation",
      error: "Super Admins cannot deactivate their own active account.",
    };
  }
  if (params.nextRole !== undefined && params.nextRole !== "super_admin") {
    return {
      allowed: false,
      code: "SELF_ACTION_PROTECTED",
      reason: "self_demotion",
      error: "Super Admins cannot demote their own account.",
    };
  }
  return { allowed: true };
}
