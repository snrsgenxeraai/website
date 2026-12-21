"use client";

import React, { useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Loader2,
  Search,
  ShieldCheck,
  XCircle,
} from "lucide-react";

interface VerificationResult {
  found: boolean;
  status: "found" | "pending" | "not_found";
  message: string;
  record?: {
    registrationId: string;
    studentName: string;
    collegeName: string;
    department: string;
    internshipDomain: string;
    registrationStatus: string;
  };
}

export function VerificationPortal() {
  const [collegeName, setCollegeName] = useState("");
  const [rollNumber, setRollNumber] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<VerificationResult | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setResult(null);

    const trimmedCollege = collegeName.trim();
    const cleanedRoll = rollNumber.trim().replace(/\s+/g, "").toUpperCase();

    if (trimmedCollege.length < 2) {
      setError("Please enter the college name.");
      return;
    }
    if (cleanedRoll.length < 3) {
      setError("Please enter a valid student roll number.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          collegeName: trimmedCollege,
          rollNumber: cleanedRoll,
        }),
      });

      const json = (await res.json()) as {
        ok?: boolean;
        error?: string;
        found?: boolean;
        status?: "found" | "pending" | "not_found";
        message?: string;
        record?: VerificationResult["record"];
      };

      if (!res.ok || !json.ok) {
        setError(
          json.error || "Unable to verify registration right now. Please try again."
        );
        return;
      }

      setResult({
        found: Boolean(json.found),
        status: json.status || (json.found ? "found" : "not_found"),
        message:
          json.message ||
          (json.found
            ? "Registration Found"
            : "No registration record found. Please verify the college name and roll number."),
        record: json.record,
      });
    } catch {
      setError(
        "Network error while contacting the verification service. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleSubmit}
        noValidate
        className="rounded-2xl border border-[var(--border-default)] bg-surface-1 p-6 sm:p-8"
      >
        <div className="space-y-5">
          <div>
            <label
              htmlFor="verify-college"
              className="mb-1.5 block text-sm font-medium text-ink-primary"
            >
              College Name
            </label>
            <input
              id="verify-college"
              type="text"
              value={collegeName}
              onChange={(e) => setCollegeName(e.target.value)}
              placeholder="Enter full college name"
              autoComplete="organization"
              required
              className="h-12 w-full rounded-lg border border-[var(--border-default)] bg-input-surface px-3.5 text-base text-ink-primary placeholder:text-ink-muted focus:border-accent-cyan focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="verify-roll"
              className="mb-1.5 block text-sm font-medium text-ink-primary"
            >
              Student Roll Number
            </label>
            <input
              id="verify-roll"
              type="text"
              value={rollNumber}
              onChange={(e) => setRollNumber(e.target.value)}
              placeholder="e.g. 22B81A0501"
              required
              className="h-12 w-full rounded-lg border border-[var(--border-default)] bg-input-surface px-3.5 font-mono text-base uppercase text-ink-primary placeholder:font-sans placeholder:normal-case placeholder:text-ink-muted focus:border-accent-cyan focus:outline-none"
            />
            <p className="mt-1.5 text-xs text-ink-muted">
              Spaces and letter casing in roll numbers are automatically normalized.
            </p>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-5 flex items-start gap-2.5 rounded-lg bg-[var(--status-error-bg)] px-4 py-3 text-sm text-[var(--status-error)]"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-center gap-2 text-xs text-ink-muted">
            <ShieldCheck
              className="h-4 w-4 shrink-0 text-accent-cyan"
              aria-hidden="true"
            />
            <span>Displays verification fields only. No student PII is exposed.</span>
          </p>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-lg bg-accent-blue px-6 text-base font-medium text-white transition-all hover:bg-accent-blue-hover disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Verifying...
              </>
            ) : (
              <>
                <Search className="h-4 w-4" aria-hidden="true" />
                Verify Registration
              </>
            )}
          </button>
        </div>
      </form>

      {/* Verification Output */}
      {result && (
        <div
          role="status"
          aria-live="polite"
          className="rounded-2xl border border-[var(--border-default)] bg-surface-1 p-6 sm:p-8"
        >
          {!result.found && (
            <div className="flex items-start gap-3">
              <XCircle
                className="mt-0.5 h-6 w-6 shrink-0 text-[var(--status-error)]"
                aria-hidden="true"
              />
              <div>
                <h2 className="font-display text-xl font-semibold text-ink-primary">
                  Not Found
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-secondary">
                  {result.message}
                </p>
              </div>
            </div>
          )}

          {result.found && result.record && (
            <>
              <div className="flex items-start gap-3">
                {result.status === "pending" ? (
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
                  <h2 className="font-display text-xl font-semibold text-ink-primary">
                    {result.status === "pending"
                      ? "Approval Pending"
                      : "Registration Found"}
                  </h2>
                  <p className="mt-1 text-sm text-ink-secondary">
                    {result.message}
                  </p>
                </div>
              </div>

              <dl className="mt-6 grid grid-cols-1 gap-4 rounded-xl bg-surface-2 p-5 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-xs text-ink-muted">Student Name</dt>
                  <dd className="mt-0.5 font-medium text-ink-primary">
                    {result.record.studentName}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-ink-muted">College Name</dt>
                  <dd className="mt-0.5 text-ink-primary">
                    {result.record.collegeName}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-ink-muted">Department</dt>
                  <dd className="mt-0.5 text-ink-primary">
                    {result.record.department}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-ink-muted">Internship Domain</dt>
                  <dd className="mt-0.5 text-ink-primary">
                    {result.record.internshipDomain}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-ink-muted">Registration ID</dt>
                  <dd className="mt-0.5 font-mono font-semibold tabular-nums text-accent-cyan">
                    {result.record.registrationId}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-ink-muted">Registration Status</dt>
                  <dd className="mt-0.5">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        result.status === "pending"
                          ? "bg-[var(--status-warning-bg)] text-[var(--status-warning)]"
                          : result.record.registrationStatus === "Rejected"
                          ? "bg-[var(--status-error-bg)] text-[var(--status-error)]"
                          : "bg-[var(--status-success-bg)] text-[var(--status-success)]"
                      }`}
                    >
                      {result.record.registrationStatus}
                    </span>
                  </dd>
                </div>
              </dl>
            </>
          )}
        </div>
      )}
    </div>
  );
}
