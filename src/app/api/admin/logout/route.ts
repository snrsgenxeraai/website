import { NextResponse } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  buildAdminCookieOptions,
  getAdminSession,
} from "@/lib/registration/security";
import { appendCompanyAuditLog } from "@/lib/registration/sheets-client";

export const dynamic = "force-dynamic";

export async function POST() {
  const session = await getAdminSession();
  if (session.authenticated) {
    await appendCompanyAuditLog({
      adminId: session.adminId,
      adminEmail: session.email,
      action: "LOGOUT",
      targetType: "admin_session",
      targetId: session.adminId,
      outcome: "SUCCESS",
      metadata: { role: session.role },
    }).catch(() => {});
  }

  const response = NextResponse.json({ ok: true });
  response.cookies.set(ADMIN_COOKIE_NAME, "", buildAdminCookieOptions(0));
  return response;
}
