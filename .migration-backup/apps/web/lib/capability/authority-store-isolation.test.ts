import { beforeEach, describe, expect, it, vi } from "vitest";
import type { PreparedPlan } from "./authority-store";

const plan = (tenantId: string, id = "same-plan"): PreparedPlan => ({
  id,
  tenantId,
  workspaceId: `workspace-${tenantId}`,
  actorId: `actor-${tenantId}`,
  capabilityId: "crm.account.update",
  toolCapabilityId: "salesforce.account.update",
  connectionId: `connection-${tenantId}`,
  idempotencyKey: `intent-${tenantId}`,
  normalizedInput: { industry: tenantId },
});
beforeEach(() => vi.resetModules());

describe("Authority store tenant isolation", () => {
  it("never auto-seeds demo plans or decisions", async () => {
    const store = await import("./authority-store");
    expect(await store.getExecutionPlan("wcp-mock-exec-001", "tenant-demo")).toBeNull();
    expect(await store.getGovernanceDecision("dec-mock-exec-001", "tenant-demo")).toBeNull();
  });
  it("requires explicit tenant scope for cached authority", async () => {
    const store = await import("./authority-store");
    await store.saveExecutionPlan(plan("tenant-a"));
    await store.saveGovernanceDecision(
      { id: "decision-a", decision: "approval_required" },
      "tenant-a"
    );
    expect(await store.getExecutionPlan("same-plan")).toBeNull();
    expect(await store.getGovernanceDecision("decision-a")).toBeNull();
  });
  it.each([
    ["tenant-a", "tenant-b"],
    ["tenant-demo", "tenant-a"],
    ["tenant-a", "tenant-demo"],
  ])("does not grant %s plan authority to %s", async (owner, reader) => {
    const store = await import("./authority-store");
    await store.saveExecutionPlan(plan(owner));
    await store.saveGovernanceDecision({ id: "decision-a", decision: "approval_required" }, owner);
    expect(await store.getExecutionPlan("same-plan", reader)).toBeNull();
    expect(await store.getGovernanceDecision("decision-a", reader)).toBeNull();
    expect((await store.getExecutionPlan("same-plan", owner))?.tenantId).toBe(owner);
    expect((await store.getGovernanceDecision("decision-a", owner))?.tenantId).toBe(owner);
  });
  it("keeps identical IDs in two tenant scopes independent", async () => {
    const store = await import("./authority-store");
    await store.saveExecutionPlan(plan("tenant-a"));
    await store.saveExecutionPlan(plan("tenant-b"));
    await store.saveGovernanceDecision(
      { id: "same-decision", decision: "approval_required" },
      "tenant-a"
    );
    await store.saveGovernanceDecision({ id: "same-decision", decision: "denied" }, "tenant-b");
    expect((await store.getExecutionPlan("same-plan", "tenant-a"))?.normalizedInput).toEqual({
      industry: "tenant-a",
    });
    expect((await store.getExecutionPlan("same-plan", "tenant-b"))?.normalizedInput).toEqual({
      industry: "tenant-b",
    });
    expect((await store.getGovernanceDecision("same-decision", "tenant-a"))?.decision).toBe(
      "approval_required"
    );
    expect((await store.getGovernanceDecision("same-decision", "tenant-b"))?.decision).toBe(
      "denied"
    );
  });
  it("rejects an explicitly mismatched decision tenant before caching it", async () => {
    const store = await import("./authority-store");
    await expect(
      store.saveGovernanceDecision(
        { id: "forged", tenantId: "tenant-b", decision: "approval_required" },
        "tenant-a"
      )
    ).rejects.toThrow("tenant");
    expect(await store.getGovernanceDecision("forged", "tenant-a")).toBeNull();
    expect(await store.getGovernanceDecision("forged", "tenant-b")).toBeNull();
  });
});
