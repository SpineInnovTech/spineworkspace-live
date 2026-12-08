import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { resolveActor, getGatewaySessionCredential } = vi.hoisted(() => ({
  resolveActor: vi.fn(),
  getGatewaySessionCredential: vi.fn(),
}));

vi.mock("server-only", () => ({}));
vi.mock("@/lib/server/session", () => ({ resolveActor, getGatewaySessionCredential }));

import { BOARD_SCOPE_HEADER, boardScopeKey } from "@/lib/board-scope";
import { GET } from "@/app/api/v1/workspace/discovery/route";

const actor = {
  userId: "principal-demo",
  tenantId: "tenant-demo",
  workspaceId: "workspace-tenant-demo",
  profile: "admin",
  via: "session",
} as const;

const GATEWAY_ENVELOPE = {
  contractVersion: "workspace-discovery.v1",
  traceId: "trace_mock_workspace_discovery",
  tenantId: actor.tenantId,
  workspaceId: actor.workspaceId,
  generatedAt: "2026-11-25T12:00:00.000Z",
  state: "ready" as const,
  data: {
    navigation: [
      {
        id: "platform-console",
        label: "Platform Console",
        items: [
          {
            id: "integrate",
            label: "Integration Manager",
            route: "/integrate",
            visibility: "visible" as const,
            access: "admin" as const,
          },
        ],
      },
    ],
    connectors: { available: 12, connected: 2, degraded: 0, syncRunning: 0 },
    capabilities: [{ id: "crm.account.update", title: "Update CRM account", access: "operate" }],
    continuity: { freshness: "fresh", lastHydratedAt: "2026-11-24T10:00:00.000Z", contextAvailable: true },
  },
};

const request = new Request("https://platform.fixture/api/v1/workspace/discovery", {
  headers: { cookie: "iw_onboarding=fixture", [BOARD_SCOPE_HEADER]: boardScopeKey(actor) },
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

describe("Configure discovery ↔ mock workspace/discovery chain", () => {
  it("adapts mock gateway workspace-discovery.v1 into WorkspaceDiscoveryProjection", async () => {
    const fetcher = vi.fn().mockResolvedValue(Response.json(GATEWAY_ENVELOPE));
    vi.stubGlobal("fetch", fetcher);

    const result = await GET(request);
    expect(result.status).toBe(200);
    const projection = await result.json();
    expect(projection).toMatchObject({
      tenantId: actor.tenantId,
      workspaceId: actor.workspaceId,
      userId: actor.userId,
    });
    expect(projection.navigation.some((item: { label: string }) => item.label === "Integration Manager")).toBe(true);
    expect(projection.capabilities.some((cap: { id: string }) => cap.id === "crm.account.update")).toBe(true);
    expect(projection.state).toBe("ready");
    expect(projection.errors).toBeUndefined();
    expect(projection.connectorCounts).toEqual({ available: 12, connected: 2, degraded: 0, syncRunning: 0 });
    expect(fetcher.mock.calls[0]?.[0]).toBe("http://127.0.0.1:8786/api/v1/workspace/discovery");
  });
});