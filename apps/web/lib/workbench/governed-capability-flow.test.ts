import { describe, expect, it } from "vitest";

import {
  isGovernedWorkbenchClosureComplete,
  invokeInputForCapability,
  resolveCapabilityAgainstManifest,
  resolveRegisteredCapability,
  validateAndConstructCapabilityInput,
  doesCapabilityMutateEntityStatusToApproved,
  isCanaryCapability,
  type ActivatedCapabilityDescriptor,
} from "./governed-capability-flow";

describe("isGovernedWorkbenchClosureComplete", () => {
  it.each([
    { reconciled: false },
    { reconciled: false, status: "reconciled" },
    { status: "verification_pending" },
    { status: "reconciliation_pending" },
    { status: "reconciliation_failed" },
    { status: "verification_pending", reconciled: true },
  ])("preserves canonical non-completion despite nested provider verification: %j", (closure) => {
    expect(isGovernedWorkbenchClosureComplete({
      acknowledged: true,
      ...closure,
      verification: { state: "reconciled", verified_at: "2026-10-27T12:00:00.000Z" },
      governed: { complete: true, reconciliation_state: "promoted" },
    })).toBe(false);
  });

  it("status=executed → false (execution ≠ verified effect)", () => {
    expect(
      isGovernedWorkbenchClosureComplete({
        status: "executed",
        acknowledged: true,
      })
    ).toBe(false);
  });

  it("acknowledged=true alone → false", () => {
    expect(isGovernedWorkbenchClosureComplete({ acknowledged: true })).toBe(false);
  });

  it("governed.complete=true with pending reconciliation → false", () => {
    expect(
      isGovernedWorkbenchClosureComplete({
        acknowledged: true,
        governed: { complete: true, reconciliation_state: "verification_pending" },
      })
    ).toBe(false);
  });

  it("verification_pending → false", () => {
    expect(
      isGovernedWorkbenchClosureComplete({
        acknowledged: true,
        status: "verification_pending",
        verification: { state: "verification_pending" },
      })
    ).toBe(false);
  });

  it("divergent → false", () => {
    expect(
      isGovernedWorkbenchClosureComplete({
        acknowledged: true,
        status: "divergent",
        verification: { state: "reconciliation_failed" },
      })
    ).toBe(false);
  });

  it("reconciled → true", () => {
    expect(
      isGovernedWorkbenchClosureComplete({
        status: "reconciled",
        reconciled: true,
      })
    ).toBe(true);
  });

  it("provider promotion alone does not establish canonical completion", () => {
    expect(
      isGovernedWorkbenchClosureComplete({
        verification: { state: "promoted", verified_at: "2026-10-05T00:00:00.000Z" },
      })
    ).toBe(false);
  });

  it("provider verification alone does not establish canonical completion", () => {
    expect(
      isGovernedWorkbenchClosureComplete({
        acknowledged: true,
        verification: { state: "reconciled", verified_at: "2026-10-05T00:00:00.000Z" },
      })
    ).toBe(false);
  });

  it("Hermes reconciliation alone does not establish canonical completion", () => {
    expect(
      isGovernedWorkbenchClosureComplete({
        acknowledged: true,
        governed: { complete: true, reconciliation_state: "reconciled" },
      })
    ).toBe(false);
  });

  it("does not certify an explicitly incomplete governed receipt", () => {
    expect(isGovernedWorkbenchClosureComplete({
      reconciled: true, status: "reconciled",
      governed: { complete: false, reconciliation_state: "reconciled" },
    })).toBe(false);
  });

  it("accepts explicit canonical promotion", () => {
    expect(isGovernedWorkbenchClosureComplete({ status: "promoted" })).toBe(true);
  });

  it("Hermes complete alone without reconciled/promoted state → false", () => {
    expect(
      isGovernedWorkbenchClosureComplete({
        acknowledged: true,
        governed: { complete: true, reconciliation_state: "provider_acknowledged" },
      })
    ).toBe(false);
  });

  it("rejects acknowledged-only provider ack without verified_at", () => {
    expect(
      isGovernedWorkbenchClosureComplete({
        acknowledged: true,
        verification: { state: "provider_acknowledged", verified_at: null },
      })
    ).toBe(false);
  });
});

describe("invokeInputForCapability", () => {
  it("preserves explicitly provided input without inventing synthetic defaults", () => {
    const input = invokeInputForCapability("salesforce.account.update", { name: "Acme Corp" });
    expect(input).toMatchObject({ name: "Acme Corp" });
    // Ensures synthetic 'Renewal' is NOT invented
    expect(input.industry).toBeUndefined();
  });

  it("handles canary probe message for spine.proof.echo", () => {
    const input = invokeInputForCapability("spine.proof.echo", { source: "slot" });
    expect(input.message).toBe("proof-canary");

    const custom = invokeInputForCapability("spine.proof.echo", { message: "workbench-live-proof:123" });
    expect(custom.message).toBe("workbench-live-proof:123");
  });
});

describe("resolveCapabilityAgainstManifest", () => {
  const sampleManifest: ActivatedCapabilityDescriptor[] = [
    {
      id: "hubspot.account.update",
      title: "Update HubSpot Account",
      category: "crm",
      provider: "hubspot",
    },
    {
      id: "slack.message.send",
      title: "Send Slack Notification",
      category: "communication",
      provider: "slack",
    },
    {
      id: "finance.invoice.approve",
      title: "Approve Invoice",
      category: "finance",
      provider: "stripe",
    },
  ];

  it("resolves direct capability ID present in manifest", () => {
    const resolved = resolveCapabilityAgainstManifest("slack.message.send", sampleManifest);
    expect(resolved).not.toBeNull();
    expect(resolved?.id).toBe("slack.message.send");
  });

  it("resolves provider-agnostic CRM intent to the tenant's activated provider (HubSpot)", () => {
    const resolved = resolveCapabilityAgainstManifest("crm.account.update", sampleManifest);
    expect(resolved).not.toBeNull();
    expect(resolved?.id).toBe("hubspot.account.update");
    expect(resolved?.provider).toBe("hubspot");
  });

  it("fails closed when capability is not activated in tenant manifest", () => {
    const resolved = resolveCapabilityAgainstManifest("gmail.message.send", sampleManifest);
    expect(resolved).toBeNull();
  });

  it("fails closed when manifest is empty or ID is invalid", () => {
    expect(resolveCapabilityAgainstManifest(null, sampleManifest)).toBeNull();
    expect(resolveCapabilityAgainstManifest("slack.message.send", [])).toBeNull();
  });

  it("resolveRegisteredCapability delegates to manifest when provided", () => {
    expect(resolveRegisteredCapability("crm.account.update", sampleManifest)).toBe("hubspot.account.update");
    expect(resolveRegisteredCapability("unknown.action", sampleManifest)).toBeNull();
  });
});

describe("validateAndConstructCapabilityInput", () => {
  it("fails closed with explicit error when required fields are missing (no invented defaults)", () => {
    const result = validateAndConstructCapabilityInput(
      "slack.message.send",
      { id: "entity-123" }, // No channel or text provided
      {}
    );
    expect(result.valid).toBe(false);
    expect(result.errors.length).toBeGreaterThan(0);
    expect(result.errors.some((e) => e.includes("Channel is required"))).toBe(true);
    expect(result.errors.some((e) => e.includes("Message is required"))).toBe(true);
    expect(result.input?.channel).toBeUndefined();
  });

  it("constructs valid payload when required parameters are provided", () => {
    const result = validateAndConstructCapabilityInput(
      "slack.message.send",
      { id: "entity-123" },
      { channel: "#ops-alerts", text: "Deployment status ok" }
    );
    expect(result.valid).toBe(true);
    expect(result.errors).toHaveLength(0);
    expect(result.input).toEqual({
      channel: "#ops-alerts",
      text: "Deployment status ok",
    });
  });

  it("validates email fields and prevents invalid emails without invented fallback", () => {
    const result = validateAndConstructCapabilityInput(
      "gmail.message.send",
      {},
      { to: "not-an-email", subject: "Test", body: "Hello" }
    );
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.includes("email address"))).toBe(true);
  });

  it("fails closed for update capability when zero fields are supplied", () => {
    const result = validateAndConstructCapabilityInput(
      "crm.account.update",
      {},
      {}
    );
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.includes("requires at least one field to update"))).toBe(true);
  });
});

describe("doesCapabilityMutateEntityStatusToApproved", () => {
  it("canary probe (spine.proof.echo) NEVER mutates business status to Approved", () => {
    expect(isCanaryCapability("spine.proof.echo")).toBe(true);
    expect(doesCapabilityMutateEntityStatusToApproved("spine.proof.echo", "finance", "invoice")).toBe(false);
    expect(doesCapabilityMutateEntityStatusToApproved("spine.proof.echo", "founderops", "decision")).toBe(false);
  });

  it("external side effects (slack, jira, calendar) NEVER mutate business status to Approved", () => {
    expect(doesCapabilityMutateEntityStatusToApproved("slack.message.send", "finance", "invoice")).toBe(false);
    expect(doesCapabilityMutateEntityStatusToApproved("jira.issue.create", "support", "ticket")).toBe(false);
    expect(doesCapabilityMutateEntityStatusToApproved("google-calendar.event.create", "sales", "opportunity")).toBe(false);
  });

  it("crm.account.update / salesforce.account.update does NOT mark an invoice as Approved", () => {
    expect(doesCapabilityMutateEntityStatusToApproved("crm.account.update", "finance", "invoice")).toBe(false);
    expect(doesCapabilityMutateEntityStatusToApproved("salesforce.account.update", "finance", "invoice")).toBe(false);
  });

  it("crm.account.update mutates status only when target entity is an account", () => {
    expect(doesCapabilityMutateEntityStatusToApproved("crm.account.update", "account-success", "account")).toBe(true);
    expect(doesCapabilityMutateEntityStatusToApproved("salesforce.account.update", "crm", "customer")).toBe(true);
  });

  it("invoice approval mutates status for invoices but NOT for decisions or founderops", () => {
    expect(doesCapabilityMutateEntityStatusToApproved("finance.invoice.approve", "finance", "invoice")).toBe(true);
    expect(doesCapabilityMutateEntityStatusToApproved("finance.invoice.approve", "founderops", "decision")).toBe(false);
  });

  it("decision approval mutates status for founderops decisions but NOT for invoices", () => {
    expect(doesCapabilityMutateEntityStatusToApproved("founderops.decision.approve", "founderops", "decision")).toBe(true);
    expect(doesCapabilityMutateEntityStatusToApproved("founderops.decision.approve", "finance", "invoice")).toBe(false);
  });
});
