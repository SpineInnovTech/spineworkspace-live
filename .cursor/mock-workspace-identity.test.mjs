import { test } from "node:test";
import assert from "node:assert/strict";
import { fixtureIdentity, updateFixtureProfile } from "./mock-workspace-identity.mjs";

test("unknown, missing, expired and denied sessions do not receive a fixture identity", () => {
  for (const value of [undefined, "", "Bearer arbitrary", "Bearer denied-token", "Bearer fixture-expired-1"]) assert.equal(fixtureIdentity(value), null);
});
test("new profile persists per session and cannot change another session", () => {
  const first = fixtureIdentity("Bearer fixture-new-a");
  const second = fixtureIdentity("Bearer fixture-new-b");
  assert.equal(first.work_profile, null);
  assert.equal(updateFixtureProfile(first, { work_profile: { role: "finance" } }).status, 200);
  assert.equal(fixtureIdentity("Bearer fixture-new-a").work_profile.role, "finance");
  assert.equal(second.work_profile, null);
});
test("all canonical solution roles exist without granting a restricted fixture another role", () => {
  const all = fixtureIdentity("Bearer fixture-new-c");
  for (const role of ["cs-manager", "tam", "sales-rep", "revops", "marketing", "content", "service", "support", "engineering", "finance", "hr", "legal", "founder"]) {
    assert.equal(updateFixtureProfile(all, { work_profile: { role } }).status, 200);
  }
  const restricted = fixtureIdentity("Bearer fixture-restricted-a");
  assert.equal(updateFixtureProfile(restricted, { work_profile: { role: "finance" } }).status, 403);
  assert.equal(restricted.work_profile.role, "sales-rep");
});
test("governed token is accepted only by exact fixture token and keeps execution identity", () => {
  const identity = fixtureIdentity("Bearer fixture-governed-jwt", "fixture-governed-jwt");
  assert.equal(identity.user.id, "act_rep");
  assert.equal(identity.tenant_id, "tenant-a");
  assert.equal(identity.workspace_id, "wsp_tenant-a");
  assert.equal(fixtureIdentity("Bearer fixture-governed-other", "fixture-governed-jwt"), null);
});
test("missing and ambiguous membership cannot save profiles", () => {
  for (const token of ["fixture-missing-a", "fixture-multi-a"]) assert.equal(updateFixtureProfile(fixtureIdentity(`Bearer ${token}`), { work_profile: { role: "founder" } }).status, 409);
});
