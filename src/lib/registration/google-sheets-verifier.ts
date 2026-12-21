import crypto from "node:crypto";
import { normalizeRollNumber } from "./validation";
import {
  isSheetsConfigured as isAppsScriptConfigured,
  verifyRollOnlyInSheet,
} from "./sheets-client";

/**
 * Server-side Google Sheets student verification module.
 *
 * NEVER import this module from a "use client" component.
 * Credentials, spreadsheet IDs, access tokens, and raw spreadsheet rows stay
 * strictly on the server.
 *
 * Integration modes (checked in priority order):
 *   1. Direct Google Sheets API v4 (read-only Service Account OAuth2 JWT)
 *      Required env vars:
 *        - GOOGLE_SHEETS_SPREADSHEET_ID
 *        - GOOGLE_SERVICE_ACCOUNT_EMAIL
 *        - GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY
 *      Optional env vars:
 *        - GOOGLE_SHEETS_WORKSHEET_NAME     (default: "Registrations")
 *        - GOOGLE_SHEETS_ROLL_NUMBER_COLUMN (default: "Roll Number"; accepts header name OR A1 column letter)
 *        - VERIFY_CACHE_TTL_SECONDS         (default: 30; clamped 0..300)
 *
 *   2. Existing Google Apps Script Web App (`verify_roll` action)
 *      Required env vars:
 *        - GOOGLE_APPS_SCRIPT_URL
 *        - GOOGLE_APPS_SCRIPT_SECRET
 */

export type VerifierErrorCode =
  | "SHEETS_NOT_CONFIGURED"
  | "SHEETS_UNAVAILABLE"
  | "COLUMN_NOT_FOUND";

export type VerifyRollResult =
  | {
      ok: true;
      verified: boolean;
      checkedAt: string;
      cached: boolean;
    }
  | {
      ok: false;
      code: VerifierErrorCode;
      error: string;
    };

interface ServiceAccountConfig {
  spreadsheetId: string;
  worksheetName: string;
  rollColumn: string;
  clientEmail: string;
  privateKey: string;
  cacheTtlMs: number;
}

interface TokenCache {
  accessToken: string;
  expiresAt: number;
}

interface RollSetCache {
  rollNumbers: Set<string>;
  resolvedColumnLetter: string | null;
  fetchedAt: number;
  expiresAt: number;
  cacheKey: string;
}

const TOKEN_URL = "https://oauth2.googleapis.com/token";
const SHEETS_SCOPE = "https://www.googleapis.com/auth/spreadsheets.readonly";
const FETCH_TIMEOUT_MS = 10_000;

let tokenCache: TokenCache | null = null;
let rollSetCache: RollSetCache | null = null;

function parseCacheTtlMs(): number {
  const raw = process.env.VERIFY_CACHE_TTL_SECONDS;
  if (raw === undefined || raw.trim() === "") return 30_000;
  const seconds = Number(raw);
  if (!Number.isFinite(seconds)) return 30_000;
  return Math.max(0, Math.min(300, Math.floor(seconds))) * 1000;
}

function getServiceAccountConfig(): ServiceAccountConfig | null {
  const spreadsheetId = process.env.GOOGLE_SHEETS_SPREADSHEET_ID?.trim();
  const clientEmail = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL?.trim();
  const rawKey = process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY?.trim();

  if (!spreadsheetId || !clientEmail || !rawKey) {
    return null;
  }

  const worksheetName =
    process.env.GOOGLE_SHEETS_WORKSHEET_NAME?.trim() || "Registrations";
  const rollColumn =
    process.env.GOOGLE_SHEETS_ROLL_NUMBER_COLUMN?.trim() || "Roll Number";
  const privateKey = rawKey.replace(/\\n/g, "\n");

  return {
    spreadsheetId,
    worksheetName,
    rollColumn,
    clientEmail,
    privateKey,
    cacheTtlMs: parseCacheTtlMs(),
  };
}

export function isStudentVerifierConfigured(): boolean {
  return Boolean(getServiceAccountConfig() || isAppsScriptConfigured());
}

/** Test-only helper to clear in-memory caches between isolated unit checks. */
export function __resetVerifierCacheForTesting(): void {
  tokenCache = null;
  rollSetCache = null;
}

function indexToColumnLetter(zeroBasedIndex: number): string {
  let n = zeroBasedIndex + 1;
  let result = "";
  while (n > 0) {
    const rem = (n - 1) % 26;
    result = String.fromCharCode(65 + rem) + result;
    n = Math.floor((n - 1) / 26);
  }
  return result;
}

function quoteSheetName(name: string): string {
  return `'${name.replace(/'/g, "''")}'`;
}

function isColumnLetter(value: string): boolean {
  return /^[A-Za-z]{1,3}$/.test(value.trim());
}

function normalizeHeader(value: string): string {
  return value.trim().replace(/\s+/g, " ").toLowerCase();
}

function isLikelyHeaderCell(value: string, expectedHeader: string): boolean {
  const norm = normalizeHeader(value);
  if (!norm) return false;
  if (norm === normalizeHeader(expectedHeader)) return true;
  return (
    norm === "roll number" ||
    norm === "college roll number" ||
    norm === "roll no" ||
    norm === "roll no." ||
    norm === "rollnumber" ||
    norm === "student roll number"
  );
}

function base64UrlEncode(input: string | Buffer): string {
  return Buffer.from(input)
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
}

function buildServiceAccountJwt(clientEmail: string, privateKey: string): string {
  const nowSec = Math.floor(Date.now() / 1000);
  const header = base64UrlEncode(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const payload = base64UrlEncode(
    JSON.stringify({
      iss: clientEmail,
      scope: SHEETS_SCOPE,
      aud: TOKEN_URL,
      iat: nowSec,
      exp: nowSec + 3600,
    })
  );
  const signingInput = `${header}.${payload}`;
  const signer = crypto.createSign("RSA-SHA256");
  signer.update(signingInput);
  signer.end();
  const signature = signer.sign(privateKey, "base64url");
  return `${signingInput}.${signature}`;
}

async function fetchWithTimeout(
  url: string,
  init: RequestInit
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    return await fetch(url, {
      ...init,
      cache: "no-store",
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timer);
  }
}

async function getAccessToken(
  cfg: ServiceAccountConfig
): Promise<{ ok: true; token: string } | { ok: false; error: string }> {
  const now = Date.now();
  if (tokenCache && tokenCache.expiresAt > now + 60_000) {
    return { ok: true, token: tokenCache.accessToken };
  }

  let assertion: string;
  try {
    assertion = buildServiceAccountJwt(cfg.clientEmail, cfg.privateKey);
  } catch {
    return {
      ok: false,
      error: "Google Service Account credentials could not be processed.",
    };
  }

  try {
    const res = await fetchWithTimeout(TOKEN_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
        assertion,
      }).toString(),
    });

    if (!res.ok) {
      return {
        ok: false,
        error: "Failed to authenticate with Google Sheets API.",
      };
    }

    const data = (await res.json()) as {
      access_token?: string;
      expires_in?: number;
    };
    if (!data.access_token) {
      return {
        ok: false,
        error: "Google authentication returned an invalid response.",
      };
    }

    const ttlMs = Math.max(60, Number(data.expires_in) || 3600) * 1000;
    tokenCache = {
      accessToken: data.access_token,
      expiresAt: now + ttlMs,
    };
    return { ok: true, token: data.access_token };
  } catch {
    return {
      ok: false,
      error: "Unable to reach Google authentication service.",
    };
  }
}

async function fetchSheetValues(
  spreadsheetId: string,
  range: string,
  accessToken: string
): Promise<
  | { ok: true; values: string[][] }
  | { ok: false; error: string }
> {
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
    spreadsheetId
  )}/values/${encodeURIComponent(range)}?majorDimension=ROWS&valueRenderOption=FORMATTED_VALUE`;

  try {
    const res = await fetchWithTimeout(url, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Accept: "application/json",
      },
    });

    if (!res.ok) {
      return {
        ok: false,
        error: "Google Sheets verification data could not be retrieved.",
      };
    }

    const data = (await res.json()) as { values?: unknown };
    const values = Array.isArray(data.values)
      ? (data.values as unknown[][]).map((row) =>
          Array.isArray(row) ? row.map((cell) => String(cell ?? "")) : []
        )
      : [];
    return { ok: true, values };
  } catch {
    return {
      ok: false,
      error: "Google Sheets service timed out or is temporarily unavailable.",
    };
  }
}

async function loadNormalizedRollNumbers(
  cfg: ServiceAccountConfig,
  forceRefresh: boolean
): Promise<
  | { ok: true; rollNumbers: Set<string>; checkedAt: string; cached: boolean }
  | { ok: false; code: VerifierErrorCode; error: string }
> {
  const now = Date.now();
  const cacheKey = `${cfg.spreadsheetId}::${cfg.worksheetName}::${cfg.rollColumn}`;

  if (
    !forceRefresh &&
    cfg.cacheTtlMs > 0 &&
    rollSetCache &&
    rollSetCache.cacheKey === cacheKey &&
    rollSetCache.expiresAt > now
  ) {
    return {
      ok: true,
      rollNumbers: rollSetCache.rollNumbers,
      checkedAt: new Date(rollSetCache.fetchedAt).toISOString(),
      cached: true,
    };
  }

  const auth = await getAccessToken(cfg);
  if (!auth.ok) {
    return { ok: false, code: "SHEETS_UNAVAILABLE", error: auth.error };
  }

  const sheetPrefix = quoteSheetName(cfg.worksheetName);

  // Resolve the exact column letter so we fetch ONLY the roll-number column
  // over the wire — never downloading unrelated student PII columns.
  let columnLetter: string | null = isColumnLetter(cfg.rollColumn)
    ? cfg.rollColumn.trim().toUpperCase()
    : rollSetCache?.cacheKey === cacheKey
    ? rollSetCache.resolvedColumnLetter
    : null;

  if (!columnLetter) {
    const headerRes = await fetchSheetValues(
      cfg.spreadsheetId,
      `${sheetPrefix}!1:1`,
      auth.token
    );
    if (!headerRes.ok) {
      return {
        ok: false,
        code: "SHEETS_UNAVAILABLE",
        error: headerRes.error,
      };
    }

    const headerRow = headerRes.values[0] ?? [];
    const targetNorm = normalizeHeader(cfg.rollColumn);
    const matchIndex = headerRow.findIndex(
      (cell) => normalizeHeader(cell) === targetNorm
    );

    if (matchIndex === -1) {
      return {
        ok: false,
        code: "COLUMN_NOT_FOUND",
        error:
          "Configured roll-number column was not found in the Google Spreadsheet.",
      };
    }

    columnLetter = indexToColumnLetter(matchIndex);
  }

  const colRes = await fetchSheetValues(
    cfg.spreadsheetId,
    `${sheetPrefix}!${columnLetter}:${columnLetter}`,
    auth.token
  );
  if (!colRes.ok) {
    return { ok: false, code: "SHEETS_UNAVAILABLE", error: colRes.error };
  }

  // Use a Set to safely deduplicate duplicate roll numbers in the spreadsheet.
  const rollSet = new Set<string>();
  const rows = colRes.values;
  for (let i = 0; i < rows.length; i++) {
    const rawCell = String(rows[i]?.[0] ?? "").trim();
    if (!rawCell) continue;
    // Skip header row (index 0) when it represents the column title.
    if (i === 0 && isLikelyHeaderCell(rawCell, cfg.rollColumn)) {
      continue;
    }
    const normalized = normalizeRollNumber(rawCell);
    if (normalized) {
      rollSet.add(normalized);
    }
  }

  const fetchedAt = Date.now();
  rollSetCache = {
    rollNumbers: rollSet,
    resolvedColumnLetter: columnLetter,
    fetchedAt,
    expiresAt: fetchedAt + cfg.cacheTtlMs,
    cacheKey,
  };

  return {
    ok: true,
    rollNumbers: rollSet,
    checkedAt: new Date(fetchedAt).toISOString(),
    cached: false,
  };
}

/**
 * Verifies a single normalized college roll number against Google Sheets.
 * Returns strictly boolean verification outcome — zero student PII or sheet data.
 */
export async function verifyStudentRollNumber(
  rawRollNumber: string,
  options: { refresh?: boolean } = {}
): Promise<VerifyRollResult> {
  const normalizedRoll = normalizeRollNumber(rawRollNumber);

  // Mode 1: Direct Google Sheets API v4 (Service Account, read-only)
  const saConfig = getServiceAccountConfig();
  if (saConfig) {
    const loaded = await loadNormalizedRollNumbers(
      saConfig,
      Boolean(options.refresh)
    );
    if (!loaded.ok) {
      return loaded;
    }

    return {
      ok: true,
      verified: loaded.rollNumbers.has(normalizedRoll),
      checkedAt: loaded.checkedAt,
      cached: loaded.cached,
    };
  }

  // Mode 2: Existing Google Apps Script Web App fallback
  if (isAppsScriptConfigured()) {
    const res = await verifyRollOnlyInSheet(normalizedRoll);
    if (!res.ok) {
      return {
        ok: false,
        code: "SHEETS_UNAVAILABLE",
        error:
          "Verification service is temporarily unavailable. Please try again shortly.",
      };
    }
    return {
      ok: true,
      verified: Boolean(res.data.verified),
      checkedAt: new Date().toISOString(),
      cached: false,
    };
  }

  return {
    ok: false,
    code: "SHEETS_NOT_CONFIGURED",
    error:
      "Student verification is not connected to Google Sheets yet. Please contact the GENXERAAI administrator.",
  };
}
