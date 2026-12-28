# GENXERAAI – Verify Student (Google Sheets Setup Guide)

This guide explains how to connect the **Verify Student** page (`/verify`) to a **private** Google Spreadsheet maintained by the GENXERAAI administrator.

Once configured, you only need to add a student's **College Roll Number** to the spreadsheet — the website reads the latest records automatically with **no code change or redeployment required**.

> No spreadsheet IDs, credentials, or service account keys are invented or committed in this repository.

---

## How Verification Works

1. A visitor enters only their **College Roll Number** on `/verify` and clicks **Verify Student**.
2. The browser calls the server-side endpoint `POST /api/verify-student`.
3. On the server, `src/lib/registration/google-sheets-verifier.ts`:
   - Normalizes the roll number (trims whitespace, removes internal spaces, uppercases).
   - Validates input format and enforces per-IP rate limiting (`20` checks / 5 min; `5` forced refreshes / 5 min).
   - Fetches **only** the configured Roll Number column from Google Sheets API v4 (using a short-lived read-only OAuth2 JWT token minted via Node's built-in `crypto` — zero extra packages).
   - Deduplicates duplicate roll numbers safely using a `Set`.
   - Caches **only** the normalized `Set<string>` of roll numbers in memory for `VERIFY_CACHE_TTL_SECONDS` (default `30` seconds; set `0` for always-live reads). Clicking **Refresh & Re-check** bypasses the cache immediately.
4. Returns strictly a boolean result (`Student Verified Successfully` or `Student Not Verified`) — **zero student names, emails, phones, duplicate counts, or raw spreadsheet rows** are ever sent to the frontend.
5. If Google Sheets is unreachable, misconfigured, or times out, the API returns HTTP `503` and the UI displays **Verification Service Temporarily Unavailable** — never falsely reporting **Student Not Verified**.

---

## Method 1 (Recommended): Private Google Sheet + Service Account (Read-Only)

### Step 1: Prepare your Google Spreadsheet
1. Create or open your private Google Spreadsheet under your company Google account (e.g. `s.n.r.s.genxeraai@gmail.com`).
2. Keep sharing set to **Restricted (Private)**.
3. Note your **Spreadsheet ID** from the browser URL:
   ```text
   https://docs.google.com/spreadsheets/d/THIS_PART_IS_YOUR_SPREADSHEET_ID/edit
   ```
4. Note the exact tab/worksheet name at the bottom (for example `Registrations` or `Sheet1`).
5. Ensure the sheet has a Roll Number column, e.g. header `Roll Number` in Row 1 (you can also specify a column letter such as `C` or `A`).

### Step 2: Create a Read-Only Google Service Account
1. Open [Google Cloud Console](https://console.cloud.google.com/) and select or create a project.
2. Go to **APIs & Services → Library**, search for **Google Sheets API**, and click **Enable**.
3. Go to **IAM & Admin → Service Accounts → Create Service Account** (e.g. `genxeraai-sheet-verifier`).
4. Skip optional IAM roles (no project-wide access is needed).
5. Open the created service account → **Keys → Add Key → Create new key → JSON**, and download the JSON key file.
   - **Never commit this JSON file to Git or share it publicly.**
6. Copy these two values from the downloaded JSON file:
   - `client_email` → `GOOGLE_SERVICE_ACCOUNT_EMAIL`
   - `private_key` → `GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY` (keep the `\n` escapes intact when pasting into `.env.local` or Vercel)

### Step 3: Share the Spreadsheet Privately with the Service Account
1. Open your Google Spreadsheet → click **Share**.
2. Paste the service account `client_email`.
3. Set permission to **Viewer** (read-only, least privilege).
4. Uncheck "Notify people" and click **Share**.

### Step 4: Configure Server Environment Variables
Add these **server-only** variables in `.env.local` (for local testing) and in **Vercel → Project Settings → Environment Variables** (when you are ready to deploy):

| Variable | Required | Example / Default | Purpose |
|---|---|---|---|
| `GOOGLE_SHEETS_SPREADSHEET_ID` | Yes | *(from sheet URL)* | Private spreadsheet ID |
| `GOOGLE_SHEETS_WORKSHEET_NAME` | No | `Registrations` | Exact worksheet/tab name |
| `GOOGLE_SHEETS_ROLL_NUMBER_COLUMN` | No | `Roll Number` | Header title in Row 1 **or** column letter (e.g. `A`, `C`) |
| `GOOGLE_SERVICE_ACCOUNT_EMAIL` | Yes | `...@...iam.gserviceaccount.com` | Service account `client_email` |
| `GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY` | Yes | `"-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"` | Service account `private_key` |
| `VERIFY_CACHE_TTL_SECONDS` | No | `30` | Short-lived cache TTL in seconds (`0`–`300`) |

> **Security:** Never prefix any of these variables with `NEXT_PUBLIC_`.

---

## Method 2 (Alternative): Existing Google Apps Script Web App

If you do not set the Service Account variables above, `/api/verify-student` automatically falls back to your existing Google Apps Script Web App (`GOOGLE_APPS_SCRIPT_URL` + `GOOGLE_APPS_SCRIPT_SECRET`) using the `verify_roll` action in [Code.gs](../google-apps-script/Code.gs).

`verify_roll` checks the union of:
- Manual verification records in `VERIFY_SHEET_NAME` (`ROLL_COLUMN`), and
- Admin-approved student rolls synchronized to `APPROVED_SHEET_NAME` (`Approved_Registrations`).

Approving a registration in `/admin` adds the student's normalized roll number to `Approved_Registrations`; changing the registration away from `Approved` revokes it from `Approved_Registrations` while preserving manual `Sheet1` records.

If you already deployed an older version of `Code.gs`, update it in Apps Script and create a new deployment version so `action: "verify_roll"` is active.

---

## API Reference

### `POST /api/verify-student`
Request body:
```json
{
  "rollNumber": "22B81A0501",
  "refresh": false
}
```
Responses:
- `200` (found): `{ "ok": true, "verified": true, "status": "verified", "message": "Student Verified Successfully", "checkedAt": "..." }`
- `200` (not found): `{ "ok": true, "verified": false, "status": "not_verified", "message": "Student Not Verified", "checkedAt": "..." }`
- `400` (empty/invalid roll number): `{ "ok": false, "code": "VALIDATION_ERROR", "error": "..." }`
- `429` (rate limit): `{ "ok": false, "code": "RATE_LIMITED", "error": "..." }`
- `503` (not configured / Sheets unavailable / column missing): `{ "ok": false, "code": "...", "error": "..." }`

---

## Checklist After Connecting Your Spreadsheet
1. Enter a roll number present in the sheet (try extra spaces & lowercase) → expect **Student Verified Successfully**.
2. Enter a roll number not in the sheet → expect **Student Not Verified**.
3. Add a new roll number directly to Google Sheets → wait `≤ 30s` (or click **Refresh & Re-check**) → confirm it verifies with **no redeploy**.
4. Add a duplicate of an existing roll number → confirm it still returns **Student Verified Successfully** safely.
5. Submit an empty or invalid value (e.g. `12` or `<script>`) → confirm validation error.
6. Confirm browser DevTools Network tab shows **only** `{ ok, verified, status, message, checkedAt }` and zero credentials or other student records.
