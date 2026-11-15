// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import type { WorkbenchProjection } from "@spineworkspace/contracts";

import { AccountDeepLink } from "./account-deep-link";

afterEach(() => {
  cleanup();
});

const projection = {
  projectionVersion: "v1",
  workspace: { id: "ws", name: "ws", role: "csm", department: "account-success" },
  route: { kind: "account", entityRef: "acme-corp" },
  context: {
    bundleId: "b",
    generatedAt: "2026-10-03T00:00:00.000Z",
    contentHash: "h",
    freshness: "current",
    coverage: [],
    projectionCoverage: {
      projectionId: "account-360",
      eligibility: "READY",
      displayLabel: "Account 360",
      requiredContextDomains: ["customer", "commercial", "support", "communications", "work"],
      supportingContextDomains: ["product_usage", "outcomes"],
      satisfiedDomains: ["customer", "commercial", "support", "communications", "work"],
      missingRequiredDomains: [],
      missingSupportingDomains: ["product_usage", "outcomes"],
      coverage: 1,
      confidence: 0.7,
      reason: "All required context domains are substantiated.",
      claimSubstantiated: true,
    },
    entitySynthesis: {
      storyReady: true,
      stage: "optimization",
      bindingCoverage: 1,
      blockers: [],
    },
  },
  kpis: [],
  signals: [],
  work: [],
  entities: [{ entityId: "acme-corp", entityType: "account", displayName: "Acme Corporation" }],
  evidence: [],
  actions: [],
  approvals: [],
  twin: { recommendationReady: false },
  navigation: [],
} as WorkbenchProjection;

describe("AccountDeepLink", () => {
  it("shows the gateway denial in the first render", () => {
    render(
      <AccountDeepLink
        accountId="acme-corp"
        initial={{
          status: "forbidden",
          message: "The server projection profile is not permitted.",
        }}
      />
    );
    expect(screen.getByRole("status", { name: "Access denied" })).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Access denied" })).toBeTruthy();
    expect(screen.getByText("The server projection profile is not permitted.")).toBeTruthy();
    expect(screen.queryByText("Loading account…")).toBeNull();
  });

  it("shows the compiled account without a loading state", () => {
    render(<AccountDeepLink accountId="acme-corp" initial={{ status: "ready", projection }} />);
    expect(screen.getByRole("heading", { name: "Acme Corporation" })).toBeTruthy();
    expect(screen.queryByText("Loading account…")).toBeNull();
  });
});
