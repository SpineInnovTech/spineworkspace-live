import { test } from "node:test";
import assert from "node:assert/strict";
import { generateKeyPairSync } from "node:crypto";
import { checkApproval, fingerprint, rawPublicKey, signApproval, template } from "./membership-recovery.mjs";

const filled = () => ({
  ...template(new Date(Date.now() - 60_000)),
  principalId: "4b1d7e2a-0000-4000-8000-000000000001",
  email: "founder@example.test",
  grants: [{ tenantId: "tenant-a", role: "owner" }],
  legacyOwners: [{ tenantId: "tenant-a", principalId: "U3KpLegacy", reason: "Descope retired" }],
  approvedBy: "Founder",
});

test("an approval signed by the tool verifies the way the Tenants service verifies it", async () => {
  const { privateKey, publicKey } = generateKeyPairSync("ed25519");
  const line = signApproval(privateKey, filled());
  const [approval, signature] = line.split(".");
  const raw = rawPublicKey(publicKey);
  assert.equal(raw.length, 32);
  const key = await crypto.subtle.importKey("raw", raw, { name: "Ed25519" }, false, ["verify"]);
  const message = Buffer.from(approval, "base64url");
  assert.equal(await crypto.subtle.verify({ name: "Ed25519" }, key, Buffer.from(signature, "base64url"), message), true);
  assert.deepEqual(JSON.parse(message.toString("utf8")).grants, [{ tenantId: "tenant-a", role: "owner" }]);
  assert.match(fingerprint(raw), /^[0-9a-f]{16}$/);
});

test("the tool refuses approvals the service would refuse", () => {
  assert.deepEqual(checkApproval(filled()), []);
  assert.ok(checkApproval({ ...filled(), extra: 1 }).length);
  assert.ok(checkApproval({ ...filled(), email: "Founder@Example.test" }).length);
  assert.ok(checkApproval({ ...filled(), legacyOwners: [] }).length);
  assert.ok(checkApproval({ ...filled(), expiresAt: new Date(Date.now() + 48 * 3600_000).toISOString() }).length);
  assert.ok(checkApproval({ ...filled(), grants: [{ tenantId: "tenant-a", role: "superuser" }] }).length);
  assert.ok(checkApproval({ ...filled(), legacyOwners: [{ tenantId: "tenant-a", principalId: filled().principalId, reason: "x" }] }).length);
  assert.ok(checkApproval(template()).length, "an unfilled template is refused");
});
