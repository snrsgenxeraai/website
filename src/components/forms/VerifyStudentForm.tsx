"use client";

import React, { useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Loader2,
  RefreshCw,
  Search,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import CallChip, { type CallChipStatus } from "@/components/ui/CallChip";

type VerifyState =
  | { status: "idle" }
  | { status: "checking" }
  | { status: "verified"; checkedAt?: string }
  | { status: "not_verified"; checkedAt?: string }
  | { status: "unavailable"; message: string };

const ROLL_INPUT_REGEX = /^[A-Z0-9][A-Z0-9/_-]{2,31}$/;

export function VerifyStudentForm() {
  const [rollNumber, setRollNumber] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);
  const [state, setState] = useState<VerifyState>({ status: "idle" });
  const [lastNormalizedRoll, setLastNormalizedRoll] = useState<string | null>(
    null
  );

  const runVerification = async (normalized: string, refresh: boolean) => {
    setValidationError(null);
    setState({ status: "checking" });
    setLastNormalizedRoll(normalized);

    try {
      const res = await fetch("/api/verify-student", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rollNumber: normalized, refresh }),
      });

      const json = (await res.json()) as {
        ok?: boolean;
        verified?: boolean;
        code?: string;
        error?: string;
        checkedAt?: string;
      };

      if (res.status === 400) {
        setState({ status: "idle" });
        setValidationError(
          json.error || "Please enter a valid college roll number."
        );
        return;
      }

      if (res.status === 429) {
        setState({
          status: "unavailable",
          message:
            json.error ||
            "Too many verification requests. Please wait a few minutes and try again.",
        });
        return;
      }

      // Never treat a technical or configuration error as "Student Not Verified".
      if (!res.ok || !json.ok) {
        setState({
          status: "unavailable",
          message:
            json.error ||
            "Verification service is temporarily unavailable. Please try again shortly.",
        });
        return;
      }

      if (json.verified) {
        setState({ status: "verified", checkedAt: json.checkedAt });
      } else {
        setState({ status: "not_verified", checkedAt: json.checkedAt });
      }
    } catch {
      setState({
        status: "unavailable",
        message:
          "Unable to reach the verification service right now. Please check your connection and try again.",
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setValidationError(null);

    const trimmed = rollNumber.trim();
    if (!trimmed) {
      setState({ status: "idle" });
      setValidationError("Please enter your college roll number.");
      return;
    }

    const normalized = trimmed.replace(/\s+/g, "").toUpperCase();
    if (!ROLL_INPUT_REGEX.test(normalized)) {
      setState({ status: "idle" });
      setValidationError(
        "Please enter a valid college roll number (3–32 letters, numbers, or - / _)."
      );
      return;
    }

    await runVerification(normalized, false);
  };

  const handleRefresh = async () => {
    if (!lastNormalizedRoll || state.status === "checking") return;
    await runVerification(lastNormalizedRoll, true);
  };

  const handleClear = () => {
    setRollNumber("");
    setValidationError(null);
    setLastNormalizedRoll(null);
    setState({ status: "idle" });
  };

  const isChecking = state.status === "checking";

  const chipConfig: {
    status: CallChipStatus;
    name: string;
    argument: string;
    onRetry?: () => void;
    retryLabel?: string;
  } =
    state.status === "checking"
      ? {
          status: "running",
          name: "Checking",
          argument: lastNormalizedRoll ?? "Roll number",
        }
      : state.status === "verified"
      ? {
          status: "done",
          name: "Verified",
          argument: lastNormalizedRoll ?? "Record matched",
        }
      : state.status === "not_verified"
      ? {
          status: "error",
          name: "Record not found",
          argument: lastNormalizedRoll ?? "No matching roll number",
        }
      : state.status === "unavailable"
      ? {
          status: "error",
          name: "Verification unavailable",
          argument: lastNormalizedRoll ? "Tap to retry check" : "Service unreachable",
          onRetry: lastNormalizedRoll
            ? () => {
                void runVerification(lastNormalizedRoll, true);
              }
            : undefined,
          retryLabel: "Retry student verification",
        }
      : {
          status: "idle",
          name: "Verification",
          argument: "Ready to check",
        };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleSubmit}
        noValidate
        className="themed-card rounded-2xl p-6 sm:p-8"
      >
        <div>
          <label
            htmlFor="student-roll-number"
            className="mb-2 block text-sm font-medium text-ink-primary"
          >
            College Roll Number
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
            placeholder="Enter your roll number"
            disabled={isChecking}
            aria-invalid={Boolean(validationError)}
            aria-describedby={
              validationError
                ? "student-roll-error"
                : "student-roll-hint"
            }
            required
            className="h-12 w-full rounded-lg border border-[var(--border-default)] bg-input-surface px-4 font-mono text-base uppercase text-ink-primary placeholder:font-sans placeholder:normal-case placeholder:text-ink-muted focus:border-[var(--border-focus)] focus:outline-none disabled:opacity-60"
          />
          <p id="student-roll-hint" className="mt-2 text-xs text-ink-muted">
            Extra spaces and uppercase/lowercase differences are handled
            automatically.
          </p>
        </div>

        {validationError && (
          <div
            id="student-roll-error"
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
              {state.status === "verified" || state.status === "not_verified"
                ? "Checked securely against the official spreadsheet."
                : state.status === "unavailable"
                ? "Official spreadsheet connection is currently unavailable."
                : "Server-side Google Sheets verification."}
            </span>
          </p>

          <button
            type="submit"
            disabled={isChecking}
            className="specular-btn inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-lg bg-accent-blue px-6 text-base font-medium text-white hover:bg-accent-blue-hover disabled:cursor-not-allowed disabled:opacity-60"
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

      {/* Explicit 5-State Verification Status Panel */}
      <div
        role="status"
        aria-live="polite"
        className="rounded-2xl border border-[var(--border-default)] bg-surface-1 p-6 sm:p-7"
      >
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-4">
          <span className="font-mono text-xs font-medium text-ink-muted uppercase">
            Verification Status
          </span>
          <CallChip
            icon="search"
            status={chipConfig.status}
            name={chipConfig.name}
            argument={chipConfig.argument}
            showTimer={false}
            onRetry={chipConfig.onRetry}
            retryLabel={chipConfig.retryLabel}
          />
        </div>

        {state.status === "idle" && (
          <div className="flex items-start gap-3.5 pr-12 sm:pr-0">
            <ShieldCheck
              className="mt-0.5 h-6 w-6 shrink-0 text-ink-muted"
              aria-hidden="true"
            />
            <div>
              <h2 className="font-display text-lg font-semibold text-ink-primary">
                Not Yet Verified
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-ink-secondary">
                Enter your college roll number above and select{" "}
                <strong className="font-medium text-ink-primary">
                  VERIFY STUDENT
                </strong>{" "}
                to check your status against the GENXERAAI Google Spreadsheet.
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
                Checking Verification
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-ink-secondary">
                Securely checking the latest spreadsheet records. Please wait a
                moment...
              </p>
            </div>
          </div>
        )}

        {state.status === "verified" && (
          <div className="space-y-4">
            <div className="flex items-start gap-3.5">
              <CheckCircle2
                className="mt-0.5 h-6 w-6 shrink-0 text-[var(--status-success)]"
                aria-hidden="true"
              />
              <div>
                <h2 className="font-display text-xl font-semibold text-[var(--status-success)]">
                  Student Verified Successfully
                </h2>
                <p className="mt-1 text-sm leading-relaxed text-ink-secondary">
                  Roll number{" "}
                  <span className="font-mono font-semibold text-ink-primary">
                    {lastNormalizedRoll}
                  </span>{" "}
                  is present in the official GENXERAAI student verification
                  spreadsheet.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-4">
              {state.checkedAt && (
                <p className="text-xs text-ink-muted">
                  Checked at{" "}
                  {new Date(state.checkedAt).toLocaleTimeString("en-IN", {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </p>
              )}
              <button
                type="button"
                onClick={handleClear}
                className="specular-btn-ghost inline-flex h-9 items-center rounded-lg border border-[var(--border-default)] px-3.5 text-xs font-medium text-ink-secondary hover:text-ink-primary"
              >
                Verify Another Roll Number
              </button>
            </div>
          </div>
        )}

        {state.status === "not_verified" && (
          <div className="space-y-4">
            <div className="flex items-start gap-3.5">
              <XCircle
                className="mt-0.5 h-6 w-6 shrink-0 text-[var(--status-error)]"
                aria-hidden="true"
              />
              <div>
                <h2 className="font-display text-xl font-semibold text-[var(--status-error)]">
                  Student Not Verified
                </h2>
                <p className="mt-1 text-sm leading-relaxed text-ink-secondary">
                  Roll number{" "}
                  <span className="font-mono font-semibold text-ink-primary">
                    {lastNormalizedRoll}
                  </span>{" "}
                  was not found in the official GENXERAAI spreadsheet. Please
                  double-check the roll number or re-check if your record was
                  just added.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 border-t border-[var(--border-subtle)] pt-4">
              <button
                type="button"
                onClick={handleRefresh}
                className="specular-btn-ghost inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--border-default)] px-3.5 text-xs font-medium text-ink-primary"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                Refresh &amp; Re-check
              </button>
              <button
                type="button"
                onClick={handleClear}
                className="specular-btn-ghost inline-flex h-9 items-center rounded-lg border border-[var(--border-subtle)] px-3.5 text-xs font-medium text-ink-secondary hover:text-ink-primary"
              >
                Clear
              </button>
            </div>
          </div>
        )}

        {state.status === "unavailable" && (
          <div className="space-y-4">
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
                  This is a technical error — your roll number has not been
                  marked as unverified.
                </p>
              </div>
            </div>

            {lastNormalizedRoll && (
              <div className="border-t border-[var(--border-subtle)] pt-4">
                <button
                  type="button"
                  onClick={() => runVerification(lastNormalizedRoll, true)}
                  className="specular-btn-ghost inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--border-default)] px-3.5 text-xs font-medium text-ink-primary"
                >
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  Try Again
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
