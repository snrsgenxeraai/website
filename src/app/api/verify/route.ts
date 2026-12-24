import { NextResponse } from "next/server";
import { checkRateLimit, getClientIp } from "@/lib/registration/rate-limit";
import {
  isSheetsConfigured,
  verifyRegistrationInSheet,
} from "@/lib/registration/sheets-client";
import { validateVerifyInput } from "@/lib/registration/validation";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`verify:${ip}`, 20, 5 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "Too many verification requests. Please wait a few minutes and try again.",
      },
      {
        status: 429,
        headers: { "Retry-After": String(rl.retryAfterSeconds) },
      }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  const parsed = validateVerifyInput(body);
  if (!parsed.ok) {
    return NextResponse.json(
      { ok: false, error: parsed.error },
      { status: 400 }
    );
  }

  if (!isSheetsConfigured()) {
    return NextResponse.json(
      {
        ok: false,
        code: "SHEETS_NOT_CONFIGURED",
        error:
          "Verification service is not configured yet. Please contact S.N.R.S. GenXEraAI admissions on 9392352608 or 9392643272.",
      },
      { status: 503 }
    );
  }

  const result = await verifyRegistrationInSheet(
    parsed.data.collegeName,
    parsed.data.rollNumber
  );

  if (!result.ok) {
    return NextResponse.json(
      {
        ok: false,
        code: result.code,
        error:
          "Verification service is temporarily unavailable. Please try again shortly.",
      },
      { status: 503 }
    );
  }

  if (!result.data.found || !result.data.record) {
    return NextResponse.json(
      {
        ok: true,
        found: false,
        status: "not_found",
        message:
          "No registration record found. Please verify the college name and roll number.",
      },
      { status: 200 }
    );
  }

  const rec = result.data.record;
  const isPending = rec.registrationStatus === "Pending";
  const isRejected = rec.registrationStatus === "Rejected";

  // Strictly minimized public response — returns ONLY Registration ID,
  // Registration Status, and optional real timeline entries.
  // NEVER exposes student name, department, internship domain, email, mobile,
  // or payment status.
  const timeline = Array.isArray(rec.timeline) ? rec.timeline : undefined;

  return NextResponse.json(
    {
      ok: true,
      found: true,
      status: isPending ? "pending" : isRejected ? "rejected" : "found",
      message: isPending
        ? "Registration found. Approval is currently pending and is not yet confirmed."
        : isRejected
        ? "Registration record found with status Rejected."
        : "Registration record found.",
      record: {
        registrationId: rec.registrationId,
        registrationStatus: rec.registrationStatus,
        ...(timeline && timeline.length > 0 ? { timeline } : {}),
      },
    },
    { status: 200 }
  );
}
