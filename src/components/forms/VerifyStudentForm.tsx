"use client";

import React, { useState } from "react";
import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  Circle,
  Clock,
  Loader2,
  Search,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import type { InternshipMilestone } from "@/lib/registration/validation";

interface VerifiedRecord {
  registrationId: string;
  registrationStatus: string;
  timeline?: readonly InternshipMilestone[];
}

type VerifyState =
  | { status: "idle" }
  | { status: "checking" }
  | {
      status: "found";
      outcome: "approved" | "pending" | "rejected";
      message: string;
      record: VerifiedRecord;
    }
  | { status: "not_found"; message: string }
  | { status: "unavailable"; message: string };

const ROLL_INPUT_REGEX = /^[A-Z0-9][A-Z0-9/_-]{2,31}$/;

/**
 * Workflow B: Public Internship Verification Tab.
 *
 * Intentionally independent from Workflow A (Student Registration & PhonePe Payment).
 * Open publicly with no login gate for now; structured around the typed
 * `VerifiedRecord` / `InternshipMilestone` contract for future staff/admin extensions.
 *
 * Never displays payment details, email addresses, or phone numbers, and never
 * fabricates milestone timelines when backend timeline rows are absent.
 */
export function VerifyStudentForm() {
  const [collegeName, setCollegeName] = useState("");
  const [rollNumber, setRollNumber] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);
  const [state, setState] = useState<VerifyState>({ status: "idle" });

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setValidationError(null);

    const trimmedCollege = collegeName.trim().replace(/\s+/g, " ");
    const normalizedRoll = rollNumber.trim().replace(/\s+/g, "").toUpperCase();

    if (trimmedCollege.length < 2) {
      setState({ status: "idle" });
      setValidationError("Please enter the college name.");
      return;
    }
    if (!ROLL_INPUT_REGEX.test(normalizedRoll)) {
      setState({ status: "idle" });
      setValidationError(
        "Please enter a valid student roll number (3–32 letters, numbers, or - / _)."
      );
      return;
    }

    setState({ status: "checking" });

    try {
      const res = await fetch("/api/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          collegeName: trimmedCollege,
          rollNumber: normalizedRoll,
        }),
      });

      const json = (await res.json()) as {
        ok?: boolean;
        found?: boolean;
        status?: "found" | "pending" | "rejected" | "not_found";
        message?: string;
        error?: string;
        record?: VerifiedRecord;
      };

      if (res.status === 400) {
        setState({ status: "idle" });
        setValidationError(
          json.error || "Please check the college name and roll number."
        );
        return;
      }

      if (!res.ok || !json.ok) {
        setState({
          status: "unavailable",
          message:
            json.error ||
            "Verification service is temporarily unavailable. Please try again shortly.",
        });
        return;
      }

      if (!json.found || !json.record) {
        setState({
          status: "not_found",
          message:
            json.message ||
            "No internship registration record found. Please verify the college name and roll number.",
        });
        return;
      }

      const isPending =
        json.status === "pending" ||
        json.record.registrationStatus === "Pending";
      const isRejected =
        json.status === "rejected" ||
        json.record.registrationStatus === "Rejected";

      setState({
        status: "found",
        outcome: isPending ? "pending" : isRejected ? "rejected" : "approved",
        message:
          json.message ||
          (isPending
            ? "Registration found. Approval is currently pending and is not yet confirmed."
            : isRejected
            ? "Registration record found with status Rejected."
            : "Registration record found."),
        record: json.record,
      });
    } catch {
      setState({
        status: "unavailable",
        message:
          "Unable to reach the verification service right now. Please check your connection and try again.",
      });
    }
  };

  const handleClear = () => {
    setCollegeName("");
    setRollNumber("");
    setValidationError(null);
    setState({ status: "idle" });
  };

  const isChecking = state.status === "checking";

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleSubmit}
        noValidate
        className="themed-card rounded-2xl p-6 sm:p-8"
      >
        <div className="space-y-5">
          <div>
            <label
              htmlFor="verify-college-name"
              className="mb-2 block text-sm font-medium text-ink-primary"
            >
              College Name
            </label>
            <input
              id="verify-college-name"
              name="collegeName"
              type="text"
              autoComplete="organization"
              value={collegeName}
              onChange={(e) => {
                setCollegeName(e.target.value);
                if (validationError) setValidationError(null);
              }}
              placeholder="Enter full college name"
              disabled={isChecking}
              required
              className="h-12 w-full rounded-lg border border-[var(--border-default)] bg-input-surface px-4 text-base text-ink-primary placeholder:text-ink-muted focus:border-[var(--border-focus)] focus:outline-none disabled:opacity-60"
            />
          </div>

          <div>
            <label
              htmlFor="student-roll-number"
              className="mb-2 block text-sm font-medium text-ink-primary"
            >
              Student Roll Number
            </label>
            <input
              id="student-roll-number"
              name="rollNumber"
              type="text"
              autoComplete="off"
              spellCheck={false}
              value={rollNumber}
              onChange={(e) => {
                setRollNumber(e.target.value);
                if (validationError) setValidationError(null);
              }}
              placeholder="Enter student roll number"
              disabled={isChecking}
              required
              className="h-12 w-full rounded-lg border border-[var(--border-default)] bg-input-surface px-4 font-mono text-base uppercase text-ink-primary placeholder:font-sans placeholder:normal-case placeholder:text-ink-muted focus:border-[var(--border-focus)] focus:outline-none disabled:opacity-60"
            />
            <p className="mt-2 text-xs text-ink-muted">
              Extra spaces and uppercase/lowercase differences are handled
              automatically.
            </p>
          </div>
        </div>

        {validationError && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2.5 rounded-lg bg-[var(--status-error-bg)] px-4 py-3 text-sm text-[var(--status-error)]"
          >
            <AlertTriangle
              className="mt-0.5 h-4 w-4 shrink-0"
              aria-hidden="true"
            />
            <span>{validationError}</span>
          </div>
        )}

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-center gap-2 text-xs text-ink-muted">
            <ShieldCheck
              className="h-4 w-4 shrink-0 text-accent-cyan"
              aria-hidden="true"
            />
            <span>
              {state.status === "found" || state.status === "not_found"
                ? "Checked securely against the registration registry."
                : state.status === "unavailable"
                ? "Registration registry connection is currently unavailable."
                : "Public non-PII internship verification."}
            </span>
          </p>

          <button
            type="submit"
            disabled={isChecking}
            className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-lg bg-accent-blue px-6 text-base font-medium text-white transition-all hover:bg-accent-blue-hover hover:shadow-[0_0_24px_var(--accent-blue-glow)] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isChecking ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Checking...
              </>
            ) : (
              <>
                <Search className="h-4 w-4" aria-hidden="true" />
                VERIFY STUDENT
              </>
            )}
          </button>
        </div>
      </form>

      {/* Verification Output */}
      <div
        role="status"
        aria-live="polite"
        className="rounded-2xl border border-[var(--border-default)] bg-surface-1 p-6 sm:p-7"
      >
        {state.status === "idle" && (
          <div className="flex items-start gap-3.5">
            <ShieldCheck
              className="mt-0.5 h-6 w-6 shrink-0 text-ink-muted"
              aria-hidden="true"
            />
            <div>
              <h2 className="font-display text-lg font-semibold text-ink-primary">
                Ready to Verify
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-ink-secondary">
                Enter the student&apos;s college name and roll number above to
                check their internship registration status and timeline when
                available.
              </p>
            </div>
          </div>
        )}

        {state.status === "checking" && (
          <div className="flex items-start gap-3.5">
            <Loader2
              className="mt-0.5 h-6 w-6 shrink-0 animate-spin text-accent-cyan"
              aria-hidden="true"
            />
            <div>
              <h2 className="font-display text-lg font-semibold text-ink-primary">
                Checking Registration
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-ink-secondary">
                Checking the GENXERAAI internship registration registry. Please
                wait a moment...
              </p>
            </div>
          </div>
        )}

        {state.status === "not_found" && (
          <div className="space-y-4">
            <div className="flex items-start gap-3.5">
              <XCircle
                className="mt-0.5 h-6 w-6 shrink-0 text-[var(--status-error)]"
                aria-hidden="true"
              />
              <div>
                <h2 className="font-display text-xl font-semibold text-[var(--status-error)]">
                  Registration Not Found
                </h2>
                <p className="mt-1 text-sm leading-relaxed text-ink-secondary">
                  {state.message}
                </p>
              </div>
            </div>
            <div className="border-t border-[var(--border-subtle)] pt-4">
              <button
                type="button"
                onClick={handleClear}
                className="inline-flex h-9 items-center rounded-lg border border-[var(--border-default)] px-3.5 text-xs font-medium text-ink-secondary transition-colors hover:border-[var(--border-strong)] hover:text-ink-primary"
              >
                Check Another Student
              </button>
            </div>
          </div>
        )}

        {state.status === "unavailable" && (
          <div className="flex items-start gap-3.5">
            <AlertTriangle
              className="mt-0.5 h-6 w-6 shrink-0 text-[var(--status-warning)]"
              aria-hidden="true"
            />
            <div>
              <h2 className="font-display text-xl font-semibold text-[var(--status-warning)]">
                Verification Service Temporarily Unavailable
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-ink-secondary">
                {state.message}
              </p>
              <p className="mt-2 text-xs text-ink-muted">
                This is a technical error — no student has been marked as
                unregistered.
              </p>
            </div>
          </div>
        )}

        {state.status === "found" && (
          <div className="space-y-6">
            <div className="flex items-start gap-3.5">
              {state.outcome === "pending" ? (
                <Clock
                  className="mt-0.5 h-6 w-6 shrink-0 text-[var(--status-warning)]"
                  aria-hidden="true"
                />
              ) : state.outcome === "rejected" ? (
                <XCircle
                  className="mt-0.5 h-6 w-6 shrink-0 text-[var(--status-error)]"
                  aria-hidden="true"
                />
              ) : (
                <CheckCircle2
                  className="mt-0.5 h-6 w-6 shrink-0 text-[var(--status-success)]"
                  aria-hidden="true"
                />
              )}
              <div>
                <h2
                  className={`font-display text-xl font-semibold ${
                    state.outcome === "pending"
                      ? "text-[var(--status-warning)]"
                      : state.outcome === "rejected"
                      ? "text-[var(--status-error)]"
                      : "text-[var(--status-success)]"
                  }`}
                >
                  {state.outcome === "pending"
                    ? "Registration Pending Approval"
                    : state.outcome === "rejected"
                    ? "Registration Rejected"
                    : "Registration Record Found"}
                </h2>
                <p className="mt-1 text-sm text-ink-secondary">
                  {state.message}
                </p>
              </div>
            </div>

            <dl className="grid grid-cols-1 gap-4 rounded-xl bg-surface-2 p-5 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-xs text-ink-muted">Registration ID</dt>
                <dd className="mt-0.5 font-mono font-semibold tabular-nums text-accent-cyan">
                  {state.record.registrationId}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-ink-muted">Registration Status</dt>
                <dd className="mt-0.5">
                  <span
                    className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                      state.outcome === "pending"
                        ? "bg-[var(--status-warning-bg)] text-[var(--status-warning)]"
                        : state.outcome === "rejected"
                        ? "bg-[var(--status-error-bg)] text-[var(--status-error)]"
                        : "bg-[var(--status-success-bg)] text-[var(--status-success)]"
                    }`}
                  >
                    {state.record.registrationStatus}
                  </span>
                </dd>
              </div>
            </dl>

            {/* Extensible Internship Timeline — renders ONLY real backend milestone data */}
            <div className="rounded-xl border border-[var(--border-subtle)] bg-surface-2 p-5">
              <div className="flex items-center gap-2">
                <CalendarClock
                  className="h-4 w-4 text-accent-cyan"
                  aria-hidden="true"
                />
                <h3 className="font-display text-sm font-semibold text-ink-primary">
                  Internship Timeline
                </h3>
              </div>

              {state.record.timeline && state.record.timeline.length > 0 ? (
                <ol className="mt-4 space-y-3">
                  {state.record.timeline.map((milestone) => {
                    const isDone = milestone.status === "completed";
                    const isCurrent = milestone.status === "current";
                    return (
                      <li
                        key={milestone.id}
                        className="flex items-start gap-3 text-sm"
                      >
                        {isDone ? (
                          <CheckCircle2
                            className="mt-0.5 h-4 w-4 shrink-0 text-[var(--status-success)]"
                            aria-hidden="true"
                          />
                        ) : isCurrent ? (
                          <Clock
                            className="mt-0.5 h-4 w-4 shrink-0 text-[var(--status-info)]"
                            aria-hidden="true"
                          />
                        ) : (
                          <Circle
                            className="mt-0.5 h-4 w-4 shrink-0 text-ink-muted"
                            aria-hidden="true"
                          />
                        )}
                        <div className="flex-1">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="font-medium text-ink-primary">
                              {milestone.title}
                            </p>
                            <span
                              className={`rounded-full px-2 py-0.5 text-[11px] font-medium capitalize ${
                                isDone
                                  ? "bg-[var(--status-success-bg)] text-[var(--status-success)]"
                                  : isCurrent
                                  ? "bg-[var(--status-info-bg)] text-[var(--status-info)]"
                                  : "bg-[var(--bg-hover)] text-ink-muted"
                              }`}
                            >
                              {milestone.status}
                            </span>
                          </div>
                          {milestone.date && (
                            <p className="mt-0.5 text-xs text-ink-muted">
                              {milestone.date}
                            </p>
                          )}
                          {milestone.notes && (
                            <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
                              {milestone.notes}
                            </p>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ol>
              ) : (
                <p className="mt-3 text-sm leading-relaxed text-ink-muted">
                  No internship milestones have been published for this
                  registration yet. Timeline updates will appear here once
                  recorded by the GENXERAAI team.
                </p>
              )}
            </div>

            <div className="border-t border-[var(--border-subtle)] pt-4">
              <button
                type="button"
                onClick={handleClear}
                className="inline-flex h-9 items-center rounded-lg border border-[var(--border-default)] px-3.5 text-xs font-medium text-ink-secondary transition-colors hover:border-[var(--border-strong)] hover:text-ink-primary"
              >
                Verify Another Student
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
