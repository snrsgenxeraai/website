import { NextResponse } from "next/server";
import {
  hashPassword,
  requireSuperAdmin,
} from "@/lib/registration/security";
import {
  createAdminAccountInSheet,
  listAdminAccountsFromSheet,
  type AdminRole,
} from "@/lib/registration/sheets-client";

export const dynamic = "force-dynamic";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function GET() {
  const auth = await requireSuperAdmin();
  if (!auth.ok) {
    return NextResponse.json({ ok: false, error: auth.error }, { status: auth.status });
  }

  const result = await listAdminAccountsFromSheet();
  if (!result.ok) {
    return NextResponse.json(
      { ok: false, code: result.code, error: result.error },
      { status: 503 }
    );
  }

  return NextResponse.json({
    ok: true,
    accounts: result.data.accounts,
  });
}

export async function POST(request: Request) {
  const auth = await requireSuperAdmin();
  if (!auth.ok) {
    return NextResponse.json({ ok: false, error: auth.error }, { status: auth.status });
  }

  let body: {
    email?: unknown;
    displayName?: unknown;
    role?: unknown;
    password?: unknown;
  };
  try {
    body = (await request.json()) as {
      email?: unknown;
      displayName?: unknown;
      role?: unknown;
      password?: unknown;
    };
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  const email = String(body.email ?? "").trim().toLowerCase();
  const displayName = String(body.displayName ?? "").trim().replace(/\s+/g, " ");
  const role: AdminRole =
    body.role === "super_admin" ? "super_admin" : "admin";
  const password = String(body.password ?? "");

  if (!EMAIL_REGEX.test(email) || email.length > 160) {
    return NextResponse.json(
      { ok: false, error: "Please enter a valid administrator email address." },
      { status: 400 }
    );
  }
  if (displayName.length < 2 || displayName.length > 80) {
    return NextResponse.json(
      { ok: false, error: "Display name must be 2–80 characters." },
      { status: 400 }
    );
  }
  if (password.length < 10 || password.length > 128) {
    return NextResponse.json(
      { ok: false, error: "Password must be 10–128 characters." },
      { status: 400 }
    );
  }

  const passwordHash = hashPassword(password);
  const result = await createAdminAccountInSheet({
    email,
    displayName,
    role,
    passwordHash,
    actorEmail: auth.session.email,
    actorAdminId: auth.session.adminId,
  });

  if (!result.ok) {
    const status =
      result.code === "DUPLICATE_ADMIN_EMAIL"
        ? 409
        : result.code === "VALIDATION_ERROR"
        ? 400
        : 503;
    return NextResponse.json(
      { ok: false, code: result.code, error: result.error },
      { status }
    );
  }

  return NextResponse.json(
    {
      ok: true,
      account: result.data.account,
      auditWarning: result.data.auditWarning,
    },
    { status: 201 }
  );
}
