import { NextResponse } from "next/server";
import {
  buildAuditQueryParams,
  filterAuditEntriesForSession,
} from "@/lib/registration/audit";
import { requireAdmin } from "@/lib/registration/security";
import { listCompanyAuditLogs } from "@/lib/registration/sheets-client";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const auth = await requireAdmin();
  if (!auth.ok) {
    return NextResponse.json(
      { ok: false, error: auth.error },
      { status: auth.status }
    );
  }

  const url = new URL(request.url);
  const queryParams = buildAuditQueryParams(auth.session, {
    action: url.searchParams.get("action") || undefined,
    outcome: url.searchParams.get("outcome") || undefined,
    adminEmail: url.searchParams.get("adminEmail") || undefined,
    search: url.searchParams.get("search") || undefined,
    limit: url.searchParams.get("limit")
      ? Number(url.searchParams.get("limit"))
      : undefined,
  });

  const result = await listCompanyAuditLogs(queryParams);
  if (!result.ok) {
    return NextResponse.json(
      { ok: false, code: result.code, error: result.error },
      { status: 503 }
    );
  }

  const entries = filterAuditEntriesForSession(
    result.data.entries,
    auth.session
  );

  return NextResponse.json({
    ok: true,
    entries,
    role: auth.session.role,
    adminId: auth.session.adminId,
  });
}
