import { COURSE_PROGRAMS, INTERNSHIP_TRACKS } from "@/lib/constants/programs";

export const PAYMENT_STATUSES = [
  "Unpaid",
  "Pending Verification",
  "Paid",
  "Refunded",
] as const;

export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export const REGISTRATION_STATUSES = [
  "Pending",
  "Registered",
  "Approved",
  "Rejected",
] as const;

export type RegistrationStatus = (typeof REGISTRATION_STATUSES)[number];

export const ACADEMIC_YEARS = [
  "1st Year",
  "2nd Year",
  "3rd Year",
  "4th Year",
  "Graduate / Fresher",
  "Postgraduate",
] as const;

export interface RegistrationInput {
  studentName: string;
  rollNumber: string;
  collegeName: string;
  department: string;
  academicYear: string;
  email: string;
  mobile: string;
  internshipDomain: string;
}

export interface RegistrationRecord extends RegistrationInput {
  registrationId: string;
  registrationDate: string;
  paymentStatus: PaymentStatus;
  registrationStatus: RegistrationStatus;
  reviewedBy?: string;
  reviewedAt?: string;
  reviewAction?: string;
  syncStatus?: string;
}

export type MilestoneStatus = "completed" | "current" | "upcoming";

export interface InternshipMilestone {
  readonly id: string;
  readonly title: string;
  readonly status: MilestoneStatus;
  readonly date?: string;
  readonly notes?: string;
}

export interface PublicVerificationRecord {
  registrationId: string;
  registrationStatus: RegistrationStatus;
  /** Optional — populated only when real milestone data exists in the backend. */
  timeline?: readonly InternshipMilestone[];
}

export function normalizeText(value: string): string {
  return value.trim().replace(/\s+/g, " ");
}

export function normalizeRollNumber(value: string): string {
  return value.trim().replace(/\s+/g, "").toUpperCase();
}

export function normalizeCollegeKey(value: string): string {
  return normalizeText(value).toLowerCase();
}

/**
 * Neutralizes spreadsheet formula injection (CSV/Excel cells starting with =, +, -, @, tab, CR).
 */
export function sanitizeSpreadsheetCell(value: string | number | null | undefined): string {
  const str = String(value ?? "").trim();
  if (/^[=+\-@\t\r]/.test(str)) {
    return `'${str}`;
  }
  return str;
}

export function escapeCsvCell(value: string | number | null | undefined): string {
  const safe = sanitizeSpreadsheetCell(value);
  if (/[",\r\n]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

const VALID_DOMAINS = new Set<string>([
  ...INTERNSHIP_TRACKS.map((t) => t.title),
  ...COURSE_PROGRAMS.map((c) => `${c.title} Course`),
]);
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const INDIAN_MOBILE_REGEX = /^(?:\+?91)?[6-9]\d{9}$/;
const ROLL_REGEX = /^[A-Z0-9][A-Z0-9/_-]{2,31}$/;

export function validateRegistrationInput(
  raw: unknown
): { ok: true; data: RegistrationInput } | { ok: false; error: string; field?: string } {
  if (!raw || typeof raw !== "object") {
    return { ok: false, error: "Invalid request payload." };
  }
  const input = raw as Record<string, unknown>;

  const studentName = normalizeText(String(input.studentName ?? ""));
  const rollNumber = normalizeRollNumber(String(input.rollNumber ?? ""));
  const collegeName = normalizeText(String(input.collegeName ?? ""));
  const department = normalizeText(String(input.department ?? ""));
  const academicYear = normalizeText(String(input.academicYear ?? ""));
  const email = normalizeText(String(input.email ?? "")).toLowerCase();
  const rawMobile = String(input.mobile ?? "").replace(/[\s-]/g, "");
  const internshipDomain = normalizeText(String(input.internshipDomain ?? ""));

  if (studentName.length < 2 || studentName.length > 100) {
    return { ok: false, field: "studentName", error: "Please enter the student's full name (2–100 characters)." };
  }
  if (!ROLL_REGEX.test(rollNumber)) {
    return { ok: false, field: "rollNumber", error: "Enter a valid roll number (3–32 alphanumeric characters, no spaces)." };
  }
  if (collegeName.length < 2 || collegeName.length > 160) {
    return { ok: false, field: "collegeName", error: "Please enter the full college name." };
  }
  if (department.length < 2 || department.length > 80) {
    return { ok: false, field: "department", error: "Please enter your department (e.g., CSE, ECE, AI & ML)." };
  }
  if (academicYear.length < 2 || academicYear.length > 40) {
    return { ok: false, field: "academicYear", error: "Please select your academic year." };
  }
  if (!EMAIL_REGEX.test(email) || email.length > 160) {
    return { ok: false, field: "email", error: "Please enter a valid email address." };
  }
  if (!INDIAN_MOBILE_REGEX.test(rawMobile)) {
    return { ok: false, field: "mobile", error: "Please enter a valid 10-digit Indian mobile number." };
  }
  if (!VALID_DOMAINS.has(internshipDomain)) {
    return { ok: false, field: "internshipDomain", error: "Please select a valid internship domain." };
  }

  const normalizedMobile = rawMobile.replace(/^\+?91/, "");

  return {
    ok: true,
    data: {
      studentName,
      rollNumber,
      collegeName,
      department,
      academicYear,
      email,
      mobile: normalizedMobile,
      internshipDomain,
    },
  };
}

export function validateVerifyInput(
  raw: unknown
): { ok: true; data: { collegeName: string; rollNumber: string } } | { ok: false; error: string } {
  if (!raw || typeof raw !== "object") {
    return { ok: false, error: "Invalid verification request." };
  }
  const input = raw as Record<string, unknown>;
  const collegeName = normalizeText(String(input.collegeName ?? ""));
  const rollNumber = normalizeRollNumber(String(input.rollNumber ?? ""));

  if (collegeName.length < 2 || collegeName.length > 160) {
    return { ok: false, error: "Please enter a valid college name." };
  }
  if (!ROLL_REGEX.test(rollNumber)) {
    return { ok: false, error: "Please enter a valid student roll number." };
  }

  return { ok: true, data: { collegeName, rollNumber } };
}

export function validateRollOnlyInput(
  raw: unknown
):
  | { ok: true; data: { rollNumber: string; refresh: boolean } }
  | { ok: false; error: string } {
  if (!raw || typeof raw !== "object") {
    return { ok: false, error: "Invalid verification request." };
  }
  const input = raw as Record<string, unknown>;
  const rawRoll = String(input.rollNumber ?? "");

  if (!rawRoll.trim()) {
    return { ok: false, error: "Please enter your college roll number." };
  }

  const rollNumber = normalizeRollNumber(rawRoll);
  if (!ROLL_REGEX.test(rollNumber)) {
    return {
      ok: false,
      error:
        "Please enter a valid college roll number (3–32 letters, numbers, or - / _).",
    };
  }

  return {
    ok: true,
    data: {
      rollNumber,
      refresh: input.refresh === true,
    },
  };
}

export function isPaymentStatus(v: unknown): v is PaymentStatus {
  return typeof v === "string" && (PAYMENT_STATUSES as readonly string[]).includes(v);
}

export function isRegistrationStatus(v: unknown): v is RegistrationStatus {
  return typeof v === "string" && (REGISTRATION_STATUSES as readonly string[]).includes(v);
}

export function isAllowedStatusTransition(
  fromStatus: RegistrationStatus,
  toStatus: RegistrationStatus
): boolean {
  if (fromStatus === toStatus) return true;
  if (fromStatus === "Pending" && (toStatus === "Approved" || toStatus === "Rejected")) {
    return true;
  }
  if (fromStatus === "Registered" && (toStatus === "Approved" || toStatus === "Rejected")) {
    return true;
  }
  if (fromStatus === "Approved" && toStatus === "Rejected") {
    return true;
  }
  if (fromStatus === "Rejected" && toStatus === "Pending") {
    return true;
  }
  return false;
}

export function computeSummary(records: readonly RegistrationRecord[]) {
  const collegeCounts = new Map<string, number>();
  const domainCounts = new Map<string, number>();
  let pending = 0;
  let approved = 0;
  let rejected = 0;
  let paid = 0;

  for (const r of records) {
    const colKey = normalizeText(r.collegeName);
    collegeCounts.set(colKey, (collegeCounts.get(colKey) ?? 0) + 1);

    domainCounts.set(
      r.internshipDomain,
      (domainCounts.get(r.internshipDomain) ?? 0) + 1
    );

    if (r.registrationStatus === "Pending") pending++;
    if (r.registrationStatus === "Approved" || r.registrationStatus === "Registered") {
      approved++;
    }
    if (r.registrationStatus === "Rejected") rejected++;
    if (r.paymentStatus === "Paid") paid++;
  }

  const byCollege = Array.from(collegeCounts.entries())
    .map(([collegeName, count]) => ({ collegeName, count }))
    .sort((a, b) => b.count - a.count);

  const byDomain = Array.from(domainCounts.entries())
    .map(([internshipDomain, count]) => ({ internshipDomain, count }))
    .sort((a, b) => b.count - a.count);

  return {
    total: records.length,
    pending,
    approved,
    rejected,
    paid,
    byCollege,
    byDomain,
  };
}
