import { describe, expect, it } from "vitest";

import { parseInboxAction } from "./inbox-action";

const accountAction = {
  capability_id: "crm.account.update",
  input: { accountId: "acc-7", fields: { renewalAmount: 0, followUpRequired: false } },
  expected_effects: [{
    description: "Update the reviewed account fields",
    targetId: "acc-7",
    assertions: { renewalAmount: 0, followUpRequired: false },
  }],
  connection_id: "connection-2",
  preferred_provider: "salesforce",
  work_id: "work-actual-7",
  entity_id: "acc-7",
  entity_type: "account",
  idempotency_key: "proposal-7:version-2",
  correlation_id: "correlation-7",
  evidence: [{ id: "evidence-7", kind: "email", capturedAt: "2026-10-27T12:00:00Z", summary: "Reviewed terms", uri: "spine://evidence/7" }],
};

describe("parseInboxAction", () => {
  it("preserves the exact reviewed capability, inputs, provenance and retry identity", () => {
    expect(parseInboxAction(accountAction)).toEqual(accountAction);
  });

  it("does not invent missing optional IDs, evidence or provider bindings", () => {
    const minimal = {
      capability_id: "finance.invoice.approve",
      idempotency_key: "proposal-invoice-3:v1",
      input: { invoiceId: "invoice-3", amount: 0, notify: false },
      expected_effects: [{ description: "Approve the reviewed invoice" }],
    };
    expect(parseInboxAction(minimal)).toEqual(minimal);
  });

  it("does not forward authority fields outside the canonical intent contract", () => {
    expect(parseInboxAction({ ...accountAction, approval_token: "not-authority", tenant_id: "other", roles: ["owner"] })).toEqual(accountAction);
  });

  it.each([
    undefined, null, "Send a reply", [],
    { proposedAction: "Tag with Follow-up" },
    { governance_prepare: accountAction },
    { prepare_body: { capabilities: ["crm.account.update", "email.send"], action: { params: {} } } },
  ])("does not derive execution from absent, textual or another protocol's action (%j)", (value) => {
    expect(parseInboxAction(value)).toBeNull();
  });

  it.each([
    { capability_id: "  " },
    { capability_id: 1 },
    { idempotency_key: undefined },
    { idempotency_key: "" },
    { idempotency_key: "   " },
    { input: undefined },
    { input: null },
    { input: [] },
    { input: new Date("2026-10-27") },
    { expected_effects: [] },
    { expected_effects: [null] },
    { expected_effects: [{ description: "  " }] },
    { expected_effects: [{ description: "Update", targetId: 7 }] },
    { expected_effects: [{ description: "Update", assertions: [] }] },
    { expected_effects: [{ description: "Update", assertions: null }] },
  ])("rejects malformed required action data (%j)", (override) => {
    expect(parseInboxAction({ ...accountAction, ...override })).toBeNull();
  });

  it.each([
    "connection_id", "preferred_provider", "work_id", "entity_id", "entity_type",
    "idempotency_key", "correlation_id",
  ])("rejects a malformed optional %s instead of silently dropping it", (key) => {
    expect(parseInboxAction({ ...accountAction, [key]: 42 })).toBeNull();
    expect(parseInboxAction({ ...accountAction, [key]: null })).toBeNull();
  });

  it.each([
    null, {}, [null],
    [{ id: "e-1", kind: "email" }],
    [{ id: "", kind: "email", capturedAt: "2026-10-27" }],
    [{ id: "e-1", kind: "email", capturedAt: "2026-10-27", summary: 1 }],
    [{ id: "e-1", kind: "email", capturedAt: "2026-10-27", uri: {} }],
  ])("rejects malformed evidence instead of producing an executable intent (%j)", (evidence) => {
    expect(parseInboxAction({ ...accountAction, evidence })).toBeNull();
  });
});
