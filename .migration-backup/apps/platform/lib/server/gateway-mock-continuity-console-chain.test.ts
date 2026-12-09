import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { BOARD_SCOPE_HEADER, boardScopeKey } from "@/lib/board-scope";

const { resolveActor, getGatewaySessionCredential } = vi.hoisted(() => ({
  resolveActor: vi.fn(),
  getGatewaySessionCredential: vi.fn(),
}));

vi.mock("@/lib/server/session", () => ({ resolveActor, getGatewaySessionCredential }));
vi.mock("server-only", () => ({}));

import { GET } from "@/app/api/v1/continuity-console/route";

const actor = {
  userId: "principal-demo",
  tenantId: "tenant-demo",
  workspaceId: "workspace-tenant-demo",
  profile: "admin",
  via: "session",
} as const;

const GATEWAY_EVIDENCE = {
  version: "continuity-console.v1",
  scope: {
    tenantId: actor.tenantId,
    workspaceId: actor.workspaceId,
    principalId: actor.userId,
  },
  observedAt: "2026-11-25T12:00:00.000Z",
  truncated: false,
  runs: [
    {
      runId: "run_mock_continuity_1",
      workId: "work_mock_renewal_save",
      workTitle: "Northwind renewal save",
      currentStage: "execute",
      status: "running",
      capabilityId: "crm.account.update",
      planId: "xpl_mock_console_1",
      executionId: null,
      receiptId: null,
      verificationState: "pending",
      reconciliationState: null,
      startedAt: "2026-11-25T10:00:00.000Z",
      updatedAt: "2026-11-25T11:30:00.000Z",
      completedAt: null,
      verifiedAt: null,
      reconciledAt: null,
      canonicalRefreshAt: null,
      stages: [{ stage: "propose", enteredAt: "2026-11-25T10:00:00.000Z", outcome: "submitted" }],
      stagesTruncated: false,
    },
  ],
};

const scope = boardScopeKey(actor);
const request = () =>
  new Request("https://platform.fixture/api/v1/continuity-console", {
    headers: { [BOARD_SCOPE_HEADER]: scope, cookie: "iw_onboarding=fixture" },
  });

beforeEach(() => {
  vi.stubEnv("IW_GATEWAY_URL", "http://127.0.0.1:8786");
  resolveActor.mockResolvedValue(actor);
  getGatewaySessionCredential.mockResolvedValue("customer-zero-local");
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("Context continuity ↔ mock continuity-console chain", () => {
  it("wraps mock gateway continuity-console.v1 for the Console BFF", async () => {
    const fetcher = vi.fn().mockResolvedValue(Response.json(GATEWAY_EVIDENCE));
    vi.stubGlobal("fetch", fetcher);

    const response = await GET(request());
    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body).toMatchObject({
      scope,
      data: { runs: [{ workTitle: "Northwind renewal save", planId: "xpl_mock_console_1" }] },
    });
    expect(fetcher.mock.calls[0]?.[0]).toBe("http://127.0.0.1:8786/api/v1/continuity-console");
  });
});