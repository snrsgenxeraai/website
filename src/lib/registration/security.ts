import { cookies } from "next/headers";
import {
  checkAdminAccountSession,
  isSheetsConfigured,
} from "./sheets-client";
import {
  createSessionToken,
  evaluateAdminSelfProtection,
  hashPassword,
  isSessionSecretConfigured,
  safeEqual,
  verifyPasswordAgainstHash,
  verifySessionToken,
  type AdminRole,
  type AdminSessionClaims,
} from "./admin-crypto";

export {
  createSessionToken,
  evaluateAdminSelfProtection,
  hashPassword,
  isSessionSecretConfigured,
  safeEqual,
  verifyPasswordAgainstHash,
  verifySessionToken,
  type AdminRole,
  type AdminSessionClaims,
};

export const ADMIN_COOKIE_NAME = "snrs_gxa_admin_session";
const SESSION_TTL_MS = 1000 * 60 * 60 * 8; // 8 hours

export function isBootstrapAdminConfigured(): boolean {
  return Boolean(
    process.env.ADMIN_EMAIL &&
      (process.env.ADMIN_PASSWORD_HASH || process.env.ADMIN_PASSWORD)
  );
}

export function isAdminConfigured(): boolean {
  return Boolean(
    isSessionSecretConfigured() &&
      (isSheetsConfigured() || isBootstrapAdminConfigured())
  );
}

export function getBootstrapSuperAdminConfig(): {
  email: string;
  displayName: string;
  passwordHash: string;
} | null {
  const email = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
  if (!email) return null;
  const hashEnv = (process.env.ADMIN_PASSWORD_HASH || "").trim();
  if (hashEnv.startsWith("scrypt:")) {
    return { email, displayName: "Super Admin", passwordHash: hashEnv };
  }
  const plainEnv = process.env.ADMIN_PASSWORD;
  if (plainEnv) {
    return {
      email,
      displayName: "Super Admin",
      passwordHash: hashPassword(plainEnv),
    };
  }
  return null;
}

export function verifyEnvBootstrapCredentials(
  email: string,
  password: string
): boolean {
  const expectedEmail = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
  if (!expectedEmail || !isBootstrapAdminConfigured()) return false;
  if (!safeEqual(email.trim().toLowerCase(), expectedEmail)) return false;
  const hashSpec = (process.env.ADMIN_PASSWORD_HASH || "").trim();
  if (hashSpec.startsWith("scrypt:")) {
    return verifyPasswordAgainstHash(password, hashSpec);
  }
  const plainEnv = process.env.ADMIN_PASSWORD;
  return Boolean(plainEnv && safeEqual(password, plainEnv));
}

export async function getAdminSession(): Promise<
  | ({ authenticated: true } & AdminSessionClaims)
  | { authenticated: false }
> {
  const store = await cookies();
  const token = store.get(ADMIN_COOKIE_NAME)?.value;
  const verified = verifySessionToken(token);
  if (!verified.valid) return { authenticated: false };

  const { claims } = verified;

  if (!isSheetsConfigured()) {
    return { authenticated: false };
  }

  const check = await checkAdminAccountSession(claims.adminId);
  if (!check.ok || !check.data.found || !check.data.account) {
    return { authenticated: false };
  }

  const acc = check.data.account;
  if (
    acc.status !== "active" ||
    acc.tokenVersion !== claims.tokenVersion ||
    acc.role !== claims.role ||
    acc.email.toLowerCase() !== claims.email.toLowerCase()
  ) {
    return { authenticated: false };
  }

  return {
    authenticated: true,
    adminId: acc.adminId,
    email: acc.email,
    role: acc.role,
    tokenVersion: acc.tokenVersion,
  };
}

export async function requireAdmin(): Promise<
  | { ok: true; session: AdminSessionClaims }
  | { ok: false; status: 401; error: string }
> {
  const session = await getAdminSession();
  if (!session.authenticated) {
    return {
      ok: false,
      status: 401,
      error: "Unauthorized administrator access.",
    };
  }
  return {
    ok: true,
    session: {
      adminId: session.adminId,
      email: session.email,
      role: session.role,
      tokenVersion: session.tokenVersion,
    },
  };
}

export async function requireSuperAdmin(): Promise<
  | { ok: true; session: AdminSessionClaims }
  | { ok: false; status: 401 | 403; error: string }
> {
  const auth = await requireAdmin();
  if (!auth.ok) return auth;
  if (auth.session.role !== "super_admin") {
    return {
      ok: false,
      status: 403,
      error: "Forbidden: Super Admin privileges are required.",
    };
  }
  return auth;
}

export function buildAdminCookieOptions(maxAgeSeconds = SESSION_TTL_MS / 1000) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge: Math.floor(maxAgeSeconds),
  };
}
