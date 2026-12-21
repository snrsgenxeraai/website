import { NextResponse } from "next/server";
import { checkRateLimit, getClientIp } from "@/lib/registration/rate-limit";
import {
  createIdempotencyKey,
  enqueuePendingRegistration,
  flushPendingQueue,
} from "@/lib/registration/pending-queue";
import {
  insertRegistrationInSheet,
  isSheetsConfigured,
} from "@/lib/registration/sheets-client";
import { validateRegistrationInput } from "@/lib/registration/validation";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`register:${ip}`, 10, 10 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      {
        ok: false,
        error: "Too many registration attempts. Please try again shortly.",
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

  const parsed = validateRegistrationInput(body);
  if (!parsed.ok) {
    return NextResponse.json(
      { ok: false, error: parsed.error, field: parsed.field },
      { status: 400 }
    );
  }

  if (!isSheetsConfigured()) {
    return NextResponse.json(
      {
        ok: false,
        code: "SHEETS_NOT_CONFIGURED",
        error:
          "Registration storage is not configured yet. Please contact admissions directly on 9392352608 or 9392643272.",
      },
      { status: 503 }
    );
  }

  // Opportunistically retry any previously queued items before inserting
  await flushPendingQueue().catch(() => {});

  const idempotencyKey = createIdempotencyKey(parsed.data);
  const result = await insertRegistrationInSheet(parsed.data, idempotencyKey);

  if (result.ok) {
    const rec = result.data.record;
    return NextResponse.json(
      {
        ok: true,
        syncStatus: "synced",
        deduplicated: Boolean(result.data.deduplicated),
        message:
          "Your internship registration has been saved and synchronized with S.N.R.S. GenXEraAI.",
        data: {
          registrationId: rec.registrationId,
          studentName: rec.studentName,
          rollNumber: rec.rollNumber,
          collegeName: rec.collegeName,
          department: rec.department,
          internshipDomain: rec.internshipDomain,
          registrationDate: rec.registrationDate,
          paymentStatus: rec.paymentStatus,
          registrationStatus: rec.registrationStatus,
        },
      },
      { status: 201 }
    );
  }

  if (result.code === "DUPLICATE_REGISTRATION") {
    return NextResponse.json(
      {
        ok: false,
        code: "DUPLICATE_REGISTRATION",
        error:
          "A registration record already exists for this college name and roll number. Use College Verification to check your status.",
        existingRegistrationId: result.existingRegistrationId,
        existingStatus: result.existingStatus,
      },
      { status: 409 }
    );
  }

  if (result.code === "SHEETS_UNAVAILABLE") {
    enqueuePendingRegistration(parsed.data, idempotencyKey);
    return NextResponse.json(
      {
        ok: true,
        syncStatus: "queued",
        message:
          "Google Sheets is temporarily unavailable. Your registration has been safely retained and queued for automatic synchronization without creating duplicates.",
        data: {
          studentName: parsed.data.studentName,
          rollNumber: parsed.data.rollNumber,
          collegeName: parsed.data.collegeName,
          internshipDomain: parsed.data.internshipDomain,
          registrationStatus: "Pending",
        },
      },
      { status: 202 }
    );
  }

  return NextResponse.json(
    {
      ok: false,
      code: result.code,
      error: "Unable to complete registration right now. Please try again shortly.",
    },
    { status: 502 }
  );
}
