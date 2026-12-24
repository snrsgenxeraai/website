import { APPROVED_PRICING, BRAND } from "@/lib/constants/brand";

export type QrDisplayMode = "demo" | "official";

export type RegistrationSyncStatus = "synced" | "queued" | "demo-preview";

export type DemoPaymentSubmissionState = "awaiting_demo" | "demo_submitted";

export interface PaymentRegistrationContext {
  syncStatus: RegistrationSyncStatus;
  registrationId?: string;
  studentName: string;
  rollNumber: string;
  collegeName: string;
  internshipDomain: string;
  registrationStatus: string;
  paymentStatus?: string;
}

export interface PaymentExperienceConfig {
  mode: QrDisplayMode;
  /**
   * Leave undefined while in demo mode.
   * When ready for production rollout, supply a static local asset path
   * (e.g. "/qr/genxeraai-official.png") and switch mode to "official".
   */
  officialQrImageSrc?: string;
}

export const DEFAULT_DEMO_PAYMENT_CONFIG: PaymentExperienceConfig = {
  mode: "demo",
};

export function createDemoPreviewContext(draft?: {
  studentName?: string;
  rollNumber?: string;
  collegeName?: string;
  internshipDomain?: string;
}): PaymentRegistrationContext {
  return {
    syncStatus: "demo-preview",
    studentName: draft?.studentName?.trim() || "Demo Preview Student",
    rollNumber:
      draft?.rollNumber?.trim().replace(/\s+/g, "").toUpperCase() ||
      "DEMO-2026-001",
    collegeName: draft?.collegeName?.trim() || "Demo Preview Institution",
    internshipDomain:
      draft?.internshipDomain?.trim() || "Generative AI Internship",
    registrationStatus: "Demo Preview (Not Saved)",
    paymentStatus: "Demo Only (Unpaid)",
  };
}

export function buildDemoWhatsAppMessage(
  context: PaymentRegistrationContext,
  demoSubmitted: boolean
): string {
  const syncLabel =
    context.syncStatus === "synced"
      ? "Synced with Registration Sheet"
      : context.syncStatus === "queued"
      ? "Queued for Sync (Not Yet Synchronized)"
      : "Demo Preview Only (Not Saved to Sheet)";

  const paymentNote = demoSubmitted
    ? "DEMO — NO REAL PAYMENT (Simulated UI submission preview only; fee not verified)"
    : "DEMO — NO REAL PAYMENT (Awaiting official payment instructions)";

  const lines = [
    "Hello GENXERAAI Team,",
    "",
    "[DEMO — NO REAL PAYMENT]",
    "I am sharing my internship registration preview:",
    "",
    context.registrationId
      ? `Registration ID: ${context.registrationId}`
      : "Registration ID: Pending Sheet Sync",
    `Student Name: ${context.studentName}`,
    `Roll Number: ${context.rollNumber}`,
    `College Name: ${context.collegeName}`,
    `Internship Domain: ${context.internshipDomain}`,
    `Approved Fee: ${APPROVED_PRICING.internship.offerFormatted} (Original ${APPROVED_PRICING.internship.originalFormatted}, ${APPROVED_PRICING.internship.discountLabel})`,
    `Sync Status: ${syncLabel}`,
    `Payment Note: ${paymentNote}`,
    "",
    "Please share the official payment confirmation steps when ready.",
  ];

  return lines.join("\n");
}

export function buildDemoWhatsAppHref(
  contactIndex: number,
  context: PaymentRegistrationContext,
  demoSubmitted: boolean
): string {
  const contact = BRAND.contacts[contactIndex] ?? BRAND.contacts[0];
  const message = buildDemoWhatsAppMessage(context, demoSubmitted);
  return `${contact.waBase}?text=${encodeURIComponent(message)}`;
}
