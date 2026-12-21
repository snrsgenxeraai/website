import { NextResponse } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  buildAdminCookieOptions,
} from "@/lib/registration/security";

export const dynamic = "force-dynamic";

export async function POST() {
  const response = NextResponse.json({ ok: true });
  response.cookies.set(ADMIN_COOKIE_NAME, "", buildAdminCookieOptions(0));
  return response;
}
