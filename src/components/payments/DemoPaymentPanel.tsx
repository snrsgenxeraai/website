"use client";

import React, { useState } from "react";
import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Info,
  RotateCcw,
  ShieldAlert,
} from "lucide-react";
import { APPROVED_PRICING, BRAND } from "@/lib/constants/brand";
import {
  buildDemoWhatsAppHref,
  buildDemoWhatsAppMessage,
  DEFAULT_DEMO_PAYMENT_CONFIG,
  type DemoPaymentSubmissionState,
  type PaymentExperienceConfig,
  type PaymentRegistrationContext,
} from "@/lib/payments/demo-payment";
import SlideCommit from "@/components/ui/SlideCommit";
import { DemoPaymentBackdrop } from "./DemoPaymentBackdrop";
import { DemoQrGraphic } from "./DemoQrGraphic";
import { cn } from "@/lib/utils";

interface DemoPaymentPanelProps {
  context: PaymentRegistrationContext;
  config?: PaymentExperienceConfig;
  embedded?: boolean;
}

export function DemoPaymentPanel({
  context,
  config = DEFAULT_DEMO_PAYMENT_CONFIG,
  embedded = false,
}: DemoPaymentPanelProps) {
  const [demoState, setDemoState] =
    useState<DemoPaymentSubmissionState>("awaiting_demo");
  const [contactIdx, setContactIdx] = useState(0);

  const isDemoSubmitted = demoState === "demo_submitted";
  const selectedContact = BRAND.contacts[contactIdx] ?? BRAND.contacts[0];
  const whatsAppPreviewText = buildDemoWhatsAppMessage(
    context,
    isDemoSubmitted
  );
  const whatsAppHref = buildDemoWhatsAppHref(
    contactIdx,
    context,
    isDemoSubmitted
  );

  const isSynced = context.syncStatus === "synced";
  const isQueued = context.syncStatus === "queued";
  const isPreviewOnly = context.syncStatus === "demo-preview";

  return (
    <section
      aria-labelledby="demo-payment-heading"
      className={cn(
        "@container mx-auto w-full min-w-0 overflow-x-hidden",
        embedded
          ? "pt-6"
          : "rounded-2xl border border-[var(--border-default)] bg-surface-1 p-5 sm:p-8"
      )}
    >
      {/* Prominent Demo Mode Notice */}
      <div
        role="note"
        className="flex items-start gap-3 rounded-xl bg-[var(--status-warning-bg)] px-4 py-3 text-sm"
      >
        <ShieldAlert
          className="mt-0.5 h-5 w-5 shrink-0 text-[var(--status-warning)]"
          aria-hidden="true"
        />
        <div className="min-w-0">
          <p className="font-mono text-xs font-semibold tracking-[0.08em] text-[var(--status-warning)] uppercase">
            DEMO MODE — NO REAL PAYMENT
          </p>
          <p className="mt-1 text-xs leading-relaxed text-ink-secondary sm:text-sm">
            This payment card uses a decorative non-scannable demo QR and
            simulated client-side confirmation. No real payment or UPI transfer
            is initiated, and backend payment records remain{" "}
            <strong className="font-semibold text-ink-primary">Unpaid</strong>{" "}
            until verified manually by the GENXERAAI team.
          </p>
        </div>
      </div>

      {/* Distinct Sync / Isolation Status Banner */}
      <div className="mt-3">
        {isSynced && (
          <div className="flex items-start gap-2.5 rounded-xl bg-[var(--status-success-bg)] px-4 py-2.5 text-xs sm:text-sm">
            <CheckCircle2
              className="mt-0.5 h-4 w-4 shrink-0 text-[var(--status-success)]"
              aria-hidden="true"
            />
            <span className="min-w-0 text-ink-secondary">
              <strong className="font-semibold text-[var(--status-success)]">
                Registration Synchronized (HTTP 201):
              </strong>{" "}
              Your registration is recorded with status{" "}
              <strong className="font-medium text-ink-primary">
                {context.registrationStatus}
              </strong>{" "}
              and payment status{" "}
              <strong className="font-medium text-ink-primary">
                {context.paymentStatus || "Unpaid"}
              </strong>
              .
            </span>
          </div>
        )}

        {isQueued && (
          <div className="flex items-start gap-2.5 rounded-xl bg-[var(--status-warning-bg)] px-4 py-2.5 text-xs sm:text-sm">
            <Clock
              className="mt-0.5 h-4 w-4 shrink-0 text-[var(--status-warning)]"
              aria-hidden="true"
            />
            <span className="min-w-0 text-ink-secondary">
              <strong className="font-semibold text-[var(--status-warning)]">
                Queued for Retry — Not Yet Synchronized (HTTP 202):
              </strong>{" "}
              Google Sheets was temporarily unreachable. Your registration is
              retained safely for retry, but it is{" "}
              <strong className="font-medium text-ink-primary">
                not yet synchronized
              </strong>{" "}
              and no Registration ID has been issued yet.
            </span>
          </div>
        )}

        {isPreviewOnly && (
          <div className="flex items-start gap-2.5 rounded-xl bg-[var(--status-info-bg)] px-4 py-2.5 text-xs sm:text-sm">
            <Info
              className="mt-0.5 h-4 w-4 shrink-0 text-[var(--status-info)]"
              aria-hidden="true"
            />
            <span className="min-w-0 text-ink-secondary">
              <strong className="font-semibold text-[var(--status-info)]">
                Isolated Demo Preview:
              </strong>{" "}
              No data was submitted to{" "}
              <code className="font-mono text-xs">/api/register</code> or saved
              to Google Sheets.
            </span>
          </div>
        )}
      </div>

      {/* Container-aware split: stacks <820px inner width; 2-column at 820px+ */}
      <div className="mt-6 grid grid-cols-1 gap-6 @[820px]:grid-cols-[310px_minmax(0,1fr)] @[820px]:items-start @[820px]:gap-7 @[980px]:grid-cols-[360px_minmax(0,1fr)] @[980px]:gap-9">
        {/* Left: Futuristic Branded Demo QR Frame */}
        <div className="mx-auto w-full max-w-[360px] min-w-0 @[820px]:mx-0 @[820px]:max-w-none">
          <DemoPaymentBackdrop>
            <DemoQrGraphic
              mode={config.mode}
              officialQrImageSrc={config.officialQrImageSrc}
            />
          </DemoPaymentBackdrop>

          <p className="mt-3 text-center text-xs leading-relaxed text-ink-muted">
            Decorative placeholder graphic for preview only. Do not scan or
            attempt a live transfer.
          </p>
        </div>

        {/* Right: Registration Summary, Simulated Payment Control, & WhatsApp Handoff */}
        <div className="@container w-full min-w-0 space-y-5">
          <div>
            <p className="font-mono text-xs font-medium tracking-[0.1em] text-accent-cyan uppercase">
              GENXERAAI · Demo Payment Experience
            </p>
            <h2
              id="demo-payment-heading"
              className="mt-1.5 font-display text-2xl font-semibold tracking-[-0.02em] text-ink-primary"
            >
              Review Registration &amp; Demo Fee Summary
            </h2>
          </div>

          {/* Registration & Approved Fee Breakdown */}
          <dl className="grid grid-cols-1 gap-4 rounded-xl bg-surface-2 p-5 text-sm @[460px]:grid-cols-2">
            <div className="@[460px]:col-span-2">
              <dt className="text-xs text-ink-muted">Registration ID</dt>
              <dd className="mt-0.5 break-words font-mono text-base font-semibold tabular-nums text-accent-cyan">
                {context.registrationId
                  ? context.registrationId
                  : isQueued
                  ? "Pending Google Sheets Sync"
                  : "DEMO-PREVIEW-ONLY (Not Saved)"}
              </dd>
            </div>

            <div className="min-w-0">
              <dt className="text-xs text-ink-muted">Student Name</dt>
              <dd className="mt-0.5 break-words font-medium text-ink-primary">
                {context.studentName}
              </dd>
            </div>

            <div className="min-w-0">
              <dt className="text-xs text-ink-muted">Roll Number</dt>
              <dd className="mt-0.5 break-all font-mono text-ink-primary">
                {context.rollNumber}
              </dd>
            </div>

            <div className="min-w-0">
              <dt className="text-xs text-ink-muted">College Name</dt>
              <dd className="mt-0.5 break-words text-ink-primary">
                {context.collegeName}
              </dd>
            </div>

            <div className="min-w-0">
              <dt className="text-xs text-ink-muted">Internship Program</dt>
              <dd className="mt-0.5 break-words text-ink-primary">
                {context.internshipDomain}
              </dd>
            </div>

            <div className="border-t border-[var(--border-subtle)] pt-3 @[460px]:col-span-2">
              <dt className="text-xs text-ink-muted">Approved Internship Fee</dt>
              <dd className="mt-1 flex flex-wrap items-baseline gap-2.5 tabular-nums">
                <span className="font-display text-2xl font-semibold text-ink-primary">
                  {APPROVED_PRICING.internship.offerFormatted}
                </span>
                <span className="text-sm text-ink-muted line-through">
                  {APPROVED_PRICING.internship.originalFormatted}
                </span>
                <span className="rounded-full bg-[var(--accent-cyan-bg)] px-2.5 py-0.5 text-xs font-medium text-accent-cyan">
                  {APPROVED_PRICING.internship.discountLabel}
                </span>
              </dd>
            </div>
          </dl>

          {/* Simulated Payment Action & Confirmation */}
          <div className="w-full rounded-xl bg-input-surface p-5">
            {!isDemoSubmitted ? (
              <div className="space-y-4">
                <div>
                  <h3 className="font-display text-base font-semibold text-ink-primary">
                    Simulated Payment Action (Demo Only)
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
                    Test the checkout confirmation preview below. Selecting this
                    button updates only the local UI preview—it will{" "}
                    <strong className="font-medium text-ink-primary">
                      not
                    </strong>{" "}
                    mark any record Paid or communicate with Google Sheets.
                  </p>
                </div>

                <div className="space-y-2">
                  <SlideCommit
                    label="Slide to preview demo"
                    doneLabel="Demo previewed"
                    errorLabel="Preview cancelled"
                    onConfirm={() => setDemoState("demo_submitted")}
                    trackColor="var(--bg-surface-2)"
                    handleColor="var(--accent-blue)"
                    onHandleColor="#ffffff"
                    successColor="var(--status-info)"
                    onSuccessColor="var(--text-inverse)"
                    dangerColor="var(--status-error)"
                    onErrorColor="var(--text-inverse)"
                    width={340}
                    height={52}
                    radius={26}
                    holdMs={0}
                  />
                  <p className="text-[11px] text-ink-muted">
                    Drag the handle across, or focus and press{" "}
                    <kbd className="rounded border border-[var(--border-default)] px-1 py-0.5 font-mono text-[10px]">
                      End
                    </kbd>{" "}
                    /{" "}
                    <kbd className="rounded border border-[var(--border-default)] px-1 py-0.5 font-mono text-[10px]">
                      →
                    </kbd>
                    .
                  </p>
                </div>
              </div>
            ) : (
              <div role="status" aria-live="polite" className="space-y-4">
                <div className="flex items-start gap-3">
                  <AlertTriangle
                    className="mt-0.5 h-5 w-5 shrink-0 text-[var(--status-info)]"
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <p className="font-mono text-xs font-semibold text-[var(--status-info)] uppercase">
                      Simulated Submission Recorded · Demo Only
                    </p>
                    <h3 className="mt-1 font-display text-lg font-semibold text-ink-primary">
                      Demo Payment Step Completed (No Real Transfer)
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-ink-secondary sm:text-sm">
                      This is a simulated confirmation preview. No real payment
                      was processed, and your actual payment status remains{" "}
                      <strong className="font-semibold text-ink-primary">
                        Unpaid
                      </strong>{" "}
                      until verified by GENXERAAI admissions.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setDemoState("awaiting_demo")}
                  className="specular-btn-ghost inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[var(--border-default)] px-3.5 text-xs font-medium text-ink-secondary hover:text-ink-primary"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  Reset Demo Simulation
                </button>
              </div>
            )}
          </div>

          {/* Manually Initiated WhatsApp Handoff Preview */}
          <div className="w-full border-t border-[var(--border-subtle)] pt-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-base font-semibold text-ink-primary">
                WhatsApp Handoff Preview
              </h3>
              <span className="rounded-full bg-[var(--status-warning-bg)] px-2.5 py-0.5 font-mono text-[11px] font-medium text-[var(--status-warning)]">
                DEMO — NO REAL PAYMENT
              </span>
            </div>

            <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">
              Nothing is sent automatically. Choose an official GENXERAAI
              contact, review the message preview below, and open WhatsApp
              manually if you wish to share your registration details.
            </p>

            {/* Contact Selector */}
            <fieldset className="mt-4">
              <legend className="mb-2 text-xs font-medium text-ink-primary">
                Select Team Contact
              </legend>
              <div className="grid grid-cols-1 gap-2 @[460px]:grid-cols-2">
                {BRAND.contacts.map((c, idx) => (
                  <button
                    key={c.phone}
                    type="button"
                    aria-pressed={contactIdx === idx}
                    onClick={() => setContactIdx(idx)}
                    className={cn(
                      "specular-btn-ghost flex min-h-[44px] items-center justify-between gap-2 rounded-lg border px-3.5 text-left text-xs",
                      contactIdx === idx
                        ? "border-[var(--border-strong)] !bg-[var(--accent-cyan-bg)] text-ink-primary"
                        : "border-[var(--border-subtle)] bg-input-surface text-ink-secondary hover:border-[var(--border-default)]"
                    )}
                  >
                    <span className="truncate font-medium text-ink-primary">
                      {c.name}
                    </span>
                    <span className="shrink-0 tabular-nums text-ink-muted">
                      {c.phone}
                    </span>
                  </button>
                ))}
              </div>
            </fieldset>

            {/* Inspectable Message Preview */}
            <div className="mt-4">
              <p className="mb-1.5 font-mono text-[11px] text-ink-muted">
                Message preview for {selectedContact.name} ({selectedContact.display}):
              </p>
              <pre className="max-h-48 overflow-auto whitespace-pre-wrap break-words rounded-lg bg-input-surface p-3.5 font-mono text-xs leading-relaxed text-ink-secondary">
                {whatsAppPreviewText}
              </pre>
            </div>

            <a
              href={whatsAppHref}
              target="_blank"
              rel="noopener noreferrer"
              className="specular-btn mt-4 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-accent-blue px-5 text-sm font-medium text-white hover:bg-accent-blue-hover"
            >
              Open WhatsApp Handoff (Manual Send)
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
