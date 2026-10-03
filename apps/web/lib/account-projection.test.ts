import { describe, expect, it } from "vitest";
import type { WorkbenchProjection } from "@spineworkspace/contracts";

import { focusAccountProjection } from "./account-projection";

function projection(): WorkbenchProjection {
  return {
    projectionVersion: "v1",
    workspace: { id: "ws", name: "ws", role: "csm", department: "account-success" },
    route: { kind: "account" },
    context: {
      bundleId: "b",
      generatedAt: "2026-10-03T00:00:00.000Z",
      contentHash: "h",
      freshness: "current",
      coverage: [],
    },
    kpis: [
      {
        kpiId: "renewal_readiness",
        name: "Renewal Readiness",
        value: "Needs attention",
        status: "at_risk",
      },
    ],
    signals: [],
    work: [],
    entities: [
      { entityId: "other", entityType: "account", displayName: "Other Co" },
      { entityId: "acme-corp", entityType: "account", displayName: "Acme Corporation" },
    ],
    evidence: [],
    actions: [],
    approvals: [],
    twin: { recommendationReady: false },
    navigation: [],
  };
}

describe("focusAccountProjection", () => {
  it("moves the requested account to the header without dropping KPIs", () => {
    const focused = focusAccountProjection(projection(), "acme-corp");
    expect(focused.entities[0]?.displayName).toBe("Acme Corporation");
    expect(focused.entities).toHaveLength(2);
    expect(focused.kpis).toEqual(projection().kpis);
  });

  it("leaves the projection unchanged when the account is absent", () => {
    const source = projection();
    expect(focusAccountProjection(source, "missing")).toBe(source);
    expect(focusAccountProjection(source, null)).toBe(source);
  });
});
