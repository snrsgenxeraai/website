import { NextResponse } from "next/server";
import { checkRateLimit, getClientIp } from "@/lib/registration/rate-limit";
import {
  ADMIN_COOKIE_NAME,
  buildAdminCookieOptions,
  createSessionToken,
  isAdminConfigured,
  verifyAdminCredentials,
} from "@/lib/registration/security";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`admin-login:${ip}`, 8, 15 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { ok: false, error: "Too many login attempts. Please wait before trying again." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } }
    );
  }

  if (!isAdminConfigured()) {
    return NextResponse.json(
      {
        ok: false,
        code: "ADMIN_NOT_CONFIGURED",
        error:
          "Administrator authentication is not configured yet. Set ADMIN_EMAIL, ADMIN_PASSWORD_HASH (or ADMIN_PASSWORD), and ADMIN_SESSION_SECRET on the server.",
      },
      { status: 503 }
    );
  }

  let body: { email?: unknown; password?: unknown };
  try {
    body = (await request.json()) as { email?: unknown; password?: unknown };
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request payload." },
      { status: 400 }
    );
  }

  const email = String(body.email ?? "").trim();
  const password = String(body.password ?? "");

  if (!email || !password || !verifyAdminCredentials(email, password)) {
    return NextResponse.json(
      { ok: false, error: "Invalid administrator email or password." },
      { status: 401 }
    );
  }

  const token = createSessionToken(email);
  const response = NextResponse.json({
    ok: true,
    email: email.toLowerCase(),
  });
  response.cookies.set(ADMIN_COOKIE_NAME, token, buildAdminCookieOptions());
  return response;
}
