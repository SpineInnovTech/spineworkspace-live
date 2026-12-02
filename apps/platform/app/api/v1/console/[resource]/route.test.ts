import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BOARD_SCOPE_HEADER, boardScopeKey } from "@/lib/board-scope";

const { resolveActor, getGatewaySessionCredential, changeAuthorityRequired } = vi.hoisted(() => ({
  resolveActor: vi.fn(),
  getGatewaySessionCredential: vi.fn(),
  changeAuthorityRequired: vi.fn(),
}));
vi.mock("@/lib/server/session", () => ({
  resolveActor,
  getGatewaySessionCredential,
  changeAuthorityRequired,
  CHANGE_AUTHORITY_MESSAGE: "Requires an organization owner or admin",
}));
vi.mock("server-only", () => ({}));
import { GET, POST } from "./route";

const actor = {
  userId: "user",
  tenantId: "tenant",
  workspaceId: "workspace",
  profile: "admin",
  via: "session",
};
const route = (resource: string) => ({ params: Promise.resolve({ resource }) });
const scope = boardScopeKey(actor);
const endpoint = "https://platform.fixture/api/v1/console/mcp-servers";
const row = {
  id: "server-1",
  name: "Fixture tools",
  server_url: "https://tools.fixture/mcp",
  status: "pending_discovery",
  created_at: "2026-11-09T10:00:00Z",
  updated_at: "2026-11-09T10:00:00Z",
};
const request = (method = "GET", body?: unknown, extra: Record<string, string> = {}) =>
  new Request(endpoint, {
    method,
    headers: {
      [BOARD_SCOPE_HEADER]: scope,
      origin: "https://platform.fixture",
      "x-tenant-id": "forged",
      ...extra,
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });

describe("scoped console owner facade", () => {
  beforeEach(() => {
    vi.stubEnv("IW_GATEWAY_URL", "https://gateway.fixture");
    resolveActor.mockResolvedValue(actor);
    getGatewaySessionCredential.mockResolvedValue("fixture-session");
    changeAuthorityRequired.mockResolvedValue(false);
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.clearAllMocks();
  });

  it("reads the protected owner with verified identity and private cache headers", async () => {
    const fetcher = vi.fn().mockResolvedValue(Response.json({ servers: [row] }));
    vi.stubGlobal("fetch", fetcher);
    const response = await GET(request(), route("mcp-servers"));
    expect(response.status).toBe(200);
    expect(response.headers.get("cache-control")).toBe("private, no-store");
    expect(await response.json()).toMatchObject({
      scope,
      data: [{ id: "server-1", status: "pending_discovery" }],
    });
    expect(fetcher).toHaveBeenCalledWith(
      "https://gateway.fixture/api/v1/integrations/mcp/servers",
      expect.objectContaining({
        headers: expect.objectContaining({
          authorization: "Bearer fixture-session",
          "x-tenant-id": "tenant",
          "x-expected-workspace-id": "workspace",
        }),
        redirect: "manual",
      })
    );
  });
  it("rejects a changed workspace before any owner read or write", async () => {
    const fetcher = vi.fn();
    vi.stubGlobal("fetch", fetcher);
    expect(
      (
        await GET(
          request("GET", undefined, { [BOARD_SCOPE_HEADER]: "other" }),
          route("mcp-servers")
        )
      ).status
    ).toBe(409);
    expect(
      (
        await POST(
          request(
            "POST",
            { name: "Tools", url: row.server_url },
            { [BOARD_SCOPE_HEADER]: "other" }
          ),
          route("mcp-servers")
        )
      ).status
    ).toBe(409);
    expect(fetcher).not.toHaveBeenCalled();
  });
  it.each([null, { ...actor, via: "api-key" }, { ...actor, profile: "guest" }])(
    "fails closed without a human workspace actor",
    async (identity) => {
      resolveActor.mockResolvedValue(identity);
      const fetcher = vi.fn();
      vi.stubGlobal("fetch", fetcher);
      expect([401, 403]).toContain((await GET(request(), route("ecosystem"))).status);
      expect(fetcher).not.toHaveBeenCalled();
    }
  );
  it("forbids non-admin registration and cross-origin mutations", async () => {
    const fetcher = vi.fn();
    vi.stubGlobal("fetch", fetcher);
    resolveActor.mockResolvedValue({ ...actor, profile: "member" });
    expect(
      (await POST(request("POST", { name: "Tools", url: row.server_url }), route("mcp-servers")))
        .status
    ).toBe(403);
    resolveActor.mockResolvedValue(actor);
    expect(
      (
        await POST(
          request(
            "POST",
            { name: "Tools", url: row.server_url },
            { origin: "https://evil.fixture" }
          ),
          route("mcp-servers")
        )
      ).status
    ).toBe(403);
    expect(fetcher).not.toHaveBeenCalled();
  });
  it.each([
    { name: 3, url: row.server_url },
    { name: "Tools", url: "https://user:password@tools.fixture" },
    { name: "Tools", url: "https://tools.fixture?token=secret" },
    { name: "Tools", url: row.server_url, tenantId: "forged" },
  ])("rejects invalid or credential-bearing registration", async (body) => {
    const fetcher = vi.fn();
    vi.stubGlobal("fetch", fetcher);
    expect((await POST(request("POST", body), route("mcp-servers"))).status).toBe(422);
    expect(fetcher).not.toHaveBeenCalled();
  });
  it("returns only the write receipt, leaving list readback independent", async () => {
    const fetcher = vi
      .fn()
      .mockResolvedValue(
        Response.json({ id: row.id, status: row.status, internal: "private" }, { status: 201 })
      );
    vi.stubGlobal("fetch", fetcher);
    const response = await POST(
      request("POST", { name: row.name, url: row.server_url }),
      route("mcp-servers")
    );
    expect(await response.json()).toEqual({ id: row.id, status: row.status, reuse: false, scope });
    expect(fetcher).toHaveBeenCalledTimes(1);
  });
  it("redacts legacy credentials from registered endpoint URLs", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        Response.json({
          servers: [{ ...row, server_url: "https://user:private@tools.fixture/mcp?token=private" }],
        })
      )
    );
    const response = await GET(request(), route("mcp-servers"));
    expect(JSON.stringify(await response.json())).not.toContain("private");
  });
  it("does not convert owner denial or unavailable storage into an empty inventory", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(Response.json({ error: "private-details" }, { status: 403 }))
    );
    const response = await GET(request(), route("mcp-servers"));
    expect(response.status).toBe(403);
    expect(await response.json()).toEqual({ error: "forbidden", code: "forbidden" });
  });
  it("rejects malformed inventories and cross-workspace snapshots", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({ servers: [{}] })));
    expect((await GET(request(), route("mcp-servers"))).status).toBe(502);
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValue(Response.json({ tenantId: "tenant", workspaceId: "foreign", data: {} }))
    );
    expect((await GET(request(), route("context"))).status).toBe(502);
  });

  it("distinguishes an absent workspace schema from an unimplemented owner route", async () => {
    const fetcher = vi
      .fn()
      .mockResolvedValue(Response.json({ error: "schema_not_applied" }, { status: 404 }));
    vi.stubGlobal("fetch", fetcher);
    expect(await (await GET(request(), route("workspace-schema"))).json()).toEqual({
      scope,
      data: { state: "absent" },
    });
    expect(fetcher).toHaveBeenCalledWith(
      "https://gateway.fixture/api/v1/onboarding/schema",
      expect.any(Object)
    );
    fetcher.mockResolvedValue(Response.json({ error: "not_found" }, { status: 404 }));
    expect((await GET(request(), route("workspace-schema"))).status).toBe(502);
  });

  it("refuses a schema belonging to another primary workspace", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        Response.json({
          record: {
            schemaId: "schema-a",
            tenantId: actor.tenantId,
            workspaceId: "another-workspace",
            version: 1,
            contentHash: "a".repeat(64),
            status: "validated",
            schema: { entityTypes: ["account"], domains: ["customer"], capabilities: [] },
            validation: { valid: true, issues: [] },
            appliedBy: actor.userId,
            createdAt: new Date().toISOString(),
          },
        })
      )
    );
    expect((await GET(request(), route("workspace-schema"))).status).toBe(502);
  });

  it("reads the public catalogue through the scoped facade and permits no publication command", async () => {
    const fetcher = vi.fn().mockResolvedValue(
      Response.json({
        contractVersion: "fixture.v1",
        operationCount: 0,
        totalOperationCount: 0,
        operations: [],
      })
    );
    vi.stubGlobal("fetch", fetcher);
    expect((await GET(request(), route("route-catalogue"))).status).toBe(200);
    expect(fetcher).toHaveBeenCalledWith(
      "https://gateway.fixture/api/v1/platform/endpoints",
      expect.any(Object)
    );
    fetcher.mockClear();
    expect((await POST(request("POST", {}), route("route-catalogue"))).status).toBe(404);
    expect((await POST(request("POST", {}), route("workspace-schema"))).status).toBe(404);
    expect(fetcher).not.toHaveBeenCalled();
  });

  it("searches through verified workspace authority and strips private owner metadata", async () => {
    const fetcher = vi.fn().mockResolvedValue(
      Response.json({
        success: true,
        data: {
          query: "renewal",
          totalResults: 1,
          results: [
            {
              chunkId: "chunk-a",
              content: "Fixture evidence",
              sourceType: "file",
              metadata: { private: "hidden" },
            },
          ],
        },
      })
    );
    vi.stubGlobal("fetch", fetcher);
    const response = await GET(
      new Request("https://platform.fixture/api/v1/console/knowledge-search?q=renewal", {
        headers: { [BOARD_SCOPE_HEADER]: scope, "x-tenant-id": "forged" },
      }),
      route("knowledge-search")
    );
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({
      scope,
      data: { query: "renewal", total: 1, results: [{ id: "chunk-a" }] },
    });
    expect(fetcher).toHaveBeenCalledWith(
      "https://gateway.fixture/api/v1/knowledge/search?q=renewal&limit=20",
      expect.objectContaining({
        headers: expect.objectContaining({
          "x-tenant-id": actor.tenantId,
          "x-expected-workspace-id": actor.workspaceId,
          authorization: "Bearer fixture-session",
        }),
      })
    );
  });

  it.each(["", "?q=", "?q=a&q=b", "?q=a&workspace_id=other", `?q=${"x".repeat(1001)}`])(
    "rejects unsupported search selectors %s",
    async (query) => {
      const fetcher = vi.fn();
      vi.stubGlobal("fetch", fetcher);
      const response = await GET(
        new Request(`https://platform.fixture/api/v1/console/knowledge-search${query}`, {
          headers: { [BOARD_SCOPE_HEADER]: scope },
        }),
        route("knowledge-search")
      );
      expect(response.status).toBe(422);
      expect(fetcher).not.toHaveBeenCalled();
    }
  );

  it("forwards a search phrase that contains dots", async () => {
    const fetcher = vi.fn().mockResolvedValue(
      Response.json({
        success: true,
        data: {
          query: "renewal...",
          totalResults: 0,
          results: [],
        },
      })
    );
    vi.stubGlobal("fetch", fetcher);
    const response = await GET(
      new Request("https://platform.fixture/api/v1/console/knowledge-search?q=renewal...", {
        headers: { [BOARD_SCOPE_HEADER]: scope },
      }),
      route("knowledge-search")
    );
    expect(response.status).toBe(200);
    expect(fetcher).toHaveBeenCalledWith(
      "https://gateway.fixture/api/v1/knowledge/search?q=renewal...&limit=20",
      expect.any(Object)
    );
  });

  it("does not search under a previous workspace", async () => {
    const fetcher = vi.fn();
    vi.stubGlobal("fetch", fetcher);
    const response = await GET(
      new Request("https://platform.fixture/api/v1/console/knowledge-search?q=renewal", {
        headers: { [BOARD_SCOPE_HEADER]: "previous-workspace" },
      }),
      route("knowledge-search")
    );
    expect(response.status).toBe(409);
    expect(fetcher).not.toHaveBeenCalled();
  });

  it("does not turn an owner failure into a successful empty search", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(Response.json({ success: false }, { status: 503 }))
    );
    const response = await GET(
      new Request("https://platform.fixture/api/v1/console/knowledge-search?q=renewal", {
        headers: { [BOARD_SCOPE_HEADER]: scope },
      }),
      route("knowledge-search")
    );
    expect(response.status).toBe(502);
    expect(await response.json()).toEqual({ error: "owner_unavailable", code: "owner_unavailable" });
  });
});
