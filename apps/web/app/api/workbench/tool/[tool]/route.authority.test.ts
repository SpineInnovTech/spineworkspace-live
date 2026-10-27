import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { POST } from "./route";

// Keep the real resolveCapabilityActor: Gateway validation is part of this proof.
// Only the privileged database reader and HTTP transport are isolated.
const storage = vi.hoisted(() => ({ readInbox: vi.fn() }));
vi.mock("@/lib/capability/authority-store", () => ({ fetchAuthoritativeInboxItems: storage.readInbox }));

const actor = {
  actor_id: "actor_1", actor_type: "human", tenant_id: "tenant_allowed",
  workspace_id: "workspace_allowed", roles: ["member"], permissions: ["work:read"],
};
const inboxParams = { params: Promise.resolve({ tool: "inbox.list" }) };
function request(extra: Record<string, string> = {}) {
  return new NextRequest("http://localhost:3000/api/workbench/tool/inbox.list", {
    method: "POST",
    headers: { authorization: "Bearer presented-session", "content-type": "application/json", ...extra },
    body: JSON.stringify({ status: "all" }),
  });
}
function gatewayThen(mcp: (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>) {
  return vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    if (String(input) === "https://gateway.fixture/api/v1/workbench/actor") return Response.json(actor);
    return mcp(input, init);
  });
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubEnv("IW_GATEWAY_URL", "https://gateway.fixture");
  vi.stubEnv("MCP_POOL_URL", "https://mcp.fixture");
  vi.stubEnv("OAUTH_HS256_SECRET", undefined);
  storage.readInbox.mockResolvedValue([{ id: "email_allowed", source: "email", subject: "Authorized email" }]);
});
afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); vi.restoreAllMocks(); });

describe("Inbox tool authority boundary", () => {
  it.each([
    { result: { isError: true, content: [{ type: "text", text: "Access denied" }] } },
    { error: { code: -32001, message: "Access denied" } },
    { error: { code: -32603, message: "Internal policy failure" } },
  ])("does not reinterpret an HTTP 200 MCP failure as permission for local storage: %j", async (body) => {
    const mcp = vi.fn(async () => Response.json({ jsonrpc: "2.0", id: 1, ...body }));
    vi.stubGlobal("fetch", gatewayThen(mcp));
    const response = await POST(request(), inboxParams);
    expect(response.status).toBe(502);
    expect(await response.json()).toEqual({ error: "tool_call_failed" });
    expect(mcp).toHaveBeenCalledOnce();
    expect(storage.readInbox).not.toHaveBeenCalled();
  });

  it("rejects a forged bearer and tenant header before MCP or privileged storage", async () => {
    const network = vi.fn(async (_input: RequestInfo | URL, _init?: RequestInit) => Response.json({ error: "invalid_session" }, { status: 401 }));
    vi.stubGlobal("fetch", network);
    const response = await POST(request({ authorization: "Bearer forged", "x-tenant-id": "tenant_victim" }), inboxParams);
    expect(response.status).toBe(401);
    expect(network).toHaveBeenCalledOnce();
    expect(network.mock.calls[0]).toEqual(expect.arrayContaining(["https://gateway.fixture/api/v1/workbench/actor"]));
    expect(storage.readInbox).not.toHaveBeenCalled();
  });

  it("does not fall back to privileged storage when Gateway validation is unavailable", async () => {
    const network = vi.fn(async () => { throw new Error("Gateway unavailable"); });
    vi.stubGlobal("fetch", network);
    const response = await POST(request({ "x-tenant-id": "tenant_victim" }), inboxParams);
    expect(response.status).toBe(401);
    expect(network).toHaveBeenCalledOnce();
    expect(storage.readInbox).not.toHaveBeenCalled();
  });

  it.each([
    { "x-tenant-id": "tenant_victim" },
    { "x-workspace-id": "workspace_victim" },
  ])("rejects a caller scope conflicting with the validated actor: %j", async (headers) => {
    const mcp = vi.fn(async () => Response.json({}));
    vi.stubGlobal("fetch", gatewayThen(mcp));
    const response = await POST(request(headers as Record<string, string>), inboxParams);
    expect(response.status).toBe(403);
    expect(await response.json()).toEqual({ error: "scope_access_denied" });
    expect(mcp).not.toHaveBeenCalled();
    expect(storage.readInbox).not.toHaveBeenCalled();
  });

  it.each([401, 403])("preserves JSON-RPC HTTP %i without privileged fallback", async (status) => {
    const mcp = vi.fn(async () => new Response("Access denied", { status }));
    vi.stubGlobal("fetch", gatewayThen(mcp));
    const response = await POST(request(), inboxParams);
    expect(response.status).toBe(status);
    expect(mcp).toHaveBeenCalledOnce();
    expect(storage.readInbox).not.toHaveBeenCalled();
  });

  it.each([401, 403])("preserves REST HTTP %i without privileged fallback, including non-JSON denials", async (status) => {
    const mcp = vi.fn()
      .mockResolvedValueOnce(new Response("Not found", { status: 404 }))
      .mockResolvedValueOnce(new Response("Access denied", { status }));
    vi.stubGlobal("fetch", gatewayThen(mcp));
    const response = await POST(request(), inboxParams);
    expect(response.status).toBe(status);
    expect(mcp).toHaveBeenCalledTimes(2);
    expect(storage.readInbox).not.toHaveBeenCalled();
  });

  it("uses validated tenant/workspace for successful MCP and local aggregation without caller scope headers", async () => {
    const mcp = vi.fn(async (_input: RequestInfo | URL, init?: RequestInit) => {
      expect(new Headers(init?.headers).get("x-tenant-id")).toBe(actor.tenant_id);
      expect(new Headers(init?.headers).get("x-workspace-id")).toBe(actor.workspace_id);
      return Response.json({ jsonrpc: "2.0", id: 1, result: { content: [{ type: "text", text: JSON.stringify({ signals: [] }) }] } });
    });
    vi.stubGlobal("fetch", gatewayThen(mcp));
    const response = await POST(request(), inboxParams);
    expect(response.status).toBe(200);
    expect(storage.readInbox).toHaveBeenCalledOnce();
    expect(storage.readInbox).toHaveBeenCalledWith(actor.tenant_id, "all");
    expect((await response.json()).items).toEqual([{ id: "email_allowed", source: "email", subject: "Authorized email" }]);
  });

  it("permits only the validated tenant's local Inbox read when both MCP transports are unavailable", async () => {
    const mcp = vi.fn(async () => { throw new Error("MCP unavailable"); });
    vi.stubGlobal("fetch", gatewayThen(mcp));
    const response = await POST(request(), inboxParams);
    expect(response.status).toBe(200);
    expect(mcp).toHaveBeenCalledTimes(2);
    expect(storage.readInbox).toHaveBeenCalledOnce();
    expect(storage.readInbox).toHaveBeenCalledWith(actor.tenant_id, "all");
    expect((await response.json()).items[0].id).toBe("email_allowed");
  });
});
