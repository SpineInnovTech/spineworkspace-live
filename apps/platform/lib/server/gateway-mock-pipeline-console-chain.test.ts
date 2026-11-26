import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { BOARD_SCOPE_HEADER, boardScopeKey } from "@/lib/board-scope";

const { resolveActor, getGatewaySessionCredential } = vi.hoisted(() => ({
  resolveActor: vi.fn(),
  getGatewaySessionCredential: vi.fn(),
}));

vi.mock("@/lib/server/session", () => ({ resolveActor, getGatewaySessionCredential }));
vi.mock("server-only", () => ({}));

import { GET } from "@/app/api/v1/pipeline-console/[[...segments]]/route";

const actor = {
  userId: "principal-demo",
  tenantId: "tenant-demo",
  workspaceId: "workspace-tenant-demo",
  profile: "admin",
  via: "session",
} as const;

const RUN_ID = `pr_${"c".repeat(64)}`;

const GATEWAY_EVIDENCE = {
  version: "pipeline-console.v1",
  scope: {
    tenantId: actor.tenantId,
    workspaceId: actor.workspaceId,
    principalId: actor.userId,
  },
  observedAt: "2026-11-25T12:00:00.000Z",
  workflow: {
    id: "normalization",
    revision: 0,
    enabled: true,
    pendingIntakeCount: 0,
    deliveryUnconfirmedCount: 0,
    updatedAt: null,
    updatedBy: null,
  },
  runs: [
    {
      id: RUN_ID,
      traceId: "trace-mock-northwind",
      source: "hubspot (mock)",
      sourceType: "webhook",
      runsAs: null,
      bindingId: null,
      firstObservedAt: "2026-11-25T11:00:00.000Z",
      lastObservedAt: "2026-11-25T11:05:00.000Z",
      latestStage: "analyze",
      latestObservation: "processed",
      checkpointCount: 1,
      errorCount: 0,
    },
  ],
  steps: [],
  truncated: false,
  fixture: true,
};

const scope = boardScopeKey(actor);
const route = { params: Promise.resolve({ segments: [] as string[] }) };

beforeEach(() => {
  vi.stubEnv("IW_GATEWAY_URL", "http://127.0.0.1:8786");
  resolveActor.mockResolvedValue(actor);
  getGatewaySessionCredential.mockResolvedValue("customer-zero-local");
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("Pipeline console ↔ mock gateway chain", () => {
  it("returns the labeled observation without treating it as canonical acceptance", async () => {
    const fetcher = vi.fn().mockResolvedValue(Response.json(GATEWAY_EVIDENCE));
    vi.stubGlobal("fetch", fetcher);
    const response = await GET(
      new Request("https://platform.fixture/api/v1/pipeline-console", {
        headers: { [BOARD_SCOPE_HEADER]: scope },
      }),
      route
    );
    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body).toMatchObject({
      scope,
      data: { runs: [{ source: "hubspot (mock)", latestStage: "analyze" }] },
    });
    expect(fetcher.mock.calls[0]?.[0]).toBe("http://127.0.0.1:8786/api/v1/pipeline-console");
  });
});
