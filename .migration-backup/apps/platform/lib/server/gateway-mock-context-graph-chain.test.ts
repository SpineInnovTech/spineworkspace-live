import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { BOARD_SCOPE_HEADER, boardScopeKey } from "@/lib/board-scope";

const { resolveActor, getGatewaySessionCredential } = vi.hoisted(() => ({
  resolveActor: vi.fn(),
  getGatewaySessionCredential: vi.fn(),
}));

vi.mock("@/lib/server/session", () => ({ resolveActor, getGatewaySessionCredential }));
vi.mock("server-only", () => ({}));

import { GET } from "@/app/api/v1/context-graph/route";

const actor = {
  userId: "principal-demo",
  tenantId: "tenant-demo",
  workspaceId: "workspace-tenant-demo",
  profile: "admin",
  via: "session",
} as const;

const GATEWAY_GRAPH = {
  version: "context-graph.v1",
  scope: {
    tenantId: actor.tenantId,
    workspaceId: actor.workspaceId,
    principalId: actor.userId,
  },
  observedAt: "2026-11-25T12:00:00.000Z",
  nodes: [
    {
      id: "acct_mock_northwind",
      label: "Northwind (mock)",
      type: "account",
      version: 1,
      source: "hubspot",
      admittedAt: "2026-11-25T11:00:00.000Z",
      evidenceRef: `intake:${"d".repeat(64)}`,
    },
  ],
  edges: [],
  truncated: false,
};

const scope = boardScopeKey(actor);

beforeEach(() => {
  vi.stubEnv("IW_GATEWAY_URL", "http://127.0.0.1:8786");
  resolveActor.mockResolvedValue(actor);
  getGatewaySessionCredential.mockResolvedValue("customer-zero-local");
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("Context graph ↔ mock gateway chain", () => {
  it("returns the labeled admitted node and does not add a relationship", async () => {
    const fetcher = vi.fn().mockResolvedValue(Response.json(GATEWAY_GRAPH));
    vi.stubGlobal("fetch", fetcher);
    const response = await GET(
      new Request("https://platform.fixture/api/v1/context-graph", {
        headers: { [BOARD_SCOPE_HEADER]: scope },
      })
    );
    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body).toMatchObject({
      scope,
      data: { nodes: [{ label: "Northwind (mock)" }], edges: [] },
    });
    expect(fetcher.mock.calls[0]?.[0]).toBe("http://127.0.0.1:8786/api/v1/context-graph");
  });
});
