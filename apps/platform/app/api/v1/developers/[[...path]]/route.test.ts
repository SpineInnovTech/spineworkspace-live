import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BOARD_SCOPE_HEADER, boardScopeKey } from "@/lib/board-scope";
const { resolveActor, getGatewaySessionCredential } = vi.hoisted(() => ({
  resolveActor: vi.fn(),
  getGatewaySessionCredential: vi.fn(),
}));
vi.mock("@/lib/server/session", () => ({ resolveActor, getGatewaySessionCredential }));
vi.mock("server-only", () => ({}));
import { GET, POST, PATCH } from "./route";
const actor = {
  userId: "actor-a",
  tenantId: "tenant-a",
  workspaceId: "workspace-a",
  profile: "admin",
  via: "session",
};
const scope = { tenantId: actor.tenantId, workspaceId: actor.workspaceId };
const evidence = () => ({
  scope,
  coverage: "console_api_checks",
  asOf: "2026-11-10T12:00:00Z",
  operations: [
    {
      operationId: "session_actor",
      label: "Current identity",
      method: "GET",
      path: "/api/v1/workbench/actor",
    },
  ],
  requests: [],
  usage: {
    since: "2026-11-09T12:00:00Z",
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
});
const route = (path: string[] = []) => ({ params: Promise.resolve({ path }) });
const request = (method = "GET", headers: Record<string, string> = {}, body?: unknown) =>
  new Request("https://platform.fixture/api/v1/developers", {
    method,
    headers: {
      origin: "https://platform.fixture",
      [BOARD_SCOPE_HEADER]: boardScopeKey(actor),
      "x-tenant-id": "forged",
      ...headers,
    },
    ...(method !== "GET" ? { body: JSON.stringify(body ?? {}) } : {}),
  });
beforeEach(() => {
  resolveActor.mockResolvedValue(actor);
  getGatewaySessionCredential.mockResolvedValue("fixture-session");
  vi.stubEnv("IW_GATEWAY_URL", "https://gateway.fixture");
});
afterEach(() => {
  vi.clearAllMocks();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});
describe("developer Console verified BFF", () => {
  it("forwards current session scope and reconstructs safe private owner DTOs", async () => {
    const fetcher = vi
      .fn()
      .mockResolvedValue(Response.json({ ...evidence(), secret: "not-client-data" }));
    vi.stubGlobal("fetch", fetcher);
    const response = await GET(request(), route());
    expect(response.status).toBe(200);
    expect(response.headers.get("cache-control")).toBe("private, no-store");
    expect(await response.json()).toEqual(evidence());
    expect(fetcher.mock.calls[0][1].headers).toEqual({
      authorization: "Bearer fixture-session",
      "x-tenant-id": actor.tenantId,
      "x-expected-workspace-id": actor.workspaceId,
      "content-type": "application/json",
    });
    expect(fetcher.mock.calls[0][1].redirect).toBe("manual");
  });
  it.each([{ via: "api-key" }, { profile: "member" }, { profile: "guest" }, { workspaceId: "" }])(
    "denies non-admin/non-session authority before upstream: %o",
    async (patch) => {
      const fetcher = vi.fn();
      vi.stubGlobal("fetch", fetcher);
      resolveActor.mockResolvedValue({ ...actor, ...patch });
      expect((await GET(request(), route())).status).toBe(403);
      expect(fetcher).not.toHaveBeenCalled();
    }
  );
  it("rejects stale scope, missing identity, foreign origin and arbitrary paths", async () => {
    const fetcher = vi.fn();
    vi.stubGlobal("fetch", fetcher);
    expect((await GET(request("GET", { [BOARD_SCOPE_HEADER]: "other" }), route())).status).toBe(
      409
    );
    expect(
      (await POST(request("POST", { origin: "https://other.fixture" }), route(["checks"]))).status
    ).toBe(403);
    expect((await POST(request("POST"), route(["../proxy"]))).status).toBe(400);
    expect((await PATCH(request("PATCH"), route(["webhooks", "../../other"]))).status).toBe(400);
    resolveActor.mockResolvedValue(null);
    expect((await GET(request(), route())).status).toBe(401);
    expect(fetcher).not.toHaveBeenCalled();
  });
  it.each([401, 403, 503])(
    "preserves owner rejection/unavailability without fabricated zeroes: %s",
    async (status) => {
      vi.stubGlobal(
        "fetch",
        vi.fn().mockResolvedValue(Response.json({ error: "owner_unavailable" }, { status }))
      );
      expect((await GET(request(), route())).status).toBe(status);
    }
  );
  it.each([
    {},
    { ...evidence(), scope: { ...scope, workspaceId: "other" } },
    { ...evidence(), usage: null },
  ])("rejects malformed or cross-workspace success evidence", async (body) => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json(body)));
    expect((await GET(request(), route())).status).toBe(502);
  });
  it("bounds check output and never forwards credential fields", async () => {
    const check = {
      id: "dck_fixture",
      actorId: actor.userId,
      operationId: "session_actor",
      method: "GET",
      path: "/api/v1/workbench/actor",
      state: "completed",
      statusCode: 200,
      durationMs: 3,
      createdAt: "2026-11-10T12:00:00Z",
      completedAt: "2026-11-10T12:00:00Z",
    };
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValue(
          Response.json({
            scope,
            check: { ...check, token: "hidden" },
            result: { nested: { access_token: "secret", safe: "visible" } },
            secret: "hidden",
          })
        )
    );
    expect(
      await (
        await POST(
          request("POST", {}, { operationId: "session_actor", requestKey: "r" }),
          route(["checks"])
        )
      ).json()
    ).toEqual({ scope, check, result: { nested: { safe: "visible" } }, replayed: false });
  });
  it("redacts signing material from a registration readback and requires scope", async () => {
    const webhook = {
      id: `dwh_${"a".repeat(36)}`,
      name: "Fixture",
      url: "https://hooks.example.com/events",
      eventType: "developer.check.completed",
      state: "paused",
      revision: 1,
      createdAt: "2026-11-10T12:00:00Z",
      updatedAt: "2026-11-10T12:00:00Z",
      signingConfigured: true,
    };
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValue(
          Response.json(
            {
              scope,
              webhook: { ...webhook, secret_ciphertext: "private", signingSecret: "private" },
            },
            { status: 201 }
          )
        )
    );
    expect(await (await POST(request("POST"), route(["webhooks"]))).json()).toEqual({
      scope,
      webhook,
    });
  });
  it("does not turn a dispatch acknowledgement into a verified delivery", async () => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValue(
          Response.json({ scope, dispatch: { acknowledged: 1 }, receipt: { private: "hidden" } })
        )
    );
    expect(
      await (await POST(request("POST"), route(["deliveries", "ddl_fixture", "retry"]))).json()
    ).toEqual({ scope, readbackRequired: true });
  });
});
