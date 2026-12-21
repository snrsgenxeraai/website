import { NextResponse } from "next/server";
import {
  flushPendingQueue,
  getPendingQueueCount,
} from "@/lib/registration/pending-queue";
import { getAdminSession } from "@/lib/registration/security";
import {
  isSheetsConfigured,
  listRegistrationsFromSheet,
} from "@/lib/registration/sheets-client";
import { computeSummary } from "@/lib/registration/validation";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getAdminSession();
  if (!session.authenticated) {
    return NextResponse.json(
      { ok: false, error: "Unauthorized administrator access." },
      { status: 401 }
    );
  }

  if (!isSheetsConfigured()) {
    return NextResponse.json(
      {
        ok: false,
        code: "SHEETS_NOT_CONFIGURED",
        error:
          "Google Sheets integration is not configured yet. Configure GOOGLE_APPS_SCRIPT_URL and GOOGLE_APPS_SCRIPT_SECRET.",
      },
      { status: 503 }
    );
  }

  // Drain any queued registrations safely before listing
  const queueResult = await flushPendingQueue().catch(() => ({
    synced: 0,
    remaining: getPendingQueueCount(),
  }));

  const result = await listRegistrationsFromSheet();
  if (!result.ok) {
    return NextResponse.json(
      {
        ok: false,
        code: result.code,
        error: result.error,
        pendingQueueCount: queueResult.remaining,
      },
      { status: 503 }
    );
  }

  const records = result.data.records;
  const summary = computeSummary(records);

  return NextResponse.json({
    ok: true,
    records,
    summary,
    syncInfo: {
      flushedFromQueue: queueResult.synced,
      pendingQueueCount: queueResult.remaining,
      fetchedAt: new Date().toISOString(),
    },
  });
}
