"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  Eye,
  Info,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import { APPROVED_PRICING } from "@/lib/constants/brand";
import { INTERNSHIP_TRACKS } from "@/lib/constants/programs";
import { ACADEMIC_YEARS } from "@/lib/registration/validation";
import { DemoPaymentPanel } from "@/components/payments/DemoPaymentPanel";
import JellyRadio from "@/components/ui/JellyRadio";
import {
  createDemoPreviewContext,
  type PaymentRegistrationContext,
} from "@/lib/payments/demo-payment";

const INTERNSHIP_DOMAIN_ITEMS = INTERNSHIP_TRACKS.map((track) => ({
  value: track.title,
  label: track.title.replace(" Internship", ""),
}));

interface RegisterSuccessState {
  syncStatus: "synced" | "queued" | "demo-preview";
  message: string;
  data: PaymentRegistrationContext;
}

export function RegistrationForm() {
  const searchParams = useSearchParams();
  const domainParam = searchParams.get("domain")?.trim() ?? "";
  const matchedDomain =
    INTERNSHIP_TRACKS.find((track) => track.title === domainParam)?.title ?? "";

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
  const [errorCode, setErrorCode] = useState<string | null>(null);
  const [duplicateInfo, setDuplicateInfo] = useState<{
    id?: string;
    status?: string;
  } | null>(null);
  const [success, setSuccess] = useState<RegisterSuccessState | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setErrorCode(null);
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
        setErrorCode(json.code || null);
        setError(json.error || "Unable to submit registration right now.");
        return;
      }

      if (json.data) {
        const isQueuedResponse =
          res.status === 202 || json.syncStatus === "queued";
        const resolvedSyncStatus = isQueuedResponse ? "queued" : "synced";
        setSuccess({
          syncStatus: resolvedSyncStatus,
          message:
            json.message ||
            (isQueuedResponse
              ? "Your registration was queued locally for automatic retry and is not yet synchronized with Google Sheets."
              : "Your internship registration has been saved and synchronized."),
          data: {
            ...json.data,
            syncStatus: resolvedSyncStatus,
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

  const handleOpenDemoPreview = () => {
    setError(null);
    setErrorCode(null);
    setDuplicateInfo(null);
    const previewContext = createDemoPreviewContext({
      studentName,
      rollNumber,
      collegeName,
      internshipDomain,
    });
    setSuccess({
      syncStatus: "demo-preview",
      message:
        "Isolated demo preview mode. No student record was sent to Google Sheets or saved in any backend database.",
      data: previewContext,
    });
  };

  if (success) {
    const isQueued = success.syncStatus === "queued";
    const isDemoPreview = success.syncStatus === "demo-preview";

    return (
      <div className="mx-auto w-full max-w-3xl rounded-2xl border border-[var(--border-default)] bg-surface-1 p-5 sm:p-8 min-[1100px]:max-w-5xl min-[1400px]:max-w-6xl">
        <div
          role="status"
          aria-live="polite"
          className="border-b border-[var(--border-subtle)] pb-6"
        >
          <div className="flex items-start gap-3">
            {isDemoPreview ? (
              <Info
                className="mt-0.5 h-6 w-6 shrink-0 text-[var(--status-info)]"
                aria-hidden="true"
              />
            ) : isQueued ? (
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
                {isDemoPreview
                  ? "Mode: Isolated Client Preview (Zero Sheet Writes)"
                  : isQueued
                  ? "Sync Status: Queued Locally — Not Yet Synchronized (HTTP 202)"
                  : "Sync Status: Synchronized with Google Sheets (HTTP 201)"}
              </p>
              <h2 className="mt-1 font-display text-2xl font-semibold tracking-[-0.02em] text-ink-primary">
                {isDemoPreview
                  ? "Demo Payment Experience Preview"
                  : isQueued
                  ? "Registration Queued Pending Sync"
                  : "Registration Confirmed"}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                {success.message}
              </p>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            {isDemoPreview ? (
              <button
                type="button"
                onClick={() => setSuccess(null)}
                className="specular-btn-ghost inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[var(--border-default)] px-4 text-sm font-medium text-ink-primary"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Back to Registration Form
              </button>
            ) : (
              <>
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
                  Submit Another Registration
                </button>
              </>
            )}
          </div>
        </div>

        <DemoPaymentPanel embedded context={success.data} />
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-3xl space-y-5">
      {/* Independently accessible Demo QR Payment Preview bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-[rgba(56,189,248,0.28)] bg-[var(--accent-cyan-bg)] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <p className="font-mono text-[11px] font-semibold tracking-[0.08em] text-accent-cyan uppercase">
            DEMO — NO REAL PAYMENT
          </p>
          <p className="mt-0.5 text-sm text-ink-secondary">
            Explore the branded Demo QR payment experience without submitting a
            registration or connecting Google Sheets.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenDemoPreview}
          disabled={submitting}
          className="specular-btn-ghost inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-lg border border-[var(--border-strong)] px-4 text-sm font-medium text-ink-primary disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Eye className="h-4 w-4 text-accent-cyan" aria-hidden="true" />
          Preview Demo Payment
        </button>
      </div>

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
          const selectedTrack = INTERNSHIP_TRACKS.find(
            (t) => t.title === internshipDomain
          );
          return (
            <p
              aria-live="polite"
              className="mt-2.5 flex flex-wrap items-baseline gap-x-2 gap-y-0.5 text-xs text-ink-secondary"
            >
              {selectedTrack ? (
                <>
                  <span className="font-medium text-ink-primary">
                    Selected: {selectedTrack.title}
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
                  Select one internship track above (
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
            {errorCode === "SHEETS_NOT_CONFIGURED" && (
              <p className="mt-2 text-xs text-ink-secondary">
                Want to preview the payment UI without backend storage?{" "}
                <button
                  type="button"
                  onClick={handleOpenDemoPreview}
                  className="font-medium text-accent-cyan underline hover:text-ink-primary"
                >
                  Open Preview Demo Payment
                </button>
              </p>
            )}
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
