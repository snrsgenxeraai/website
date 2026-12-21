import crypto from "crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE_NAME = "snrs_gxa_admin_session";
const SESSION_TTL_MS = 1000 * 60 * 60 * 8; // 8 hours

export function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function isAdminConfigured(): boolean {
  return Boolean(
    process.env.ADMIN_EMAIL &&
      (process.env.ADMIN_PASSWORD_HASH || process.env.ADMIN_PASSWORD) &&
      process.env.ADMIN_SESSION_SECRET &&
      process.env.ADMIN_SESSION_SECRET.length >= 24
  );
}

function verifyPassword(provided: string): boolean {
  const hashSpec = process.env.ADMIN_PASSWORD_HASH;
  if (hashSpec && hashSpec.startsWith("scrypt:")) {
    // Format: scrypt:<salt_hex>:<derived_key_hex>
    const parts = hashSpec.split(":");
    if (parts.length !== 3) return false;
    const salt = Buffer.from(parts[1], "hex");
    const expected = Buffer.from(parts[2], "hex");
    if (salt.length === 0 || expected.length === 0) return false;
    const derived = crypto.scryptSync(provided, salt, expected.length);
    return crypto.timingSafeEqual(derived, expected);
  }

  const plainEnv = process.env.ADMIN_PASSWORD;
  if (plainEnv) {
    return safeEqual(provided, plainEnv);
  }
  return false;
}

export function verifyAdminCredentials(email: string, password: string): boolean {
  const expectedEmail = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
  if (!expectedEmail || !isAdminConfigured()) return false;
  const emailOk = safeEqual(email.trim().toLowerCase(), expectedEmail);
  const passOk = verifyPassword(password);
  return emailOk && passOk;
}

function signPayload(payloadB64: string): string {
  const secret = process.env.ADMIN_SESSION_SECRET || "";
  return crypto
    .createHmac("sha256", secret)
    .update(payloadB64)
    .digest("base64url");
}

export function createSessionToken(email: string): string {
  const payload = JSON.stringify({
    email: email.trim().toLowerCase(),
    exp: Date.now() + SESSION_TTL_MS,
    nonce: crypto.randomBytes(8).toString("hex"),
  });
  const payloadB64 = Buffer.from(payload, "utf8").toString("base64url");
  const sig = signPayload(payloadB64);
  return `${payloadB64}.${sig}`;
}

export function verifySessionToken(
  token: string | undefined
): { valid: true; email: string } | { valid: false } {
  if (!token || !isAdminConfigured()) return { valid: false };
  const parts = token.split(".");
  if (parts.length !== 2) return { valid: false };
  const [payloadB64, sig] = parts;
  const expectedSig = signPayload(payloadB64);
  if (!safeEqual(sig, expectedSig)) return { valid: false };

  try {
    const parsed = JSON.parse(
      Buffer.from(payloadB64, "base64url").toString("utf8")
    ) as { email?: string; exp?: number };
    if (!parsed.email || typeof parsed.exp !== "number") return { valid: false };
    if (Date.now() > parsed.exp) return { valid: false };
    return { valid: true, email: parsed.email };
  } catch {
    return { valid: false };
  }
}

export async function getAdminSession(): Promise<
  { authenticated: true; email: string } | { authenticated: false }
> {
  const store = await cookies();
  const token = store.get(ADMIN_COOKIE_NAME)?.value;
  const result = verifySessionToken(token);
  if (!result.valid) return { authenticated: false };
  return { authenticated: true, email: result.email };
}

export function buildAdminCookieOptions(maxAgeSeconds = SESSION_TTL_MS / 1000) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge: Math.floor(maxAgeSeconds),
  };
}
