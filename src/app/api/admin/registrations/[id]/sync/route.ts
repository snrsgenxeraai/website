import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/registration/security";
import { resyncRegistrationInSheet } from "@/lib/registration/sheets-client";

export const dynamic = "force-dynamic";

export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session.authenticated) {
    return NextResponse.json(
      { ok: false, error: "Unauthorized administrator access." },
      { status: 401 }
    );
  }

  const { id } = await context.params;
  const registrationId = decodeURIComponent(id || "").trim();
  if (!registrationId) {
    return NextResponse.json(
      { ok: false, error: "Missing registration ID." },
      { status: 400 }
    );
  }

  const result = await resyncRegistrationInSheet(
    registrationId,
    session.email,
    session.adminId
  );
  if (!result.ok) {
    const status =
      result.code === "NOT_FOUND"
        ? 404
        : result.code === "DUPLICATE_APPROVED_ROLL"
        ? 409
        : result.code === "VALIDATION_ERROR"
        ? 400
        : 503;

    console.warn("[admin-resync] failed", {
      registrationId,
      code: result.code,
    });

    return NextResponse.json(
      {
        ok: false,
        code: result.code,
        error: result.error,
        conflictingRegistrationId: result.conflictingRegistrationId,
        auditWarning: result.auditWarning,
      },
      { status }
    );
  }

  if (result.data.auditWarning) {
    console.warn("[admin-resync] audit warning", { registrationId });
  }

  return NextResponse.json({
    ok: true,
    record: result.data.record,
    auditWarning: result.data.auditWarning,
    message: "Verification synchronization verified and updated.",
  });
}
