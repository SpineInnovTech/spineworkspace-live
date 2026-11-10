import { expect, it } from "vitest";
import { parseApprovalOutcome, parseApprovalWorkResumption, reviewableActionInput } from "./approval-workflow";

const expected = { tenantId: "tenant", workspaceId: "workspace", planId: "xpl_test", planHash: "a".repeat(64) };
const outcome = { scope: expected, execution_plan_id: expected.planId, governance_decision_id: "gvd_test", plan_hash: expected.planHash,
  decision: null, history: [], execution: null, complete: false };
it("rebuilds the outcome without credentials and requires exact authority", () => {
  expect(parseApprovalOutcome({ ...outcome, approval_token: "private" }, expected)).toEqual({ ...outcome, scope: { tenantId: expected.tenantId, workspaceId: expected.workspaceId } });
  for (const changed of [{ complete: true }, { plan_hash: "b".repeat(64) }, { scope: { ...expected, workspaceId: "other" } }, { decision: undefined }])
    expect(parseApprovalOutcome({ ...outcome, ...changed }, expected)).toBeNull();
});
it("does not accept a completion receipt that lacks independently observed effects", () => {
  const receipt = { id: "r1", state: "reconciled", reconciled_at: "2026-11-10T00:01:00Z", expected_effect_count: 1, matched_effect_count: 1, independent_readback_count: 0, verified: true };
  expect(parseApprovalOutcome({ ...outcome, complete: true, execution: { id: "e1", claimed_at: "2026-11-10T00:00:00Z", receipt } }, expected)).toBeNull();
});
it("never substitutes redacted or truncated payloads for full input review", () => {
  expect(reviewableActionInput({ accountId: "test", fields: { name: "Reviewed", employees: 3, active: false, next: null } })).toBeDefined();
  for (const input of [{ token: "secret" }, { nested: { authorization: "value" } }, { body: "Bearer abcdefghijklmno" }, { body: "x".repeat(8_001) }, { value: NaN }, { body: Array.from({ length: 600 }, () => 1) }])
    expect(reviewableActionInput(input)).toBeUndefined();
});
it("does not restore foreign Work or claim continuity is ready before independent execution verification", () => {
  const scope = { ...expected, actorId: "actor", workId: "work" };
  const resumption = { scope, planId: expected.planId, planHash: expected.planHash,
    work: { id: "work", title: "Continue work", state: "active" }, outcome: { ...outcome, work_id: "work" },
    continuity: { state: "pending", runId: null } };
  expect(parseApprovalWorkResumption(resumption, scope)).toMatchObject({ work: { id: "work" }, continuity: { state: "pending" } });
  for (const change of [{ scope: { ...scope, actorId: "other" } }, { work: { ...resumption.work, id: "other" } }, { continuity: { state: "ready", runId: "run" } }])
    expect(parseApprovalWorkResumption({ ...resumption, ...change }, scope)).toBeNull();
});
