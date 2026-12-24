"use client";

import React from "react";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowUpRight,
  CheckCircle2,
  Info,
} from "lucide-react";
import {
  APPROVED_PRICING,
  PAYMENT_CONFIG,
  buildPaymentReceiptWhatsAppUrl,
} from "@/lib/constants/brand";

interface PaymentStepProps {
  selectedProgram: string;
  programKind: "internship" | "course";
  verifiedRollNumber: string;
  onEditDetails: () => void;
}

const PAYMENT_INSTRUCTIONS = [
  "Open PhonePe or another supported UPI application.",
  "Scan the QR code.",
  "Pay the displayed amount.",
  "Return to the registration page.",
  "Continue to WhatsApp and attach a screenshot of your successful payment receipt.",
] as const;

export function PaymentStep({
  selectedProgram,
  programKind,
  verifiedRollNumber,
  onEditDetails,
}: PaymentStepProps) {
  const pricing =
    programKind === "course"
      ? APPROVED_PRICING.course
      : APPROVED_PRICING.internship;
  const whatsappUrl = buildPaymentReceiptWhatsAppUrl();

  return (
    <div className="space-y-5">
      {/* Verification confirmed banner */}
      <div
        role="status"
        aria-live="polite"
        className="flex items-start gap-2.5 rounded-xl border border-[var(--status-success)]/30 bg-[var(--status-success-bg)] px-4 py-3 text-sm"
      >
        <CheckCircle2
          className="mt-0.5 h-5 w-5 shrink-0 text-[var(--status-success)]"
          aria-hidden="true"
        />
        <div>
          <p className="font-semibold text-[var(--status-success)]">
            Student Verified Successfully
          </p>
          <p className="mt-0.5 text-xs text-ink-secondary">
            Roll number{" "}
            <span className="font-mono font-semibold text-ink-primary">
              {verifiedRollNumber}
            </span>{" "}
            confirmed against the official GENXERAAI spreadsheet.
          </p>
        </div>
      </div>

      {/* Heading & Payable Amount */}
      <div className="text-center">
        <h3 className="font-display text-2xl font-semibold tracking-[-0.02em] text-ink-primary">
          Complete Your Payment
        </h3>
        <p className="mt-1 text-sm text-ink-secondary">
          Scan &amp; Pay Using PhonePe
        </p>

        <div className="mt-4 rounded-xl border border-[var(--border-default)] bg-surface-2 px-4 py-3.5 text-left">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs text-ink-muted">Selected Program</p>
              <p className="text-sm font-medium text-ink-primary">
                {selectedProgram}
              </p>
            </div>
            <div className="text-right tabular-nums">
              <p className="text-xs text-ink-muted">Payable Amount</p>
              <div className="flex items-baseline justify-end gap-2">
                <span className="text-xs text-ink-muted line-through">
                  {pricing.originalFormatted}
                </span>
                <span className="font-display text-2xl font-semibold text-ink-primary">
                  {pricing.offerFormatted}
                </span>
              </div>
              <p className="text-[11px] font-medium text-accent-cyan">
                {pricing.discountLabel}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Original Untouched PhonePe QR Asset */}
      <div className="flex flex-col items-center rounded-2xl border border-[var(--border-default)] bg-black p-4">
        <div className="w-full max-w-[260px] overflow-hidden rounded-xl">
          <img
            src={PAYMENT_CONFIG.qrImagePath}
            alt={`PhonePe UPI payment QR code for ${PAYMENT_CONFIG.accountDisplayName}`}
            width={PAYMENT_CONFIG.qrImageWidth}
            height={PAYMENT_CONFIG.qrImageHeight}
            loading="eager"
            decoding="async"
            className="block h-auto w-full object-contain"
          />
        </div>
        <p className="mt-3 text-center font-mono text-xs font-semibold tracking-[0.08em] text-white">
          {PAYMENT_CONFIG.accountDisplayName}
        </p>
      </div>

      {/* Step-by-step Instructions */}
      <div className="rounded-xl border border-[var(--border-subtle)] bg-surface-2 p-4 sm:p-5">
        <h4 className="font-display text-sm font-semibold text-ink-primary">
          How to Complete Your Payment
        </h4>
        <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-ink-secondary">
          {PAYMENT_INSTRUCTIONS.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </div>

      {/* Manual Review Notice */}
      <div className="flex items-start gap-2.5 rounded-xl bg-[var(--status-warning-bg)] px-4 py-3 text-sm text-[var(--status-warning)]">
        <AlertTriangle
          className="mt-0.5 h-4 w-4 shrink-0"
          aria-hidden="true"
        />
        <p className="leading-relaxed">
          Your payment is not automatically verified. The GENXERAAI team will
          manually review your payment receipt and confirm your registration.
        </p>
      </div>

      {/* WhatsApp Receipt Submission CTA */}
      <div className="space-y-3">
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-accent-blue px-5 text-base font-medium text-white transition-all hover:bg-accent-blue-hover hover:shadow-[0_0_24px_var(--accent-blue-glow)]"
        >
          Continue to WhatsApp
          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
        </a>

        <p className="flex items-start justify-center gap-1.5 text-center text-xs leading-relaxed text-ink-muted">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>
            After WhatsApp opens, please attach your payment receipt screenshot
            manually and press{" "}
            <strong className="font-medium text-ink-secondary">Send</strong>.
          </span>
        </p>

        <button
          type="button"
          onClick={onEditDetails}
          className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-lg border border-[var(--border-default)] px-4 text-sm font-medium text-ink-secondary transition-colors hover:border-[var(--border-strong)] hover:text-ink-primary"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Edit Details
        </button>
      </div>
    </div>
  );
}
