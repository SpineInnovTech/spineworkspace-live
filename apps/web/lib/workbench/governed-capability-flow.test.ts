import { describe, expect, it } from "vitest";

import {
  isGovernedWorkbenchClosureComplete,
  invokeInputForCapability,
} from "./governed-capability-flow";

describe("isGovernedWorkbenchClosureComplete", () => {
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

  it("promoted → true", () => {
    expect(
      isGovernedWorkbenchClosureComplete({
        verification: { state: "promoted", verified_at: "2026-10-05T00:00:00.000Z" },
      })
    ).toBe(true);
  });

  it("verified_at + reconciled verification → true", () => {
    expect(
      isGovernedWorkbenchClosureComplete({
        acknowledged: true,
        verification: { state: "reconciled", verified_at: "2026-10-05T00:00:00.000Z" },
      })
    ).toBe(true);
  });

  it("Hermes reconciliation_state reconciled → true (complete is informational only)", () => {
    expect(
      isGovernedWorkbenchClosureComplete({
        acknowledged: true,
        governed: { complete: true, reconciliation_state: "reconciled" },
      })
    ).toBe(true);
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
