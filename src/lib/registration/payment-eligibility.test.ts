import assert from "node:assert/strict";
import test from "node:test";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { evaluateEnrollPaymentEligibility } = require("./payment-eligibility.ts") as typeof import("./payment-eligibility");

test("Pending + Unpaid + valid registrationId is eligible for QR", () => {
  const res = evaluateEnrollPaymentEligibility({
    httpStatus: 201,
    syncStatus: "synced",
    registrationId: "SNRS-GXA-2026-TEST01",
    registrationStatus: "Pending",
    paymentStatus: "Unpaid",
  });
  assert.equal(res.eligible, true);
  if (res.eligible) {
    assert.equal(res.registrationId, "SNRS-GXA-2026-TEST01");
    assert.equal(res.registrationStatus, "Pending");
    assert.equal(res.paymentStatus, "Unpaid");
  }
});

test("Approved + explicitly Unpaid + valid registrationId is eligible for QR", () => {
  const res = evaluateEnrollPaymentEligibility({
    httpStatus: 201,
    syncStatus: "synced",
    registrationId: "SNRS-GXA-2026-TEST02",
    registrationStatus: "Approved",
    paymentStatus: "Unpaid",
  });
  assert.equal(res.eligible, true);
});

test("Paid registration blocks QR and preserves Registration ID", () => {
  const res = evaluateEnrollPaymentEligibility({
    httpStatus: 201,
    syncStatus: "synced",
    registrationId: "SNRS-GXA-2026-PAID01",
    registrationStatus: "Approved",
    paymentStatus: "Paid",
  });
  assert.equal(res.eligible, false);
  if (!res.eligible) {
    assert.equal(res.reason, "ALREADY_PAID");
    assert.equal(res.registrationId, "SNRS-GXA-2026-PAID01");
  }
});

test("Pending Verification payment status blocks QR", () => {
  const res = evaluateEnrollPaymentEligibility({
    httpStatus: 201,
    syncStatus: "synced",
    registrationId: "SNRS-GXA-2026-PV0001",
    registrationStatus: "Pending",
    paymentStatus: "Pending Verification",
  });
  assert.equal(res.eligible, false);
  if (!res.eligible) {
    assert.equal(res.reason, "PENDING_VERIFICATION");
    assert.equal(res.registrationId, "SNRS-GXA-2026-PV0001");
  }
});

test("Refunded payment status blocks QR", () => {
  const res = evaluateEnrollPaymentEligibility({
    httpStatus: 201,
    syncStatus: "synced",
    registrationId: "SNRS-GXA-2026-REF001",
    registrationStatus: "Pending",
    paymentStatus: "Refunded",
  });
  assert.equal(res.eligible, false);
  if (!res.eligible) {
    assert.equal(res.reason, "REFUNDED");
    assert.equal(res.registrationId, "SNRS-GXA-2026-REF001");
  }
});

test("Rejected registration blocks QR even if Unpaid", () => {
  const res = evaluateEnrollPaymentEligibility({
    httpStatus: 201,
    syncStatus: "synced",
    registrationId: "SNRS-GXA-2026-REJ001",
    registrationStatus: "Rejected",
    paymentStatus: "Unpaid",
  });
  assert.equal(res.eligible, false);
  if (!res.eligible) {
    assert.equal(res.reason, "REJECTED");
    assert.equal(res.registrationId, "SNRS-GXA-2026-REJ001");
    assert.match(res.message, /Registration Rejected/i);
  }
});

test("HTTP 202 queued blocks QR", () => {
  const res = evaluateEnrollPaymentEligibility({
    httpStatus: 202,
    syncStatus: "queued",
    registrationStatus: "Pending",
    paymentStatus: "Unpaid",
  });
  assert.equal(res.eligible, false);
  if (!res.eligible) {
    assert.equal(res.reason, "QUEUED");
  }
});

test("Missing registrationId blocks QR", () => {
  const res = evaluateEnrollPaymentEligibility({
    httpStatus: 201,
    syncStatus: "synced",
    registrationId: "",
    registrationStatus: "Pending",
    paymentStatus: "Unpaid",
  });
  assert.equal(res.eligible, false);
  if (!res.eligible) {
    assert.equal(res.reason, "MISSING_REGISTRATION_ID");
  }
});

test("Approved without explicit Unpaid status blocks QR", () => {
  const res = evaluateEnrollPaymentEligibility({
    httpStatus: 201,
    syncStatus: "synced",
    registrationId: "SNRS-GXA-2026-APP001",
    registrationStatus: "Approved",
    paymentStatus: "",
  });
  assert.equal(res.eligible, false);
  if (!res.eligible) {
    assert.equal(res.reason, "INVALID_PAYMENT_STATUS");
  }
});

test("HTTP 200 with valid registrationId and Unpaid blocks QR", () => {
  const res = evaluateEnrollPaymentEligibility({
    httpStatus: 200,
    syncStatus: "synced",
    registrationId: "SNRS-GXA-2026-HTTP200",
    registrationStatus: "Pending",
    paymentStatus: "Unpaid",
  });
  assert.equal(res.eligible, false);
  if (!res.eligible) {
    assert.equal(res.reason, "UNEXPECTED_HTTP_STATUS");
  }
});

test("Unexpected 2xx (204) and non-2xx (500) statuses block QR", () => {
  for (const status of [204, 206, 400, 500]) {
    const res = evaluateEnrollPaymentEligibility({
      httpStatus: status,
      syncStatus: "synced",
      registrationId: "SNRS-GXA-2026-UNEXP",
      registrationStatus: "Pending",
      paymentStatus: "Unpaid",
    });
    assert.equal(res.eligible, false);
    if (!res.eligible) {
      assert.equal(res.reason, "UNEXPECTED_HTTP_STATUS");
    }
  }
});
