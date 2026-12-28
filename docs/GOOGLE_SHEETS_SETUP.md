# S.N.R.S. GenXEraAI – Google Sheets Integration & Verification Setup Guide

**Company Google Account:** `s.n.r.s.genxeraai@gmail.com`
**Spreadsheet Name:** `S.N.R.S. GenXEraAI – Internship Registration Database`

> Knowing the company email address alone does **not** grant access to Google Sheets. The owner of `s.n.r.s.genxeraai@gmail.com` must complete Steps 1–5 below to authorize and connect the backend.

---

## 1. Create the Google Spreadsheet

1. Sign in to Google using **`s.n.r.s.genxeraai@gmail.com`**.
2. Open [Google Sheets](https://sheets.google.com) and create a new spreadsheet.
3. Name it: **`S.N.R.S. GenXEraAI – Internship Registration Database`**
4. Rename Sheet 1 to **`Registrations`** (keeping sharing **Restricted / Private** to authorized company personnel only).
5. Row 1 headers (also created automatically by `Code.gs` if left blank):
   1. `Registration ID`
   2. `Student Name`
   3. `Roll Number`
   4. `College Name`
   5. `Department`
   6. `Academic Year`
   7. `Email Address`
   8. `Mobile Number`
   9. `Internship Domain`
   10. `Registration Date`
   11. `Payment Status`
   12. `Registration Status`

---

## 2. Configure Google Apps Script (`google-apps-script/Code.gs`)

1. Inside the spreadsheet, open **Extensions → Apps Script**.
2. Replace the contents of `Code.gs` with [google-apps-script/Code.gs](../google-apps-script/Code.gs).
3. Save the project (e.g. `SNRS GenXEraAI Registration API`).
4. Generate a strong random secret (at least 32 characters) in your terminal:
   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```
5. In Apps Script, open **Project Settings → Script Properties → Add script property**:
   - **Property:** `API_SECRET` → **Value:** *(paste the generated secret)*
   - **Property:** `SHEET_NAME` → **Value:** `Registrations` *(optional; default is `Registrations`)*
   - **Property:** `VERIFY_SHEET_NAME` → **Value:** `Sheet1` *(manual verification sheet)*
   - **Property:** `ROLL_COLUMN` → **Value:** `Roll Number` *(header or column letter in `VERIFY_SHEET_NAME`)*
   - **Property:** `APPROVED_SHEET_NAME` → **Value:** `Approved_Registrations` *(synced admin-approved rolls)*
   - **Property:** `SPREADSHEET_ID` → **Value:** *(target spreadsheet ID)*

---

## 3. Deploy the Apps Script as a Web App

1. Click **Deploy → New deployment → Select type: Web app**.
2. Configure:
   - **Description:** `S.N.R.S. GenXEraAI Registration Backend v1`
   - **Execute as:** `Me (s.n.r.s.genxeraai@gmail.com)`
   - **Who has access:** `Anyone` *(required so the Next.js server can call it without interactive OAuth; **every request is still rejected unless `API_SECRET` matches** using constant-time comparison)*
3. Click **Deploy** and authorize permissions under `s.n.r.s.genxeraai@gmail.com`.
4. Copy the generated **Web app URL** (`https://script.google.com/macros/s/.../exec`).

> **Security:** Never place the Web App URL or `API_SECRET` in frontend code, GitHub, or any `NEXT_PUBLIC_*` variable.

---

## 4. Configure Backend Environment Variables

Add these **server-only** variables in `.env.local` (local dev) and **Vercel → Project Settings → Environment Variables** (Production & Preview):

| Variable | Description |
|---|---|
| `GOOGLE_APPS_SCRIPT_URL` | Web app `/exec` URL from Step 3 |
| `GOOGLE_APPS_SCRIPT_SECRET` | Exact same value as `API_SECRET` in Apps Script |
| `ADMIN_EMAIL` | Authorized admin email (e.g. `s.n.r.s.genxeraai@gmail.com`) |
| `ADMIN_PASSWORD_HASH` | Recommended: scrypt hash generated below |
| `ADMIN_SESSION_SECRET` | Random secret (`≥ 24` chars) for HMAC-signed `HttpOnly` session cookies |

Generate `ADMIN_PASSWORD_HASH` (run locally — never commit the output):
```bash
node -e "const c=require('crypto'),s=c.randomBytes(16),p=process.argv[1];console.log('scrypt:'+s.toString('hex')+':'+c.scryptSync(p,s,64).toString('hex'))" "YOUR_STRONG_PASSWORD"
```

---

## 5. API Endpoint Documentation

All privileged operations run server-side inside Next.js Route Handlers.

| Endpoint | Method | Auth | Purpose |
|---|---|---|---|
| `/api/register` | `POST` | Public (rate-limited: 10 / 10m) | Validates input, prevents duplicates by normalized `(collegeName, rollNumber)`, writes row to Google Sheets (`201`), or queues safely for idempotent retry (`202`) if Sheets is temporarily down |
| `/api/verify` | `POST` | Public (rate-limited: 20 / 5m) | Searches normalized `(collegeName, rollNumber)`; returns **only** `registrationId`, `studentName`, `collegeName`, `department`, `internshipDomain`, `registrationStatus` (never email/mobile/payment) |
| `/api/admin/login` | `POST` | Rate-limited (8 / 15m) | Validates env-configured admin credentials; issues signed `HttpOnly` session cookie |
| `/api/admin/logout` | `POST` | Session | Clears admin session cookie |
| `/api/admin/session` | `GET` | Session | Reports auth state (no secrets) |
| `/api/admin/registrations` | `GET` | **Admin required (`401`)** | Flushes queued retries, fetches all rows + total/college/domain summary counts |
| `/api/admin/registrations/[id]` | `PATCH` | **Admin required (`401`)** | Updates `paymentStatus` and/or `registrationStatus` directly in Google Sheets and syncs/revokes `Approved_Registrations` |
| `/api/admin/registrations/[id]/sync` | `POST` | **Admin required (`401`)** | Manually resynchronizes an Approved registration to `Approved_Registrations` |
| `/api/admin/accounts` | `GET`, `POST` | **Super Admin (`403` for Standard Admin)** | Lists or creates persistent administrator accounts in `AdminAccounts` |
| `/api/admin/accounts/[id]` | `PATCH`, `DELETE` | **Super Admin (`403` for Standard Admin)** | Updates role/status/password or removes another admin account (blocks self-actions with `409 SELF_ACTION_PROTECTED`) |
| `/api/admin/audit` | `GET` | **Admin required (`401`)** | Reads `CompanyAuditLog` (company-wide for Super Admin; own `actorAccountId` only for Standard Admin) |
| `/api/admin/export?format=csv\|xlsx` | `GET` | **Admin required (`401`)** | Streams formula-injection-protected UTF-8 CSV or valid OpenXML `.xlsx` workbook (fail-closed audit) |

---

## 6. Post-Setup Verification Checklist (Do Not Leave Fake Records in Prod)

1. Submit a test registration on `/register` → confirm new row + unique `SNRS-GXA-YYYY-XXXXXX` ID appears in `Registrations`.
2. Resubmit the same college + roll number with different casing/spaces → confirm `409 DUPLICATE_REGISTRATION`.
3. Verify on `/verify`:
   - Pending record → `"Registration found. Approval is currently pending."`
   - Unknown record → `"No registration record found. Please verify the college name and roll number."`
4. Open `/admin` → confirm unauthorized `/api/admin/registrations` returns `401` before login; sign in → approve the test record & mark Paid → confirm Google Sheets updates immediately.
5. Re-verify on `/verify` → confirm `"Registration Found"` with status `Approved` and **zero** email/mobile/payment fields in the JSON response.
6. Test **Export CSV** and **Export Excel** buttons in `/admin`.
7. Delete your temporary test row from the `Registrations` sheet (and matching row in hidden `IdempotencyLog` sheet) before announcing publicly.

---

## 7. Production Deployment Notes

- Push `main` to GitHub (`https://github.com/snrsgenxeraai/website.git`) once authenticated as `snrsgenxeraai` (or collaborator).
- Set all server-only env vars from Section 4 in Vercel Project Settings, then redeploy.
- **Serverless queue note:** The built-in fallback retry queue writes to `os.tmpdir()`. For durable multi-instance retries across serverless cold starts, back `pending-queue.ts` with Supabase or Upstash Redis.
