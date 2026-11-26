import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { BOARD_SCOPE_HEADER, boardScopeKey } from "@/lib/board-scope";

const { resolveActor, getGatewaySessionCredential } = vi.hoisted(() => ({
  resolveActor: vi.fn(),
  getGatewaySessionCredential: vi.fn(),
}));

vi.mock("@/lib/server/session", () => ({ resolveActor, getGatewaySessionCredential }));
vi.mock("server-only", () => ({}));

import { GET } from "@/app/api/v1/developers/[[...path]]/route";

const actor = {
  userId: "principal-demo",
  tenantId: "tenant-demo",
  workspaceId: "workspace-tenant-demo",
  profile: "admin",
  via: "session",
} as const;

const GATEWAY_SNAPSHOT = {
  scope: { tenantId: actor.tenantId, workspaceId: actor.workspaceId },
  coverage: "console_api_checks",
  asOf: "2026-11-25T12:00:00.000Z",
  operations: [
    {
      operationId: "session_actor",
      label: "Session actor (mock)",
      method: "GET",
      path: "/api/v1/auth/session",
    },
  ],
  requests: [],
  usage: {
    since: "2026-11-24T12:00:00.000Z",
    requests: 0,
    completed: 0,
    errors: 0,
    averageDurationMs: null,
  },
  webhookRuntime: {
    available: false,
    allowedOrigins: [],
    eventTypes: ["developer.check.completed"],
  },
  webhooks: [],
  deliveries: [],
  fixture: true,
  label: "mock-gateway — developer console sample",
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

describe("Developer console ↔ mock gateway chain", () => {
  it("adapts the labeled empty usage snapshot", async () => {
    const fetcher = vi.fn().mockResolvedValue(Response.json(GATEWAY_SNAPSHOT));
    vi.stubGlobal("fetch", fetcher);
    const response = await GET(
      new Request("https://platform.fixture/api/v1/developers", {
        headers: { [BOARD_SCOPE_HEADER]: scope },
      }),
      route
    );
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({
      scope: { tenantId: actor.tenantId, workspaceId: actor.workspaceId },
      usage: { requests: 0 },
      operations: [{ label: "Session actor (mock)" }],
      webhookRuntime: { available: false },
    });
    expect(fetcher.mock.calls[0]?.[0]).toBe("http://127.0.0.1:8786/api/v1/developers");
  });
});
