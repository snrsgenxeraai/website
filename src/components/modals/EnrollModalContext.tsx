"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { AlertCircle, ArrowRight, X } from "lucide-react";
import { APPROVED_PRICING } from "@/lib/constants/brand";
import { COURSE_PROGRAMS, INTERNSHIP_TRACKS } from "@/lib/constants/programs";
import { PaymentStep } from "@/components/payment/PaymentStep";

interface EnrollModalContextValue {
  openEnrollModal: (preselectedProgram?: string) => void;
  closeEnrollModal: () => void;
}

type EnrollStep = "details" | "payment";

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
  const [mobileNumber, setMobileNumber] = useState("");

  const [step, setStep] = useState<EnrollStep>("details");
  const [error, setError] = useState<string | null>(null);

  const openEnrollModal = useCallback((preselectedProgram?: string) => {
    setSelectedProgram(preselectedProgram || "");
    setStep("details");
    setError(null);
    setIsOpen(true);
  }, []);

  const closeEnrollModal = useCallback(() => {
    setIsOpen(false);
    setStep("details");
    setError(null);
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

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    const name = fullName.trim();
    const normalizedRoll = rollNumber.trim().replace(/\s+/g, "").toUpperCase();
    const college = collegeName.trim();
    const program = selectedProgram.trim();
    const mobile = mobileNumber.replace(/[\s-]/g, "");

    if (name.length < 2) {
      setError("Please enter your full name (minimum 2 characters).");
      return;
    }
    if (!/^[A-Z0-9][A-Z0-9/_-]{2,31}$/.test(normalizedRoll)) {
      setError("Please enter a valid roll number (3–32 letters or digits).");
      return;
    }
    if (college.length < 2) {
      setError("Please enter your college name.");
      return;
    }
    if (!program) {
      setError("Please select an internship or course.");
      return;
    }
    if (!/^(?:\+?91)?[6-9]\d{9}$/.test(mobile)) {
      setError("Please enter a valid 10-digit Indian mobile number.");
      return;
    }

    // Independent registration flow — proceed directly to PhonePe payment step.
    setStep("payment");
    dialogRef.current?.scrollTo({ top: 0 });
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
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[var(--border-default)] text-ink-secondary transition-colors hover:border-[var(--border-strong)] hover:text-ink-primary"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-6">
            {step === "payment" ? (
              <PaymentStep
                selectedProgram={selectedProgram}
                programKind={getProgramKind(selectedProgram)}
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
                    <span>{error}</span>
                  </div>
                )}

                <button
                  type="submit"
                  className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-accent-blue px-5 text-base font-medium text-white transition-all hover:bg-accent-blue-hover hover:shadow-[0_0_24px_var(--accent-blue-glow)]"
                >
                  Continue to Payment
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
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
