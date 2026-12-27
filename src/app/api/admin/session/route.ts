import { NextResponse } from "next/server";
import {
  getAdminSession,
  isAdminConfigured,
} from "@/lib/registration/security";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!isAdminConfigured()) {
    return NextResponse.json({
      ok: true,
      configured: false,
      authenticated: false,
    });
  }
  const session = await getAdminSession();
  return NextResponse.json({
    ok: true,
    configured: true,
    authenticated: session.authenticated,
    adminId: session.authenticated ? session.adminId : undefined,
    email: session.authenticated ? session.email : undefined,
    role: session.authenticated ? session.role : undefined,
  });
}
