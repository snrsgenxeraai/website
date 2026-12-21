import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/registration/security";
import { updateRegistrationInSheet } from "@/lib/registration/sheets-client";
import {
  isPaymentStatus,
  isRegistrationStatus,
  type PaymentStatus,
  type RegistrationStatus,
} from "@/lib/registration/validation";

export const dynamic = "force-dynamic";

export async function PATCH(
  request: Request,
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

  let body: { paymentStatus?: unknown; registrationStatus?: unknown };
  try {
    body = (await request.json()) as {
      paymentStatus?: unknown;
      registrationStatus?: unknown;
    };
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  const updates: {
    paymentStatus?: PaymentStatus;
    registrationStatus?: RegistrationStatus;
  } = {};

  if (body.paymentStatus !== undefined) {
    if (!isPaymentStatus(body.paymentStatus)) {
      return NextResponse.json(
        { ok: false, error: "Invalid payment status value." },
        { status: 400 }
      );
    }
    updates.paymentStatus = body.paymentStatus;
  }

  if (body.registrationStatus !== undefined) {
    if (!isRegistrationStatus(body.registrationStatus)) {
      return NextResponse.json(
        { ok: false, error: "Invalid registration status value." },
        { status: 400 }
      );
    }
    updates.registrationStatus = body.registrationStatus;
  }

  if (!updates.paymentStatus && !updates.registrationStatus) {
    return NextResponse.json(
      { ok: false, error: "Provide paymentStatus or registrationStatus to update." },
      { status: 400 }
    );
  }

  const result = await updateRegistrationInSheet(registrationId, updates);
  if (!result.ok) {
    const status = result.code === "NOT_FOUND" ? 404 : 503;
    return NextResponse.json(
      { ok: false, code: result.code, error: result.error },
      { status }
    );
  }

  return NextResponse.json({
    ok: true,
    record: result.data.record,
    message: "Updated and synchronized with Google Sheets.",
  });
}
