import { describe, expect, it } from "vitest";

import {
  isGovernedWorkbenchClosureComplete,
  invokeInputForCapability,
} from "./governed-capability-flow";

describe("isGovernedWorkbenchClosureComplete", () => {
  it("accepts explicit reconciled flag", () => {
    expect(isGovernedWorkbenchClosureComplete({ reconciled: true })).toBe(true);
  });

  it("accepts hermes governed complete without top-level reconciled", () => {
    expect(
      isGovernedWorkbenchClosureComplete({
        acknowledged: true,
        governed: { complete: true, reconciliation_state: "reconciled" },
      })
    ).toBe(true);
  });

  it("accepts verified_at with acknowledged", () => {
    expect(
      isGovernedWorkbenchClosureComplete({
        acknowledged: true,
        verification: { state: "reconciled", verified_at: "2026-10-05T00:00:00.000Z" },
      })
    ).toBe(true);
  });

  it("rejects acknowledged-only provider ack", () => {
    expect(
      isGovernedWorkbenchClosureComplete({
        acknowledged: true,
        verification: { state: "provider_acknowledged", verified_at: null },
      })
    ).toBe(false);
  });
});

describe("invokeInputForCapability", () => {
  it("adds industry for Salesforce updates", () => {
    expect(invokeInputForCapability("salesforce.account.update", { source: "test" })).toMatchObject({
      industry: "Renewal",
    });
  });

  it("adds proof message for spine.proof.echo", () => {
    const input = invokeInputForCapability("spine.proof.echo", { source: "slot" });
    expect(String(input.message)).toContain("workbench-live-proof:");
  });
});
