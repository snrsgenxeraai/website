export type PaymentEligibilityReason =
  | "QUEUED"
  | "UNEXPECTED_HTTP_STATUS"
  | "MISSING_REGISTRATION_ID"
  | "REJECTED"
  | "ALREADY_PAID"
  | "PENDING_VERIFICATION"
  | "REFUNDED"
  | "INVALID_PAYMENT_STATUS";

export type PaymentEligibilityResult =
  | {
      eligible: true;
      registrationId: string;
      registrationStatus: string;
      paymentStatus: "Unpaid";
    }
  | {
      eligible: false;
      reason: PaymentEligibilityReason;
      message: string;
      registrationId?: string;
      statusLabel?: string;
    };

/**
 * Determines whether a persisted registration response is eligible to display
 * the real PhonePe payment QR. Approval and payment remain independent:
 * only confirmed non-queued, non-rejected registrations with explicit Unpaid
 * status and a valid Registration ID may proceed to payment.
 */
export function evaluateEnrollPaymentEligibility(input: {
  httpStatus: number;
  syncStatus?: string;
  registrationId?: string;
  registrationStatus?: string;
  paymentStatus?: string;
}): PaymentEligibilityResult {
  const registrationId = String(input.registrationId ?? "").trim();
  const registrationStatus = String(input.registrationStatus ?? "").trim();
  const paymentStatus = String(input.paymentStatus ?? "").trim();
  const statusLabel = [registrationStatus, paymentStatus]
    .filter(Boolean)
    .join(" · ");

  if (input.httpStatus === 202 || input.syncStatus === "queued") {
    return {
      eligible: false,
      reason: "QUEUED",
      message:
        "Your registration is queued pending Google Sheets synchronization. Please click Continue to Payment again shortly to confirm your Registration ID before paying.",
    };
  }

  if (input.httpStatus !== 201) {
    return {
      eligible: false,
      reason: "UNEXPECTED_HTTP_STATUS",
      message:
        "Unable to confirm registration persistence (unexpected server status). Please try again shortly.",
    };
  }

  if (!registrationId) {
    return {
      eligible: false,
      reason: "MISSING_REGISTRATION_ID",
      message:
        "Unable to confirm a valid Registration ID from Google Sheets. Please try again shortly.",
    };
  }

  if (registrationStatus === "Rejected") {
    return {
      eligible: false,
      reason: "REJECTED",
      registrationId,
      statusLabel: statusLabel || "Rejected",
      message:
        "Registration Rejected. Please contact the GENXERAAI administrator for assistance.",
    };
  }

  if (paymentStatus === "Paid") {
    return {
      eligible: false,
      reason: "ALREADY_PAID",
      registrationId,
      statusLabel: statusLabel || "Paid",
      message:
        "Payment for this registration is already marked as Paid. No additional payment is needed.",
    };
  }

  if (paymentStatus === "Pending Verification") {
    return {
      eligible: false,
      reason: "PENDING_VERIFICATION",
      registrationId,
      statusLabel: statusLabel || "Pending Verification",
      message:
        "Your payment receipt is already pending manual verification. Please wait for confirmation.",
    };
  }

  if (paymentStatus === "Refunded") {
    return {
      eligible: false,
      reason: "REFUNDED",
      registrationId,
      statusLabel: statusLabel || "Refunded",
      message:
        "This registration payment has been marked as Refunded. Please contact the GENXERAAI administrator.",
    };
  }

  if (paymentStatus !== "Unpaid") {
    return {
      eligible: false,
      reason: "INVALID_PAYMENT_STATUS",
      registrationId,
      statusLabel: statusLabel || undefined,
      message:
        "This registration is not eligible for payment right now. Please contact admissions.",
    };
  }

  return {
    eligible: true,
    registrationId,
    registrationStatus: registrationStatus || "Pending",
    paymentStatus: "Unpaid",
  };
}
