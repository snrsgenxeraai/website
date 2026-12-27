import { NextResponse } from "next/server";
import { checkRateLimit, getClientIp } from "@/lib/registration/rate-limit";
import {
  ADMIN_COOKIE_NAME,
  buildAdminCookieOptions,
  createSessionToken,
  getBootstrapSuperAdminConfig,
  isAdminConfigured,
  verifyPasswordAgainstHash,
} from "@/lib/registration/security";
import {
  appendCompanyAuditLog,
  isSheetsConfigured,
  lookupAdminAccountForLogin,
} from "@/lib/registration/sheets-client";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`admin-login:${ip}`, 8, 15 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { ok: false, error: "Too many login attempts. Please wait before trying again." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } }
    );
  }

  if (!isAdminConfigured() || !isSheetsConfigured()) {
    return NextResponse.json(
      {
        ok: false,
        code: "ADMIN_NOT_CONFIGURED",
        error:
          "Administrator authentication is not configured yet. Set ADMIN_SESSION_SECRET and Google Apps Script credentials on the server.",
      },
      { status: 503 }
    );
  }

  let body: { email?: unknown; password?: unknown };
  try {
    body = (await request.json()) as { email?: unknown; password?: unknown };
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request payload." },
      { status: 400 }
    );
  }

  const email = String(body.email ?? "").trim().toLowerCase();
  const password = String(body.password ?? "");

  if (!email || !password) {
    try {
      const auditRes = await appendCompanyAuditLog({
        adminId: "unknown",
        adminEmail: email || "missing",
        action: "LOGIN_FAILED",
        targetType: "admin_session",
        targetId: email || "missing",
        outcome: "FAILED",
        metadata: { reason: "missing_credentials" },
      });
      if (!auditRes.ok) {
        console.warn("[admin-login] failed-login audit write returned not ok");
      }
    } catch {
      console.warn("[admin-login] failed-login audit write threw");
    }
    return NextResponse.json(
      { ok: false, error: "Invalid administrator email or password." },
      { status: 401 }
    );
  }

  const bootstrap = getBootstrapSuperAdminConfig();
  const lookup = await lookupAdminAccountForLogin({
    email,
    bootstrapEmail: bootstrap?.email,
    bootstrapDisplayName: bootstrap?.displayName,
    bootstrapPasswordHash: bootstrap?.passwordHash,
  });

  if (!lookup.ok) {
    return NextResponse.json(
      {
        ok: false,
        code: lookup.code,
        error: "Unable to verify administrator credentials right now.",
      },
      { status: 503 }
    );
  }

  const account = lookup.data.found ? lookup.data.account : undefined;
  if (!account || !verifyPasswordAgainstHash(password, account.passwordHash)) {
    try {
      const auditRes = await appendCompanyAuditLog({
        adminId: account?.adminId || "unknown",
        adminEmail: email,
        action: "LOGIN_FAILED",
        targetType: "admin_session",
        targetId: account?.adminId || email,
        outcome: "FAILED",
        metadata: {
          reason: account ? "invalid_password" : "account_not_found",
        },
      });
      if (!auditRes.ok) {
        console.warn("[admin-login] failed-login audit write returned not ok");
      }
    } catch {
      console.warn("[admin-login] failed-login audit write threw");
    }
    return NextResponse.json(
      { ok: false, error: "Invalid administrator email or password." },
      { status: 401 }
    );
  }

  if (account.status !== "active") {
    try {
      const auditRes = await appendCompanyAuditLog({
        adminId: account.adminId,
        adminEmail: account.email,
        action: "LOGIN_FAILED",
        targetType: "admin_session",
        targetId: account.adminId,
        outcome: "DENIED",
        metadata: { reason: "account_deactivated" },
      });
      if (!auditRes.ok) {
        console.warn("[admin-login] deactivated-login audit write returned not ok");
      }
    } catch {
      console.warn("[admin-login] deactivated-login audit write threw");
    }
    return NextResponse.json(
      {
        ok: false,
        code: "ACCOUNT_DEACTIVATED",
        error:
          "This administrator account is deactivated. Contact the Super Admin.",
      },
      { status: 403 }
    );
  }

  let loginAuditOk = false;
  try {
    const auditRes = await appendCompanyAuditLog({
      adminId: account.adminId,
      adminEmail: account.email,
      action: "LOGIN_SUCCESS",
      targetType: "admin_session",
      targetId: account.adminId,
      outcome: "SUCCESS",
      metadata: { role: account.role },
    });
    loginAuditOk = auditRes.ok;
  } catch {
    loginAuditOk = false;
  }

  if (!loginAuditOk) {
    return NextResponse.json(
      {
        ok: false,
        code: "AUDIT_WRITE_FAILED",
        error: "Unable to record administrator login right now. Please try again.",
      },
      { status: 503 }
    );
  }

  const token = createSessionToken({
    adminId: account.adminId,
    email: account.email,
    role: account.role,
    tokenVersion: account.tokenVersion,
  });

  const response = NextResponse.json({
    ok: true,
    adminId: account.adminId,
    email: account.email,
    role: account.role,
  });
  response.cookies.set(ADMIN_COOKIE_NAME, token, buildAdminCookieOptions());
  return response;
}
