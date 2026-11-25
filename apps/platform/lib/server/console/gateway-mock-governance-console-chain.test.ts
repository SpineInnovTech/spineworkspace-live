import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

function fetchRequestUrl(input: RequestInfo | URL): string {
  if (typeof input === "string") return input;
  if (input instanceof URL) return input.href;
  return input.url;
}

vi.mock("server-only", () => ({}));
vi.mock("@/lib/server/session", () => ({
  getGatewaySessionCredential: vi.fn(async () => "customer-zero-local"),
}));

import { readGovernanceConsole } from "./governance";

const MOCK_TRACES_BODY = {
  version: "governance-console.v1",
  scope: {
    tenantId: "tenant-demo",
    workspaceId: "workspace-tenant-demo",
    principalId: "principal-demo",
  },
  view: "traces",
  asOf: "2026-11-25T12:00:00.000Z",
  rows: [
    {
      planId: "xpl_mock_console_1",
      capabilityId: "crm.account.update",
      risk: "high",
      requestedAt: "2026-11-20T12:00:00.000Z",
      correlationId: "corr_mock_console_1",
      policyDecision: "approval_required",
      policySnapshotId: "policy-mock-console",
      outcome: {
        scope: { tenantId: "tenant-demo", workspaceId: "workspace-tenant-demo" },
        execution_plan_id: "xpl_mock_console_1",
        governance_decision_id: "govdec_xpl_mock_console_1",
        plan_hash: "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
        decision: null,
        history: [],
        execution: null,
        complete: false,
      },
    },
  ],
  truncated: false,
  counts: {
    sampleSize: 1,
    policyBlocked: 0,
    awaitingReview: 1,
    approved: 0,
    rejected: 0,
    claimed: 0,
    receipts: 0,
    unreceiptedClaims: 0,
    independentlyVerified: 0,
  },
  fixture: true,
};

const viewer = {
  userId: "principal-demo",
  tenantId: "tenant-demo",
  workspaceId: "workspace-tenant-demo",
  profile: "admin" as const,
  platformOwner: false,
  environment: "development" as const,
  via: "session" as const,
};

const fetchMock = vi.fn<typeof fetch>();

beforeEach(() => {
  vi.stubEnv("IW_GATEWAY_URL", "http://127.0.0.1:8786");
  vi.stubEnv("GATEWAY_URL", "");
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("Console Governance console BFF ↔ mock gateway chain (L)", () => {
  it.each([
    ["traces", "traces"],
    ["audit", "audit"],
    ["executions", "executions"],
    ["observability", "observability"],
    ["activity", "activity"],
  ] as const)("readGovernanceConsole accepts mock gateway %s envelope", async (view, expectedView) => {
    fetchMock.mockImplementation(async (input) => {
      expect(fetchRequestUrl(input)).toBe(
        `http://127.0.0.1:8786/api/v1/governance-console/${view}`
      );
      return Response.json({ ...MOCK_TRACES_BODY, view: expectedView });
    });

    const result = await readGovernanceConsole(viewer, view);
    expect(result.state).toBe("ready");
    if (result.state !== "ready") return;
    expect(result.data.view).toBe(expectedView);
    expect(result.data.rows[0]).toMatchObject({
      planId: "xpl_mock_console_1",
      capabilityId: "crm.account.update",
      correlationId: "corr_mock_console_1",
    });
  });
});