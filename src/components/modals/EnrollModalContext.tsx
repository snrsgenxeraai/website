"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { AlertCircle, ArrowRight, Loader2, X } from "lucide-react";
import { APPROVED_PRICING } from "@/lib/constants/brand";
import { COURSE_PROGRAMS, INTERNSHIP_TRACKS } from "@/lib/constants/programs";
import {
  ACADEMIC_YEARS,
  normalizeCollegeKey,
  normalizeRollNumber,
  validateRegistrationInput,
} from "@/lib/registration/validation";
import { evaluateEnrollPaymentEligibility } from "@/lib/registration/payment-eligibility";
import { PaymentStep } from "@/components/payment/PaymentStep";

interface EnrollModalContextValue {
  openEnrollModal: (preselectedProgram?: string) => void;
  closeEnrollModal: () => void;
}

type EnrollStep = "details" | "payment";

interface PersistedRegistration {
  registrationId?: string;
  registrationStatus: string;
  paymentStatus: string;
  syncStatus: "synced" | "queued";
  dedupKey: string;
}

const EnrollModalContext = createContext<EnrollModalContextValue | null>(null);

export function useEnrollModal() {
  const ctx = useContext(EnrollModalContext);
  if (!ctx) {
    throw new Error("useEnrollModal must be used inside EnrollModalProvider");
  }
  return ctx;
}

const COURSE_TITLES = new Set(
  COURSE_PROGRAMS.map((course) => `${course.title} Course`)
);

function getProgramKind(programName: string): "internship" | "course" {
  if (COURSE_TITLES.has(programName)) return "course";
  const isCourse = COURSE_PROGRAMS.some(
    (c) => c.title.toLowerCase() === programName.trim().toLowerCase()
  );
  return isCourse ? "course" : "internship";
}

/**
 * Workflow A: Student Registration & PhonePe Payment.
 * Completely independent from Workflow B (the public Verify tab / API).
 */
export function EnrollModalProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedProgram, setSelectedProgram] = useState("");
  const dialogRef = useRef<HTMLDialogElement>(null);

  const [fullName, setFullName] = useState("");
  const [rollNumber, setRollNumber] = useState("");
  const [collegeName, setCollegeName] = useState("");
  const [department, setDepartment] = useState("");
  const [academicYear, setAcademicYear] = useState("");
  const [email, setEmail] = useState("");
  const [mobileNumber, setMobileNumber] = useState("");

  const [step, setStep] = useState<EnrollStep>("details");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [duplicateInfo, setDuplicateInfo] = useState<{
    id?: string;
    status?: string;
  } | null>(null);
  const [persistedRegistration, setPersistedRegistration] =
    useState<PersistedRegistration | null>(null);

  const openEnrollModal = useCallback((preselectedProgram?: string) => {
    setSelectedProgram(preselectedProgram || "");
    setStep("details");
    setError(null);
    setDuplicateInfo(null);
    setPersistedRegistration(null);
    setIsOpen(true);
  }, []);

  const closeEnrollModal = useCallback(() => {
    setIsOpen(false);
    setStep("details");
    setSubmitting(false);
    setError(null);
    setDuplicateInfo(null);
    setPersistedRegistration(null);
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submitting) return;
    setError(null);
    setDuplicateInfo(null);

    const parsed = validateRegistrationInput({
      studentName: fullName,
      rollNumber,
      collegeName,
      department,
      academicYear,
      email,
      mobile: mobileNumber,
      internshipDomain: selectedProgram,
    });

    if (!parsed.ok) {
      setError(parsed.error);
      return;
    }

    const dedupKey = `${normalizeCollegeKey(parsed.data.collegeName)}|${normalizeRollNumber(parsed.data.rollNumber)}`;
    if (persistedRegistration && persistedRegistration.dedupKey === dedupKey) {
      // Already persisted in this modal session; reuse record without duplicate POST.
      setStep("payment");
      dialogRef.current?.scrollTo({ top: 0 });
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });

      const json = (await res.json()) as {
        ok?: boolean;
        syncStatus?: "synced" | "queued";
        error?: string;
        code?: string;
        existingRegistrationId?: string;
        existingStatus?: string;
        data?: {
          registrationId?: string;
          registrationStatus?: string;
          paymentStatus?: string;
        };
      };

      if (!res.ok || !json.ok || !json.data) {
        if (res.status === 409 || json.code === "DUPLICATE_REGISTRATION") {
          setDuplicateInfo({
            id: json.existingRegistrationId,
            status: json.existingStatus,
          });
        }
        setError(
          json.error ||
            "Unable to save your registration right now. Please try again."
        );
        return;
      }

      const eligibility = evaluateEnrollPaymentEligibility({
        httpStatus: res.status,
        syncStatus: json.syncStatus,
        registrationId: json.data.registrationId,
        registrationStatus: json.data.registrationStatus,
        paymentStatus: json.data.paymentStatus,
      });

      if (!eligibility.eligible) {
        if (eligibility.registrationId) {
          setDuplicateInfo({
            id: eligibility.registrationId,
            status: eligibility.statusLabel,
          });
        }
        setError(eligibility.message);
        return;
      }

      setPersistedRegistration({
        registrationId: eligibility.registrationId,
        registrationStatus: eligibility.registrationStatus,
        paymentStatus: eligibility.paymentStatus,
        syncStatus: "synced",
        dedupKey,
      });
      setStep("payment");
      dialogRef.current?.scrollTo({ top: 0 });
    } catch {
      setError(
        "Network error while saving your registration. Please check your connection and try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <EnrollModalContext.Provider value={{ openEnrollModal, closeEnrollModal }}>
      {children}

      <dialog
        ref={dialogRef}
        aria-labelledby="enroll-modal-title"
        onCancel={closeEnrollModal}
        onClick={(e) => {
          if (e.target === dialogRef.current) closeEnrollModal();
        }}
        className="m-auto max-h-[92vh] w-[min(94vw,34rem)] overflow-y-auto rounded-2xl border border-[var(--border-default)] bg-surface-1 p-0 text-ink-primary backdrop:bg-black/70 backdrop:backdrop-blur-sm"
      >
        <div className="p-6 sm:p-7">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="font-mono text-[11px] font-medium tracking-[0.08em] text-accent-cyan uppercase">
                {step === "payment"
                  ? "Step 2 of 2 · Payment"
                  : "Step 1 of 2 · Registration"}
              </p>
              <h2
                id="enroll-modal-title"
                className="mt-1 font-display text-2xl font-semibold tracking-[-0.02em] text-ink-primary"
              >
                {step === "payment" ? "Registration Payment" : "Enroll Now"}
              </h2>
              <p className="mt-1 text-sm text-ink-secondary">
                {step === "payment"
                  ? "Scan the PhonePe QR code and submit your receipt screenshot on WhatsApp for manual confirmation."
                  : "Fill in your student details and select your program to continue to PhonePe payment."}
              </p>
            </div>
            <button
              type="button"
              onClick={closeEnrollModal}
              aria-label="Close enrollment form"
              className="specular-btn-ghost inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[var(--border-default)] text-ink-secondary hover:text-ink-primary"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-6">
            {step === "payment" && persistedRegistration ? (
              <PaymentStep
                selectedProgram={selectedProgram}
                programKind={getProgramKind(selectedProgram)}
                registrationId={persistedRegistration.registrationId}
                registrationStatus={persistedRegistration.registrationStatus}
                paymentStatus={persistedRegistration.paymentStatus}
                syncStatus={persistedRegistration.syncStatus}
                onEditDetails={() => {
                  setStep("details");
                  setError(null);
                  dialogRef.current?.scrollTo({ top: 0 });
                }}
              />
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                <div>
                  <label
                    htmlFor="enroll-modal-fullname"
                    className="mb-1.5 block text-sm font-medium text-ink-primary"
                  >
                    Full Name <span className="text-[var(--status-error)]">*</span>
                  </label>
                  <input
                    id="enroll-modal-fullname"
                    type="text"
                    autoComplete="name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Enter your full name"
                    required
                    className="h-11 w-full rounded-lg border border-[var(--border-default)] bg-input-surface px-3.5 text-base text-ink-primary placeholder:text-ink-muted focus:border-[var(--border-focus)] focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="enroll-modal-roll"
                      className="mb-1.5 block text-sm font-medium text-ink-primary"
                    >
                      Roll Number{" "}
                      <span className="text-[var(--status-error)]">*</span>
                    </label>
                    <input
                      id="enroll-modal-roll"
                      type="text"
                      value={rollNumber}
                      onChange={(e) => setRollNumber(e.target.value.toUpperCase())}
                      placeholder="Enter your roll number"
                      required
                      className="h-11 w-full rounded-lg border border-[var(--border-default)] bg-input-surface px-3.5 font-mono text-base uppercase text-ink-primary placeholder:font-sans placeholder:normal-case placeholder:text-ink-muted focus:border-[var(--border-focus)] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="enroll-modal-mobile"
                      className="mb-1.5 block text-sm font-medium text-ink-primary"
                    >
                      Mobile Number{" "}
                      <span className="text-[var(--status-error)]">*</span>
                    </label>
                    <input
                      id="enroll-modal-mobile"
                      type="tel"
                      autoComplete="tel"
                      value={mobileNumber}
                      onChange={(e) => setMobileNumber(e.target.value)}
                      placeholder="10-digit Indian number"
                      required
                      className="h-11 w-full rounded-lg border border-[var(--border-default)] bg-input-surface px-3.5 text-base tabular-nums text-ink-primary placeholder:text-ink-muted focus:border-[var(--border-focus)] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="enroll-modal-email"
                    className="mb-1.5 block text-sm font-medium text-ink-primary"
                  >
                    Email Address{" "}
                    <span className="text-[var(--status-error)]">*</span>
                  </label>
                  <input
                    id="enroll-modal-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="student@example.com"
                    required
                    className="h-11 w-full rounded-lg border border-[var(--border-default)] bg-input-surface px-3.5 text-base text-ink-primary placeholder:text-ink-muted focus:border-[var(--border-focus)] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="enroll-modal-college"
                    className="mb-1.5 block text-sm font-medium text-ink-primary"
                  >
                    College Name{" "}
                    <span className="text-[var(--status-error)]">*</span>
                  </label>
                  <input
                    id="enroll-modal-college"
                    type="text"
                    autoComplete="organization"
                    value={collegeName}
                    onChange={(e) => setCollegeName(e.target.value)}
                    placeholder="Enter your college name"
                    required
                    className="h-11 w-full rounded-lg border border-[var(--border-default)] bg-input-surface px-3.5 text-base text-ink-primary placeholder:text-ink-muted focus:border-[var(--border-focus)] focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="enroll-modal-department"
                      className="mb-1.5 block text-sm font-medium text-ink-primary"
                    >
                      Department{" "}
                      <span className="text-[var(--status-error)]">*</span>
                    </label>
                    <input
                      id="enroll-modal-department"
                      type="text"
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                      placeholder="e.g., CSE, ECE, AI & ML"
                      required
                      className="h-11 w-full rounded-lg border border-[var(--border-default)] bg-input-surface px-3.5 text-base text-ink-primary placeholder:text-ink-muted focus:border-[var(--border-focus)] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="enroll-modal-year"
                      className="mb-1.5 block text-sm font-medium text-ink-primary"
                    >
                      Academic Year{" "}
                      <span className="text-[var(--status-error)]">*</span>
                    </label>
                    <select
                      id="enroll-modal-year"
                      value={academicYear}
                      onChange={(e) => setAcademicYear(e.target.value)}
                      required
                      className="h-11 w-full rounded-lg border border-[var(--border-default)] bg-input-surface px-3.5 text-base text-ink-primary focus:border-[var(--border-focus)] focus:outline-none"
                    >
                      <option value="">Select year</option>
                      {ACADEMIC_YEARS.map((yr) => (
                        <option key={yr} value={yr}>
                          {yr}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="enroll-modal-program"
                    className="mb-1.5 block text-sm font-medium text-ink-primary"
                  >
                    Select Internship / Course{" "}
                    <span className="text-[var(--status-error)]">*</span>
                  </label>
                  <select
                    id="enroll-modal-program"
                    value={selectedProgram}
                    onChange={(e) => setSelectedProgram(e.target.value)}
                    required
                    className="h-11 w-full rounded-lg border border-[var(--border-default)] bg-input-surface px-3.5 text-base text-ink-primary focus:border-[var(--border-focus)] focus:outline-none"
                  >
                    <option value="">Choose a program</option>
                    <optgroup
                      label={`Internships (${APPROVED_PRICING.internship.offerFormatted} Offer · ${APPROVED_PRICING.internship.originalFormatted} Original)`}
                    >
                      {INTERNSHIP_TRACKS.map((track) => (
                        <option key={track.slug} value={track.title}>
                          {track.title} ({track.offerFee})
                        </option>
                      ))}
                    </optgroup>
                    <optgroup
                      label={`Courses (${APPROVED_PRICING.course.offerFormatted} Offer · ${APPROVED_PRICING.course.originalFormatted} Original)`}
                    >
                      {COURSE_PROGRAMS.map((course) => (
                        <option
                          key={course.slug}
                          value={`${course.title} Course`}
                        >
                          {course.title} Course ({course.offerFee})
                        </option>
                      ))}
                    </optgroup>
                  </select>
                </div>

                {error && (
                  <div
                    role="alert"
                    className="flex items-start gap-2 rounded-lg bg-[var(--status-error-bg)] px-3.5 py-2.5 text-sm text-[var(--status-error)]"
                  >
                    <AlertCircle
                      className="mt-0.5 h-4 w-4 shrink-0"
                      aria-hidden="true"
                    />
                    <div className="space-y-1">
                      <p>{error}</p>
                      {duplicateInfo?.id && (
                        <p className="font-mono text-xs">
                          Existing ID: {duplicateInfo.id}
                          {duplicateInfo.status
                            ? ` (${duplicateInfo.status})`
                            : ""}
                        </p>
                      )}
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="specular-btn inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-accent-blue px-5 text-base font-medium text-white hover:bg-accent-blue-hover disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      Saving Registration...
                    </>
                  ) : (
                    <>
                      Continue to Payment
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </>
                  )}
                </button>

                <p className="text-center text-xs leading-relaxed text-ink-muted">
                  Next step displays the PhonePe QR code for your selected
                  program. Payment receipts are reviewed manually via WhatsApp.
                </p>
              </form>
            )}
          </div>
        </div>
      </dialog>
    </EnrollModalContext.Provider>
  );
}
