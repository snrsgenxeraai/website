import { NextResponse } from "next/server";
import {
  evaluateAdminSelfProtection,
  hashPassword,
  requireSuperAdmin,
} from "@/lib/registration/security";
import {
  appendCompanyAuditLog,
  removeAdminAccountInSheet,
  updateAdminAccountInSheet,
  type AdminRole,
} from "@/lib/registration/sheets-client";

export const dynamic = "force-dynamic";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireSuperAdmin();
  if (!auth.ok) {
    return NextResponse.json({ ok: false, error: auth.error }, { status: auth.status });
  }

  const { id } = await context.params;
  const adminId = decodeURIComponent(id || "").trim();
  if (!adminId) {
    return NextResponse.json(
      { ok: false, error: "Missing administrator ID." },
      { status: 400 }
    );
  }

  let body: {
    role?: unknown;
    status?: unknown;
    displayName?: unknown;
    password?: unknown;
  };
  try {
    body = (await request.json()) as {
      role?: unknown;
      status?: unknown;
      displayName?: unknown;
      password?: unknown;
    };
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  const updates: {
    role?: AdminRole;
    status?: "active" | "deactivated";
    displayName?: string;
    passwordHash?: string;
  } = {};

  if (body.role !== undefined) {
    if (body.role !== "super_admin" && body.role !== "admin") {
      return NextResponse.json(
        { ok: false, error: "Invalid administrator role." },
        { status: 400 }
      );
    }
    updates.role = body.role;
  }

  if (body.status !== undefined) {
    if (body.status !== "active" && body.status !== "deactivated") {
      return NextResponse.json(
        { ok: false, error: "Invalid account status." },
        { status: 400 }
      );
    }
    updates.status = body.status;
  }

  if (body.displayName !== undefined) {
    const cleanName = String(body.displayName).trim().replace(/\s+/g, " ");
    if (cleanName.length < 2 || cleanName.length > 80) {
      return NextResponse.json(
        { ok: false, error: "Display name must be 2–80 characters." },
        { status: 400 }
      );
    }
    updates.displayName = cleanName;
  }

  if (body.password !== undefined) {
    const pw = String(body.password);
    if (pw.length < 10 || pw.length > 128) {
      return NextResponse.json(
        { ok: false, error: "New password must be 10–128 characters." },
        { status: 400 }
      );
    }
    updates.passwordHash = hashPassword(pw);
  }

  if (
    !updates.role &&
    !updates.status &&
    !updates.displayName &&
    !updates.passwordHash
  ) {
    return NextResponse.json(
      { ok: false, error: "No valid administrator updates provided." },
      { status: 400 }
    );
  }

  const selfCheck = evaluateAdminSelfProtection({
    actorAdminId: auth.session.adminId,
    targetAdminId: adminId,
    action: "update",
    nextRole: updates.role,
    nextStatus: updates.status,
  });
  if (!selfCheck.allowed) {
    await appendCompanyAuditLog({
      adminId: auth.session.adminId,
      adminEmail: auth.session.email,
      action: "ADMIN_SELF_ACTION_BLOCKED",
      targetType: "admin_account",
      targetId: adminId,
      outcome: "DENIED",
      metadata: { reason: selfCheck.reason },
    }).catch(() => {});
    return NextResponse.json(
      { ok: false, code: selfCheck.code, error: selfCheck.error },
      { status: 409 }
    );
  }

  const result = await updateAdminAccountInSheet({
    adminId,
    actorEmail: auth.session.email,
    actorAdminId: auth.session.adminId,
    ...updates,
  });

  if (!result.ok) {
    const status =
      result.code === "NOT_FOUND"
        ? 404
        : result.code === "LAST_SUPER_ADMIN_PROTECTED" ||
          result.code === "SELF_ACTION_PROTECTED"
        ? 409
        : result.code === "VALIDATION_ERROR"
        ? 400
        : 503;
    return NextResponse.json(
      { ok: false, code: result.code, error: result.error },
      { status }
    );
  }

  return NextResponse.json({
    ok: true,
    account: result.data.account,
    auditWarning: result.data.auditWarning,
  });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireSuperAdmin();
  if (!auth.ok) {
    return NextResponse.json({ ok: false, error: auth.error }, { status: auth.status });
  }

  const { id } = await context.params;
  const adminId = decodeURIComponent(id || "").trim();
  if (!adminId) {
    return NextResponse.json(
      { ok: false, error: "Missing administrator ID." },
      { status: 400 }
    );
  }

  const selfCheck = evaluateAdminSelfProtection({
    actorAdminId: auth.session.adminId,
    targetAdminId: adminId,
    action: "remove",
  });
  if (!selfCheck.allowed) {
    await appendCompanyAuditLog({
      adminId: auth.session.adminId,
      adminEmail: auth.session.email,
      action: "ADMIN_SELF_ACTION_BLOCKED",
      targetType: "admin_account",
      targetId: adminId,
      outcome: "DENIED",
      metadata: { reason: selfCheck.reason },
    }).catch(() => {});
    return NextResponse.json(
      { ok: false, code: selfCheck.code, error: selfCheck.error },
      { status: 409 }
    );
  }

  const result = await removeAdminAccountInSheet(
    adminId,
    auth.session.email,
    auth.session.adminId
  );
  if (!result.ok) {
    const status =
      result.code === "NOT_FOUND"
        ? 404
        : result.code === "LAST_SUPER_ADMIN_PROTECTED" ||
          result.code === "SELF_ACTION_PROTECTED"
        ? 409
        : 503;
    return NextResponse.json(
      { ok: false, code: result.code, error: result.error },
      { status }
    );
  }

  return NextResponse.json({
    ok: true,
    adminId: result.data.adminId,
    auditWarning: result.data.auditWarning,
  });
}
