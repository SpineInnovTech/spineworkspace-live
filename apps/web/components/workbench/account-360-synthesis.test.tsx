// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import type { WorkbenchProjection } from "@spineworkspace/contracts";

import { Account360View } from "./account-360";

afterEach(() => cleanup());

function immatureProjection(): WorkbenchProjection {
  return {
    projectionVersion: "v1",
    context: {
      bundleId: "b1",
      generatedAt: "2026-10-06T00:00:00.000Z",
      contentHash: "h1",
      freshness: "partial",
      coverage: [
        { domain: "crm", coverage: "met" },
        { domain: "support", coverage: "met" },
        { domain: "billing", coverage: "unmet" },
      ],
      projectionCoverage: {
        projectionId: "account-360",
        eligibility: "PARTIAL",
        displayLabel: "Account Context",
        requiredContextDomains: ["customer", "commercial", "support", "communications", "work"],
        supportingContextDomains: ["product_usage", "outcomes"],
        satisfiedDomains: ["customer", "support"],
        missingRequiredDomains: ["commercial", "communications", "work"],
        missingSupportingDomains: ["product_usage", "outcomes"],
        coverage: 0.4,
        confidence: 0.25,
        reason: "Account 360 is partial. Missing required domains: commercial, communications, work.",
        claimSubstantiated: false,
      },
      entitySynthesis: {
        storyReady: false,
        stage: "diagnosis",
        bindingCoverage: 0.4,
        blockers: [
          {
            code: "billing_source_missing",
            message: "Billing source not connected",
            remediationHref: "/platform/integration-manager",
          },
        ],
      },
    },
    entities: [{ entityId: "a1", entityType: "account", displayName: "Acme Corp" }],
    kpis: [
      {
        kpiId: "should_not_show",
        name: "Fabricated KPI",
        value: "99",
        status: "healthy",
      },
    ],
    signals: [],
    work: [],
    evidence: [],
    actions: [],
    approvals: [],
    twin: {},
  } as WorkbenchProjection;
}

describe("Account360View maturation gate", () => {
  it("shows building context without KPI strip when storyReady is false", () => {
    render(<Account360View projection={immatureProjection()} />);
    expect(screen.getByTestId("entity-synthesis-readiness")).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Account Context" })).toBeTruthy();
    expect(screen.getByText("Billing source not connected")).toBeTruthy();
    expect(screen.getByTestId("binding-coverage-pct").textContent).toContain("40");
    expect(screen.queryByTestId("kpi-strip")).toBeNull();
    expect(screen.queryByTestId("kpi-card-should_not_show")).toBeNull();
  });
});
