"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import { APPROVED_PRICING, BRAND } from "@/lib/constants/brand";
import { INTERNSHIP_TRACKS } from "@/lib/constants/programs";
import { ACADEMIC_YEARS } from "@/lib/registration/validation";

interface RegisterSuccessState {
  syncStatus: "synced" | "queued";
  message: string;
  data: {
    registrationId?: string;
    studentName: string;
    rollNumber: string;
    collegeName: string;
    internshipDomain: string;
    registrationStatus: string;
  };
}

export function RegistrationForm() {
  const [studentName, setStudentName] = useState("");
  const [rollNumber, setRollNumber] = useState("");
  const [collegeName, setCollegeName] = useState("");
  const [department, setDepartment] = useState("");
  const [academicYear, setAcademicYear] = useState("");
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [internshipDomain, setInternshipDomain] = useState("");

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
        data?: RegisterSuccessState["data"];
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
        setSuccess({
          syncStatus: json.syncStatus === "queued" ? "queued" : "synced",
          message:
            json.message ||
            "Your internship registration has been recorded successfully.",
          data: json.data,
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
    const primaryContact = BRAND.contacts[0];
    const isQueued = success.syncStatus === "queued";
    const waText = encodeURIComponent(
      `Hi S.N.R.S. GenXEraAI, I submitted my internship registration.\n` +
        (success.data.registrationId
          ? `Registration ID: ${success.data.registrationId}\n`
          : "") +
        `Name: ${success.data.studentName}\n` +
        `Roll Number: ${success.data.rollNumber}\n` +
        `College: ${success.data.collegeName}\n` +
        `Domain: ${success.data.internshipDomain}`
    );

    return (
      <div
        role="status"
        aria-live="polite"
        className="rounded-2xl border border-[var(--border-default)] bg-surface-1 p-6 sm:p-8"
      >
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
          <div>
            <p className="font-mono text-xs font-medium text-accent-cyan">
              {isQueued
                ? "Sync Status: Safely Queued for Retry"
                : "Sync Status: Synchronized with Google Sheets"}
            </p>
            <h2 className="mt-1 font-display text-2xl font-semibold tracking-[-0.02em] text-ink-primary">
              {isQueued ? "Registration Retained Safely" : "Registration Confirmed"}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
              {success.message}
            </p>
          </div>
        </div>

        <dl className="mt-6 grid grid-cols-1 gap-4 rounded-xl bg-surface-2 p-5 text-sm sm:grid-cols-2">
          {success.data.registrationId && (
            <div className="sm:col-span-2">
              <dt className="text-xs text-ink-muted">Registration ID</dt>
              <dd className="mt-0.5 font-mono text-lg font-semibold tabular-nums text-accent-cyan">
                {success.data.registrationId}
              </dd>
            </div>
          )}
          <div>
            <dt className="text-xs text-ink-muted">Student Name</dt>
            <dd className="mt-0.5 font-medium text-ink-primary">
              {success.data.studentName}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-ink-muted">Roll Number</dt>
            <dd className="mt-0.5 font-mono text-ink-primary">
              {success.data.rollNumber}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-ink-muted">College</dt>
            <dd className="mt-0.5 text-ink-primary">{success.data.collegeName}</dd>
          </div>
          <div>
            <dt className="text-xs text-ink-muted">Internship Domain</dt>
            <dd className="mt-0.5 text-ink-primary">
              {success.data.internshipDomain}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-ink-muted">Registration Status</dt>
            <dd className="mt-0.5">
              <span className="inline-flex rounded-full bg-[var(--status-warning-bg)] px-2.5 py-0.5 text-xs font-medium text-[var(--status-warning)]">
                {success.data.registrationStatus}
              </span>
            </dd>
          </div>
          <div>
            <dt className="text-xs text-ink-muted">Approved Internship Fee</dt>
            <dd className="mt-0.5 tabular-nums text-ink-primary">
              {APPROVED_PRICING.internship.offerFormatted}{" "}
              <span className="text-xs text-ink-muted line-through">
                {APPROVED_PRICING.internship.originalFormatted}
              </span>
            </dd>
          </div>
        </dl>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <a
            href={`https://wa.me/91${primaryContact.phone}?text=${waText}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-accent-blue px-5 text-sm font-medium text-white transition-colors hover:bg-accent-blue-hover"
          >
            Confirm with Admissions on WhatsApp
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </a>
          <Link
            href="/verify"
            className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-[var(--border-default)] px-5 text-sm font-medium text-ink-primary transition-colors hover:border-[var(--border-strong)] hover:bg-surface-2"
          >
            Open College Verification
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="rounded-2xl border border-[var(--border-default)] bg-surface-1 p-6 sm:p-8"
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
        <label
          htmlFor="reg-domain"
          className="mb-1.5 block text-sm font-medium text-ink-primary"
        >
          Internship Domain <span className="text-[var(--status-error)]">*</span>
        </label>
        <select
          id="reg-domain"
          value={internshipDomain}
          onChange={(e) => setInternshipDomain(e.target.value)}
          required
          className="h-12 w-full rounded-lg border border-[var(--border-default)] bg-input-surface px-3.5 text-base text-ink-primary focus:border-accent-cyan focus:outline-none"
        >
          <option value="">Select an internship domain</option>
          {INTERNSHIP_TRACKS.map((track) => (
            <option key={track.slug} value={track.title}>
              {track.title} — {track.offerFee} (Original {track.originalFee})
            </option>
          ))}
        </select>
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

      <div className="mt-6 flex flex-col gap-4 border-t border-[var(--border-subtle)] pt-6 sm:flex-row sm:items-center sm:justify-between">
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
          className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-lg bg-accent-blue px-6 text-base font-medium text-white transition-all hover:bg-accent-blue-hover disabled:cursor-not-allowed disabled:opacity-60"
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
  );
}
