"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import { APPROVED_PRICING } from "@/lib/constants/brand";
import { COURSE_PROGRAMS, INTERNSHIP_TRACKS } from "@/lib/constants/programs";
import { ACADEMIC_YEARS } from "@/lib/registration/validation";
import { evaluateEnrollPaymentEligibility } from "@/lib/registration/payment-eligibility";
import { PaymentStep } from "@/components/payment/PaymentStep";
import JellyRadio from "@/components/ui/JellyRadio";

const PROGRAM_OPTIONS = [
  ...INTERNSHIP_TRACKS.map((track) => ({
    value: track.title,
    label: track.title.replace(" Internship", ""),
    kind: "internship" as const,
    offerFee: track.offerFee,
    originalFee: track.originalFee,
    discountLabel: track.discountLabel,
  })),
  ...COURSE_PROGRAMS.map((course) => ({
    value: `${course.title} Course`,
    label: `${course.title} Course`,
    kind: "course" as const,
    offerFee: course.offerFee,
    originalFee: course.originalFee,
    discountLabel: course.discountLabel,
  })),
];

const INTERNSHIP_DOMAIN_ITEMS = PROGRAM_OPTIONS.map(({ value, label }) => ({
  value,
  label,
}));

interface RegisterSuccessState {
  syncStatus: "synced" | "queued";
  message: string;
  eligibility: ReturnType<typeof evaluateEnrollPaymentEligibility>;
  data: {
    registrationId?: string;
    studentName: string;
    rollNumber: string;
    collegeName: string;
    internshipDomain: string;
    registrationStatus: string;
    paymentStatus?: string;
  };
}

export function RegistrationForm() {
  const searchParams = useSearchParams();
  const domainParam = searchParams.get("domain")?.trim() ?? "";
  const matchedDomain =
    PROGRAM_OPTIONS.find((opt) => opt.value === domainParam)?.value ?? "";

  const [studentName, setStudentName] = useState("");
  const [rollNumber, setRollNumber] = useState("");
  const [collegeName, setCollegeName] = useState("");
  const [department, setDepartment] = useState("");
  const [academicYear, setAcademicYear] = useState("");
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [internshipDomain, setInternshipDomain] = useState(matchedDomain);

  useEffect(() => {
    if (matchedDomain) {
      setInternshipDomain(matchedDomain);
    }
  }, [matchedDomain]);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [duplicateInfo, setDuplicateInfo] = useState<{
    id?: string;
    status?: string;
  } | null>(null);
  const [success, setSuccess] = useState<RegisterSuccessState | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setDuplicateInfo(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentName,
          rollNumber,
          collegeName,
          department,
          academicYear,
          email,
          mobile,
          internshipDomain,
        }),
      });

      const json = (await res.json()) as {
        ok?: boolean;
        syncStatus?: "synced" | "queued";
        message?: string;
        error?: string;
        code?: string;
        existingRegistrationId?: string;
        existingStatus?: string;
        data?: {
          registrationId?: string;
          studentName: string;
          rollNumber: string;
          collegeName: string;
          internshipDomain: string;
          registrationStatus: string;
          paymentStatus?: string;
        };
      };

      if (!res.ok || !json.ok) {
        if (res.status === 409 || json.code === "DUPLICATE_REGISTRATION") {
          setDuplicateInfo({
            id: json.existingRegistrationId,
            status: json.existingStatus,
          });
        }
        setError(json.error || "Unable to submit registration right now.");
        return;
      }

      if (json.data) {
        const isQueuedResponse =
          res.status === 202 || json.syncStatus === "queued";
        const resolvedSyncStatus = isQueuedResponse ? "queued" : "synced";
        const eligibility = evaluateEnrollPaymentEligibility({
          httpStatus: res.status,
          syncStatus: resolvedSyncStatus,
          registrationId: json.data.registrationId,
          registrationStatus: json.data.registrationStatus,
          paymentStatus: json.data.paymentStatus,
        });
        setSuccess({
          syncStatus: resolvedSyncStatus,
          message:
            json.message ||
            (isQueuedResponse
              ? "Your registration was queued locally for automatic retry and is not yet synchronized with Google Sheets."
              : "Your internship registration has been saved and synchronized."),
          eligibility,
          data: {
            ...json.data,
            registrationId: isQueuedResponse
              ? undefined
              : json.data.registrationId,
          },
        });
      }
    } catch {
      setError(
        "Network error while submitting registration. Please check your connection and try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (success) {
    const isQueued = success.syncStatus === "queued";
    const selectedProgramOption = PROGRAM_OPTIONS.find(
      (opt) => opt.value === success.data.internshipDomain
    );
    const programKind = selectedProgramOption?.kind ?? "internship";

    if (success.eligibility.eligible) {
      return (
        <div className="mx-auto w-full max-w-2xl rounded-2xl border border-[var(--border-default)] bg-surface-1 p-5 sm:p-8">
          <PaymentStep
            selectedProgram={success.data.internshipDomain}
            programKind={programKind}
            registrationId={success.data.registrationId}
            registrationStatus={success.data.registrationStatus}
            paymentStatus={success.data.paymentStatus}
            syncStatus={success.syncStatus}
            onEditDetails={() => setSuccess(null)}
          />
        </div>
      );
    }

    return (
      <div className="mx-auto w-full max-w-3xl rounded-2xl border border-[var(--border-default)] bg-surface-1 p-5 sm:p-8">
        <div role="status" aria-live="polite" className="space-y-4">
          <div className="flex items-start gap-3">
            {isQueued ? (
              <Clock
                className="mt-0.5 h-6 w-6 shrink-0 text-[var(--status-warning)]"
                aria-hidden="true"
              />
            ) : (
              <CheckCircle2
                className="mt-0.5 h-6 w-6 shrink-0 text-[var(--status-success)]"
                aria-hidden="true"
              />
            )}
            <div className="min-w-0">
              <p className="font-mono text-xs font-medium text-accent-cyan">
                {isQueued
                  ? "Sync Status: Queued Locally — Not Yet Synchronized (HTTP 202)"
                  : success.data.registrationId
                  ? `Registration ID: ${success.data.registrationId}`
                  : "Registration Recorded"}
              </p>
              <h2 className="mt-1 font-display text-2xl font-semibold tracking-[-0.02em] text-ink-primary">
                {isQueued
                  ? "Registration Queued Pending Sync"
                  : success.eligibility.statusLabel || "Registration Status Update"}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                {success.eligibility.message || success.message}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              href="/verify"
              className="specular-btn-ghost inline-flex min-h-[42px] items-center justify-center rounded-lg border border-[var(--border-default)] px-4 text-sm font-medium text-ink-primary"
            >
              Verify Student
            </Link>
            <button
              type="button"
              onClick={() => setSuccess(null)}
              className="specular-btn-ghost inline-flex min-h-[42px] items-center justify-center rounded-lg border border-[var(--border-subtle)] px-4 text-sm font-medium text-ink-secondary hover:text-ink-primary"
            >
              Back to Registration Form
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-3xl">
      <form
        onSubmit={handleSubmit}
        noValidate
        className="w-full rounded-2xl border border-[var(--border-default)] bg-surface-1 p-5 sm:p-8"
      >
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="reg-student-name"
            className="mb-1.5 block text-sm font-medium text-ink-primary"
          >
            Student Name <span className="text-[var(--status-error)]">*</span>
          </label>
          <input
            id="reg-student-name"
            type="text"
            autoComplete="name"
            value={studentName}
            onChange={(e) => setStudentName(e.target.value)}
            placeholder="Full name as on college records"
            required
            className="h-12 w-full rounded-lg border border-[var(--border-default)] bg-input-surface px-3.5 text-base text-ink-primary placeholder:text-ink-muted focus:border-accent-cyan focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="reg-roll"
            className="mb-1.5 block text-sm font-medium text-ink-primary"
          >
            Roll Number <span className="text-[var(--status-error)]">*</span>
          </label>
          <input
            id="reg-roll"
            type="text"
            value={rollNumber}
            onChange={(e) => setRollNumber(e.target.value.toUpperCase())}
            placeholder="e.g. 22B81A0501"
            required
            className="h-12 w-full rounded-lg border border-[var(--border-default)] bg-input-surface px-3.5 font-mono text-base uppercase text-ink-primary placeholder:font-sans placeholder:normal-case placeholder:text-ink-muted focus:border-accent-cyan focus:outline-none"
          />
        </div>
      </div>

      <div className="mt-5">
        <label
          htmlFor="reg-college"
          className="mb-1.5 block text-sm font-medium text-ink-primary"
        >
          College Name <span className="text-[var(--status-error)]">*</span>
        </label>
        <input
          id="reg-college"
          type="text"
          autoComplete="organization"
          value={collegeName}
          onChange={(e) => setCollegeName(e.target.value)}
          placeholder="Enter full college / institution name"
          required
          className="h-12 w-full rounded-lg border border-[var(--border-default)] bg-input-surface px-3.5 text-base text-ink-primary placeholder:text-ink-muted focus:border-accent-cyan focus:outline-none"
        />
      </div>

      <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="reg-dept"
            className="mb-1.5 block text-sm font-medium text-ink-primary"
          >
            Department <span className="text-[var(--status-error)]">*</span>
          </label>
          <input
            id="reg-dept"
            type="text"
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            placeholder="e.g. CSE, AI & ML, ECE, IT"
            required
            className="h-12 w-full rounded-lg border border-[var(--border-default)] bg-input-surface px-3.5 text-base text-ink-primary placeholder:text-ink-muted focus:border-accent-cyan focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="reg-year"
            className="mb-1.5 block text-sm font-medium text-ink-primary"
          >
            Academic Year <span className="text-[var(--status-error)]">*</span>
          </label>
          <select
            id="reg-year"
            value={academicYear}
            onChange={(e) => setAcademicYear(e.target.value)}
            required
            className="h-12 w-full rounded-lg border border-[var(--border-default)] bg-input-surface px-3.5 text-base text-ink-primary focus:border-accent-cyan focus:outline-none"
          >
            <option value="">Select academic year</option>
            {ACADEMIC_YEARS.map((yr) => (
              <option key={yr} value={yr}>
                {yr}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="reg-email"
            className="mb-1.5 block text-sm font-medium text-ink-primary"
          >
            Email Address <span className="text-[var(--status-error)]">*</span>
          </label>
          <input
            id="reg-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="student@example.com"
            required
            className="h-12 w-full rounded-lg border border-[var(--border-default)] bg-input-surface px-3.5 text-base text-ink-primary placeholder:text-ink-muted focus:border-accent-cyan focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="reg-mobile"
            className="mb-1.5 block text-sm font-medium text-ink-primary"
          >
            Mobile Number <span className="text-[var(--status-error)]">*</span>
          </label>
          <input
            id="reg-mobile"
            type="tel"
            autoComplete="tel"
            value={mobile}
            onChange={(e) => setMobile(e.target.value)}
            placeholder="10-digit mobile number"
            required
            className="h-12 w-full rounded-lg border border-[var(--border-default)] bg-input-surface px-3.5 text-base tabular-nums text-ink-primary placeholder:text-ink-muted focus:border-accent-cyan focus:outline-none"
          />
        </div>
      </div>

      <div className="mt-5">
        <span
          id="reg-domain-label"
          className="mb-2 block text-sm font-medium text-ink-primary"
        >
          Internship Domain <span className="text-[var(--status-error)]">*</span>
        </span>
        <JellyRadio
          items={INTERNSHIP_DOMAIN_ITEMS}
          value={internshipDomain}
          onChange={(nextValue) => setInternshipDomain(nextValue)}
          layout="grid"
          required
          ariaLabelledBy="reg-domain-label"
          chipColor="var(--bg-input)"
          activeColor="var(--accent-blue)"
          textColor="var(--text-primary)"
          activeTextColor="#ffffff"
          size="md"
          gap={8}
          radius={10}
          swell={0.05}
          barge={0}
          shrink={0.015}
          jelly={0.75}
          bounce={0.22}
          stagger={18}
        />
        {(() => {
          const selectedTrack = PROGRAM_OPTIONS.find(
            (t) => t.value === internshipDomain
          );
          return (
            <p
              aria-live="polite"
              className="mt-2.5 flex flex-wrap items-baseline gap-x-2 gap-y-0.5 text-xs text-ink-secondary"
            >
              {selectedTrack ? (
                <>
                  <span className="font-medium text-ink-primary">
                    Selected: {selectedTrack.value}
                  </span>
                  <span className="tabular-nums text-accent-cyan">
                    {selectedTrack.offerFee}
                  </span>
                  <span className="tabular-nums text-ink-muted line-through">
                    {selectedTrack.originalFee}
                  </span>
                  <span className="text-ink-muted">
                    ({selectedTrack.discountLabel})
                  </span>
                </>
              ) : (
                <span>
                  Select one internship or course track above (
                  {APPROVED_PRICING.internship.offerFormatted} offer · Original{" "}
                  {APPROVED_PRICING.internship.originalFormatted}).
                </span>
              )}
            </p>
          );
        })()}
      </div>

      {error && (
        <div
          role="alert"
          className="mt-6 flex items-start gap-2.5 rounded-lg bg-[var(--status-error-bg)] px-4 py-3 text-sm text-[var(--status-error)]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <div>
            <p>{error}</p>
            {duplicateInfo?.id && (
              <p className="mt-1 text-xs text-ink-secondary">
                Existing ID:{" "}
                <span className="font-mono text-ink-primary">
                  {duplicateInfo.id}
                </span>
                {duplicateInfo.status ? ` · Status: ${duplicateInfo.status}` : ""}{" "}
                —{" "}
                <Link href="/verify" className="text-accent-cyan underline">
                  Verify status
                </Link>
              </p>
            )}
          </div>
        </div>
      )}

      <div className="mt-6 flex flex-col gap-4 border-t border-[var(--border-subtle)] pt-6 md:flex-row md:items-center md:justify-between">
        <p className="flex items-start gap-2 text-xs leading-relaxed text-ink-muted">
          <ShieldCheck
            className="mt-0.5 h-4 w-4 shrink-0 text-accent-cyan"
            aria-hidden="true"
          />
          <span>
            Private registration data is stored securely in the company
            database. Public college verification never shows email, mobile, or
            payment details.
          </span>
        </p>

        <button
          type="submit"
          disabled={submitting}
          className="specular-btn inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-lg bg-accent-blue px-6 text-base font-medium text-white hover:bg-accent-blue-hover disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              Submitting...
            </>
          ) : (
            "Submit Registration"
          )}
        </button>
      </div>
    </form>
    </div>
  );
}
