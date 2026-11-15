// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { AccountWorkbenchResult } from "@/lib/account-workbench";

vi.mock("next/headers", () => ({
  headers: vi.fn(async () => new Headers({ host: "app.spineworkspace.com" })),
}));

vi.mock("@/lib/account-workbench", () => ({
  compileAccountWorkbench: vi.fn(),
}));

import { compileAccountWorkbench } from "@/lib/account-workbench";
import Account360Page from "./page";

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

const readyResult: AccountWorkbenchResult = {
  status: "ready",
  projection: {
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
  } as never,
};

describe("Account360Page", () => {
  it("renders the server-compiled account projection", async () => {
    vi.mocked(compileAccountWorkbench).mockResolvedValue(readyResult);

    const page = await Account360Page({ params: Promise.resolve({ accountId: "acme-corp" }) });
    render(page);

    expect(screen.getByRole("heading", { name: "Acme Corporation" })).toBeTruthy();
    expect(compileAccountWorkbench).toHaveBeenCalledWith(
      "acme-corp",
      expect.any(Headers)
    );
  });

  it("surfaces a tenant/role denial from the server compile step", async () => {
    vi.mocked(compileAccountWorkbench).mockResolvedValue({
      status: "forbidden",
      message: "The server projection profile is not permitted.",
    });

    const page = await Account360Page({ params: Promise.resolve({ accountId: "acme-corp" }) });
    render(page);

    expect(screen.getByRole("status", { name: "Access denied" })).toBeTruthy();
    expect(screen.getByText("The server projection profile is not permitted.")).toBeTruthy();
  });
});
