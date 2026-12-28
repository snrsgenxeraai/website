# S.N.R.S. GenXEraAI — Website & Internship Registry

Official Next.js App Router application for **S.N.R.S. GenXEraAI**, covering internship discovery, student registration, admin-approved student verification, multi-admin RBAC, company activity auditing, and an isolated Demo QR payment preview.

---

## 1. Student Registration & Enrollment

- **Homepage Enroll Now Modal** ([`src/components/modals/EnrollModalContext.tsx`](src/components/modals/EnrollModalContext.tsx), [`src/components/payment/PaymentStep.tsx`](src/components/payment/PaymentStep.tsx)):
  - Collects all required registration fields and submits `POST /api/register` **before** displaying any payment QR.
  - Enforces [`evaluateEnrollPaymentEligibility()`](src/lib/registration/payment-eligibility.ts): requires **HTTP 201**, a valid `registrationId` (`SNRS-GXA-YYYY-XXXXXX`), `paymentStatus === "Unpaid"`, and non-rejected status (`Pending` or `Approved`). Queued (`HTTP 202`), `Paid`, `Pending Verification`, `Refunded`, `Rejected`, or malformed responses block payment QR display.
  - Closing the payment modal never marks a registration `Paid`.
- **Official Registration Page (`/register`)** ([`src/app/register/page.tsx`](src/app/register/page.tsx), [`src/components/forms/RegistrationForm.tsx`](src/components/forms/RegistrationForm.tsx)):
  - Submits to `POST /api/register` (rate-limited: `10` requests / `10` min per IP) with normalized `(collegeName, rollNumber)` duplicate protection (`409 DUPLICATE_REGISTRATION`) and `201` / `202` idempotent sync handling.

---

## 2. Demo QR Payment Limitations

- `/register` includes an isolated **Demo Payment Experience** ([`src/components/payments/DemoPaymentPanel.tsx`](src/components/payments/DemoPaymentPanel.tsx), [`src/components/payments/DemoQrGraphic.tsx`](src/components/payments/DemoQrGraphic.tsx), [`src/lib/payments/demo-payment.ts`](src/lib/payments/demo-payment.ts)):
  - Explicitly labeled **`DEMO MODE — NO REAL PAYMENT`** and **`DEMO QR · NON-SCANNABLE`**.
  - Renders a decorative 21×21 SVG matrix with a `"DEMO"` cutout (no UPI URI, no payment gateway, no card/bank credential collection).
  - **Preview Demo Payment** runs purely client-side (`syncStatus: "demo-preview"`) without calling `/api/register` or writing to Google Sheets.
  - Simulated confirmation updates local React state only; backend `Payment Status` remains `Unpaid` until verified manually by the GENXERAAI team.
  - WhatsApp Handoff Preview generates a `[DEMO — NO REAL PAYMENT]` message link for manual user initiation only.

---

## 3. Admin-Approved Student Verification & Roll Synchronization

- **Public Verification (`/verify` & `POST /api/verify-student`)**:
  - Accepts only a **College Roll Number** and returns strictly a boolean verification result (`verified: true | false`) with zero student PII.
  - In Google Apps Script (`verify_roll` action in [`google-apps-script/Code.gs`](google-apps-script/Code.gs)), verification checks the union of:
    1. Manual verification records in `VERIFY_SHEET_NAME` (e.g., `Sheet1`, `ROLL_COLUMN`), and
    2. Admin-approved student rolls synchronized to `APPROVED_SHEET_NAME` (`Approved_Registrations`).
- **Synchronization & Revocation**:
  - Approving a registration (`Registration Status = Approved`) synchronizes its normalized roll number and `Registration ID` into `Approved_Registrations`.
  - Moving an approved registration to `Rejected` or `Pending` (or deleting a synthetic test record via `admin_delete_registrations`) revokes its entry from `Approved_Registrations` so `/verify` immediately reflects **Not Verified** (manual `Sheet1` records remain untouched).
  - `/api/admin/registrations/[id]/sync` allows manual resynchronization (`admin_resync_approved`).

---

## 4. Multi-Admin RBAC, Account Management & Session Security

- **Roles**:
  - **Super Admin (`super_admin`)**: Full access to **Registrations**, **Admin Accounts**, and company-wide **Activity History** (`CompanyAuditLog`). Can create, activate/deactivate, change roles, reset passwords, and remove other admin accounts.
  - **Standard Admin (`admin`)**: Access to **Registrations** and their **own** `Activity History` only. Blocked (`403 Forbidden`) from all `/api/admin/accounts*` endpoints.
- **Super Admin Self-Protection**:
  - Self-removal, self-deactivation, and self-demotion are blocked in the UI, API (`evaluateAdminSelfProtection()` → `409 SELF_ACTION_PROTECTED`), and Apps Script, and logged as `ADMIN_SELF_ACTION_BLOCKED` (`DENIED`).
  - Last active Super Admin protection prevents leaving the system without an active Super Admin.
- **Authentication & Sessions**:
  - Passwords use per-account `scrypt:<salt_hex>:<derived_key_hex>` hashes (never stored or returned in plaintext).
  - Sessions use HMAC-SHA256 signed `HttpOnly` cookies carrying `adminId`, `email`, `role`, and `tokenVersion`.
  - Any role change, deactivation, or password reset increments `tokenVersion`, immediately invalidating prior session cookies.
  - Deactivated accounts are denied login with `403 ACCOUNT_DEACTIVATED`.

---

## 5. Company Activity Audit (`CompanyAuditLog`)

- Append-only audit trail recorded in `CompanyAuditLog` and exposed via `GET /api/admin/audit`.
- Actor identity is derived strictly from the verified server session (never client input), with recursive metadata sanitization to strip secrets, tokens, and `scrypt:` hashes.
- Covers `LOGIN_SUCCESS`, `LOGIN_FAILED`, `LOGOUT`, `ADMIN_CREATED`, `ADMIN_DEACTIVATED`, `ADMIN_REACTIVATED`, `ROLE_CHANGED`, `PASSWORD_RESET`, `ADMIN_REMOVED`, `ADMIN_SELF_ACTION_BLOCKED`, `REG_APPROVED`, `REG_REJECTED`, `REG_RESYNC`, `PAYMENT_UPDATED`, and `EXPORT_CSV` / `EXPORT_XLSX`.
- Sensitive actions (successful login, CSV/XLSX exports) fail closed if mandatory audit persistence fails.

---

## 6. Google Apps Script & Google Sheets Structure

- Backend script: [`google-apps-script/Code.gs`](google-apps-script/Code.gs) authenticated via constant-time `API_SECRET` comparison (`GOOGLE_APPS_SCRIPT_SECRET`).
- Spreadsheet tabs:
  - `Registrations` (`SHEET_NAME`) — Student registration records and statuses.
  - `IdempotencyLog` — Normalized `(collegeName, rollNumber)` duplicate prevention.
  - `Sheet1` (`VERIFY_SHEET_NAME`, `ROLL_COLUMN`) — Manually maintained verification roll numbers.
  - `Approved_Registrations` (`APPROVED_SHEET_NAME`) — Synchronized admin-approved roll numbers.
  - `AdminAccounts` — Persistent administrator accounts (`adminId`, `email`, `role`, `status`, `passwordHash`, `tokenVersion`).
  - `CompanyAuditLog` — Append-only administrative and security audit log.

See [docs/GOOGLE_SHEETS_SETUP.md](docs/GOOGLE_SHEETS_SETUP.md) and [docs/STUDENT_VERIFICATION_SETUP.md](docs/STUDENT_VERIFICATION_SETUP.md) for setup details.

---

## 7. Environment Separation, Deployment & Rollback

- **Production vs. Preview Separation**:
  - **Production** (`main` branch on Vercel `genxera-ai/genxeraai-website`, `https://genxeraai-website.vercel.app/`) uses Production-scoped `GOOGLE_APPS_SCRIPT_URL`, `GOOGLE_APPS_SCRIPT_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD_HASH`, and `ADMIN_SESSION_SECRET` pointing to the Production Apps Script Web App.
  - **Preview** (`feature/*` branches) uses branch-scoped Preview variables pointing exclusively to `STAGING_GENXERAAI_Backend` and a separate `ADMIN_SESSION_SECRET`.
- **Rollback**:
  - **Apps Script**: Revert the Web App deployment version in Google Apps Script (`Deploy → Manage deployments`).
  - **Vercel**: Promote or redeploy the previous known-good `main` deployment in Vercel Dashboard.
  - **Google Sheets**: Restore from the pre-promotion Google Drive spreadsheet backup (`BACKUP_2026-12-28_PRE_MULTI_ADMIN_Internships_Student_Data`).

---

## 8. Local Verification Commands

```bash
npm run lint
npx tsc --noEmit
node --experimental-strip-types --test src/lib/registration/audit.test.ts src/lib/registration/payment-eligibility.test.ts src/lib/registration/security.test.ts
npm run build
```
