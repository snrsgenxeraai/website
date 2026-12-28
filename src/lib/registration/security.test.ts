import assert from "node:assert/strict";
import crypto from "node:crypto";
import { createRequire } from "node:module";
import test from "node:test";

const require = createRequire(import.meta.url);
const {
  createSessionToken,
  evaluateAdminSelfProtection,
  hashPassword,
  verifyPasswordAgainstHash,
  verifySessionToken,
} = require("./admin-crypto.ts") as typeof import("./admin-crypto");

process.env.ADMIN_SESSION_SECRET =
  process.env.ADMIN_SESSION_SECRET ||
  "test-only-session-secret-minimum-24-chars";

test("hashPassword produces independent scrypt hashes and verifies correctly", () => {
  const pw1 = "SuperAdminPass!123";
  const pw2 = "StandardAdminPass!456";
  const h1a = hashPassword(pw1);
  const h1b = hashPassword(pw1);
  const h2 = hashPassword(pw2);

  assert.match(h1a, /^scrypt:[0-9a-f]{32}:[0-9a-f]{128}$/);
  assert.notEqual(h1a, h1b);
  assert.equal(verifyPasswordAgainstHash(pw1, h1a), true);
  assert.equal(verifyPasswordAgainstHash(pw1, h1b), true);
  assert.equal(verifyPasswordAgainstHash(pw2, h2), true);
  assert.equal(verifyPasswordAgainstHash(pw2, h1a), false);
  assert.equal(verifyPasswordAgainstHash(pw1, "plain-not-scrypt"), false);
});

test("createSessionToken and verifySessionToken preserve adminId, email, role, and tokenVersion", () => {
  const token = createSessionToken({
    adminId: "ADM-100001",
    email: "s.n.r.s.genxeraai@gmail.com",
    role: "super_admin",
    tokenVersion: 2,
  });

  const verified = verifySessionToken(token);
  assert.equal(verified.valid, true);
  if (verified.valid) {
    assert.equal(verified.claims.adminId, "ADM-100001");
    assert.equal(verified.claims.email, "s.n.r.s.genxeraai@gmail.com");
    assert.equal(verified.claims.role, "super_admin");
    assert.equal(verified.claims.tokenVersion, 2);
  }
});

test("verifySessionToken rejects legacy tokens missing adminId, role, or tokenVersion", () => {
  const legacyPayload = Buffer.from(
    JSON.stringify({
      email: "s.n.r.s.genxeraai@gmail.com",
      exp: Date.now() + 3600_000,
      nonce: "abcd1234",
    }),
    "utf8"
  ).toString("base64url");
  const sig = crypto
    .createHmac("sha256", process.env.ADMIN_SESSION_SECRET!)
    .update(legacyPayload)
    .digest("base64url");
  const legacyToken = `${legacyPayload}.${sig}`;

  const verified = verifySessionToken(legacyToken);
  assert.equal(verified.valid, false);
});

test("verifySessionToken rejects tampered and expired tokens", () => {
  const validToken = createSessionToken({
    adminId: "ADM-100002",
    email: "immaheshr9999@gmail.com",
    role: "admin",
    tokenVersion: 1,
  });
  const [payload, sig] = validToken.split(".");
  const tampered = `${payload}.${sig.slice(0, -1)}X`;
  assert.equal(verifySessionToken(tampered).valid, false);

  const expiredPayload = Buffer.from(
    JSON.stringify({
      adminId: "ADM-100002",
      email: "immaheshr9999@gmail.com",
      role: "admin",
      tokenVersion: 1,
      exp: Date.now() - 1000,
      nonce: "1234",
    }),
    "utf8"
  ).toString("base64url");
  const expiredSig = crypto
    .createHmac("sha256", process.env.ADMIN_SESSION_SECRET!)
    .update(expiredPayload)
    .digest("base64url");
  assert.equal(verifySessionToken(`${expiredPayload}.${expiredSig}`).valid, false);
});

test("evaluateAdminSelfProtection rejects self-removal, self-deactivation, and self-demotion", () => {
  const selfRem = evaluateAdminSelfProtection({
    actorAdminId: "ADM-001",
    targetAdminId: "ADM-001",
    action: "remove",
  });
  assert.equal(selfRem.allowed, false);
  if (!selfRem.allowed) {
    assert.equal(selfRem.code, "SELF_ACTION_PROTECTED");
    assert.equal(selfRem.reason, "self_removal");
  }

  const selfDeact = evaluateAdminSelfProtection({
    actorAdminId: "ADM-001",
    targetAdminId: "ADM-001",
    action: "update",
    nextStatus: "deactivated",
  });
  assert.equal(selfDeact.allowed, false);
  if (!selfDeact.allowed) {
    assert.equal(selfDeact.code, "SELF_ACTION_PROTECTED");
    assert.equal(selfDeact.reason, "self_deactivation");
  }

  const selfDemote = evaluateAdminSelfProtection({
    actorAdminId: "ADM-001",
    targetAdminId: "ADM-001",
    action: "update",
    nextRole: "admin",
  });
  assert.equal(selfDemote.allowed, false);
  if (!selfDemote.allowed) {
    assert.equal(selfDemote.code, "SELF_ACTION_PROTECTED");
    assert.equal(selfDemote.reason, "self_demotion");
  }

  const otherRemove = evaluateAdminSelfProtection({
    actorAdminId: "ADM-001",
    targetAdminId: "ADM-002",
    action: "remove",
  });
  assert.equal(otherRemove.allowed, true);
});
