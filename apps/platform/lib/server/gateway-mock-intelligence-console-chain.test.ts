import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { BOARD_SCOPE_HEADER, boardScopeKey } from "@/lib/board-scope";

const { resolveActor, getGatewaySessionCredential } = vi.hoisted(() => ({
  resolveActor: vi.fn(),
  getGatewaySessionCredential: vi.fn(),
}));

vi.mock("@/lib/server/session", () => ({ resolveActor, getGatewaySessionCredential }));
vi.mock("server-only", () => ({}));

import { GET } from "@/app/api/v1/intelligence-console/[[...segments]]/route";

const actor = {
  userId: "principal-demo",
  tenantId: "tenant-demo",
  workspaceId: "workspace-tenant-demo",
  profile: "admin",
  via: "session",
} as const;

const GATEWAY_EVIDENCE = {
  version: "intelligence-console.v1",
  scope: {
    tenantId: actor.tenantId,
    workspaceId: actor.workspaceId,
    principalId: actor.userId,
  },
  observedAt: "2026-11-25T12:00:00.000Z",
  control: {
    revision: 0,
    updatedAt: null,
    updatedBy: null,
    policy: {
      routing: { enabled: false, allowedRouteIds: [] },
      memory: { mode: "disabled", recallLimit: 8 },
      contributors: [],
    },
  },
  catalogState: "loaded",
  routes: [],
  routesTruncated: false,
  memoryProvider: {
    id: "supermemory",
    configured: false,
    scope: "tenant_workspace_user",
    canonicalAuthority: false,
  },
  previews: [],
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

describe("Intelligence console ↔ mock gateway chain", () => {
  it("returns the disabled default policy and no admitted route", async () => {
    const fetcher = vi.fn().mockResolvedValue(Response.json(GATEWAY_EVIDENCE));
    vi.stubGlobal("fetch", fetcher);
    const response = await GET(
      new Request("https://platform.fixture/api/v1/intelligence-console", {
        headers: { [BOARD_SCOPE_HEADER]: scope },
      }),
      route
    );
    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body).toMatchObject({
      scope,
      data: { routes: [], control: { policy: { routing: { enabled: false } } } },
    });
    expect(fetcher.mock.calls[0]?.[0]).toBe("http://127.0.0.1:8786/api/v1/intelligence-console");
  });
});
