import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { BOARD_SCOPE_HEADER, boardScopeKey } from "@/lib/board-scope";

const { resolveActor, getGatewaySessionCredential } = vi.hoisted(() => ({
  resolveActor: vi.fn(),
  getGatewaySessionCredential: vi.fn(),
}));

vi.mock("@/lib/server/session", () => ({ resolveActor, getGatewaySessionCredential }));
vi.mock("server-only", () => ({}));

import { GET } from "@/app/api/v1/mcp-inventory/[[...path]]/route";

const actor = {
  userId: "principal-demo",
  tenantId: "tenant-demo",
  workspaceId: "workspace-tenant-demo",
  profile: "admin",
  via: "session",
} as const;

const GATEWAY_SNAPSHOT = {
  version: "mcp-inventory.v1",
  scope: { tenantId: actor.tenantId, workspaceId: actor.workspaceId },
  discoveryConfigured: false,
  execution: "dynamic_endpoint_adapter_unavailable",
  items: [
    {
      serverId: "srv_mock_northwind",
      name: "Northwind MCP (mock)",
      url: "https://mcp.fixture.example/northwind",
      revision: 1,
      state: "discovered",
      attempt: 1,
      snapshotHash: null,
      reviewedHash: null,
      tools: [],
      resources: [],
      prompts: [],
      lastError: "labeled fixture sample",
      updatedAt: "2026-11-25T12:00:00.000Z",
    },
  ],
  fixture: true,
  label: "mock-gateway — MCP inventory sample",
};

const scope = boardScopeKey(actor);
const route = { params: Promise.resolve({ path: undefined }) };

beforeEach(() => {
  vi.stubEnv("IW_GATEWAY_URL", "http://127.0.0.1:8786");
  resolveActor.mockResolvedValue(actor);
  getGatewaySessionCredential.mockResolvedValue("customer-zero-local");
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("MCP inventory ↔ mock gateway chain", () => {
  it("adapts the labeled mock snapshot for the current workspace", async () => {
    const fetcher = vi.fn().mockResolvedValue(Response.json(GATEWAY_SNAPSHOT));
    vi.stubGlobal("fetch", fetcher);

    const response = await GET(
      new Request("https://platform.fixture/api/v1/mcp-inventory", {
        headers: { [BOARD_SCOPE_HEADER]: scope },
      }),
      route
    );
    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body.scope).toBe(scope);
    expect(body.data.items[0]).toMatchObject({
      serverId: "srv_mock_northwind",
      name: "Northwind MCP (mock)",
      state: "discovered",
    });
    expect(fetcher.mock.calls[0]?.[0]).toBe("http://127.0.0.1:8786/api/v1/mcp-inventory");
  });
});
