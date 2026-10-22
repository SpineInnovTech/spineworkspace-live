import { describe, expect, it } from "vitest";
import type { WorkbenchProjection } from "@spineworkspace/contracts";

import {
  enhanceAccountProjectionWithAttention,
  focusAccountProjection,
  type AccountAttentionPayload,
} from "./account-projection";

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

describe("enhanceAccountProjectionWithAttention", () => {
  it("enhances primary account entity with live attention health score and ARR", () => {
    const focused = focusAccountProjection(projection(), "acme-corp");
    const attention: AccountAttentionPayload = {
      tenant_id: "iw-customer-zero",
      account: {
        canonical_id: "acme-corp",
        name: "Acme Corporation Global",
        health_score: 92,
        arr_usd: 125000,
        status: "active",
        open_tasks_count: 3,
      },
      signals: [
        {
          signal_id: "sig_renewal_risk_101",
          condition: "renewal_approaching",
          severity: "high",
          lifecycle: "active",
          explanation: "Renewal approaching in 30 days without contract sign-off.",
          work: {
            work_id: "work_renewal_101",
            title: "Executive sponsor outreach",
            status: "in_progress",
            chain_state: "verified",
          },
        },
      ],
      generated_at: "2026-10-22T10:00:00.000Z",
    };

    const enhanced = enhanceAccountProjectionWithAttention(focused, attention);

    expect(enhanced.entities[0].displayName).toBe("Acme Corporation Global");
    expect(enhanced.entities[0].fields?.healthScore).toBe(92);
    expect(enhanced.entities[0].fields?.arrUsd).toBe(125000);
    expect(enhanced.entities[0].fields?.openTasksCount).toBe(3);

    // Signals merged
    expect(enhanced.signals).toHaveLength(1);
    expect(enhanced.signals[0].signalId).toBe("sig_renewal_risk_101");
    expect(enhanced.signals[0].severity).toBe("high");
    expect(enhanced.signals[0].linkedWork?.workId).toBe("work_renewal_101");
    expect(enhanced.signals[0].linkedWork?.chainState).toBe("verified");

    // KPI synthesized
    const healthKpi = enhanced.kpis.find((k) => k.kpiId === "account_health");
    expect(healthKpi).toBeDefined();
    expect(healthKpi?.value).toBe("92/100");
    expect(healthKpi?.status).toBe("healthy");
  });

  it("handles null or missing attention payload gracefully", () => {
    const source = projection();
    expect(enhanceAccountProjectionWithAttention(source, null)).toBe(source);
    expect(enhanceAccountProjectionWithAttention(source, undefined)).toBe(source);
    expect(enhanceAccountProjectionWithAttention(source, { account: null })).toBe(source);
  });
});

