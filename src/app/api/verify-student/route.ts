import { NextResponse } from "next/server";
import { checkRateLimit, getClientIp } from "@/lib/registration/rate-limit";
import {
  isStudentVerifierConfigured,
  verifyStudentRollNumber,
} from "@/lib/registration/google-sheets-verifier";
import { validateRollOnlyInput } from "@/lib/registration/validation";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const ip = getClientIp(request);

  // Baseline abuse protection: 20 verification attempts per 5 minutes per IP.
  const rl = checkRateLimit(`verify-student:${ip}`, 20, 5 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      {
        ok: false,
        code: "RATE_LIMITED",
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
      { ok: false, code: "VALIDATION_ERROR", error: "Invalid request payload." },
      { status: 400 }
    );
  }

  const parsed = validateRollOnlyInput(body);
  if (!parsed.ok) {
    return NextResponse.json(
      { ok: false, code: "VALIDATION_ERROR", error: parsed.error },
      { status: 400 }
    );
  }

  // Stricter rate limit on explicit cache refreshes to protect Sheets API quota.
  if (parsed.data.refresh) {
    const refreshRl = checkRateLimit(
      `verify-student-refresh:${ip}`,
      5,
      5 * 60 * 1000
    );
    if (!refreshRl.allowed) {
      return NextResponse.json(
        {
          ok: false,
          code: "RATE_LIMITED",
          error:
            "Too many refresh requests. Please wait a moment before checking again.",
        },
        {
          status: 429,
          headers: { "Retry-After": String(refreshRl.retryAfterSeconds) },
        }
      );
    }
  }

  if (!isStudentVerifierConfigured()) {
    return NextResponse.json(
      {
        ok: false,
        code: "SHEETS_NOT_CONFIGURED",
        error:
          "Verification service is not configured yet. Please contact the GENXERAAI team.",
      },
      { status: 503 }
    );
  }

  const result = await verifyStudentRollNumber(parsed.data.rollNumber, {
    refresh: parsed.data.refresh,
  });

  // Never misreport a technical/connectivity failure as "Student Not Verified".
  if (!result.ok) {
    return NextResponse.json(
      {
        ok: false,
        code: result.code,
        error:
          result.code === "COLUMN_NOT_FOUND"
            ? "Verification service configuration issue. Please contact the GENXERAAI administrator."
            : "Verification service is temporarily unavailable. Please try again shortly.",
      },
      { status: 503 }
    );
  }

  // Return strictly the verification result — zero PII, zero raw sheet data.
  return NextResponse.json(
    {
      ok: true,
      verified: result.verified,
      status: result.verified ? "verified" : "not_verified",
      message: result.verified
        ? "Student Verified Successfully"
        : "Student Not Verified",
      checkedAt: result.checkedAt,
    },
    { status: 200 }
  );
}
