import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { NextRequest } from "next/server";
import { POST } from "./route";

const authority = vi.hoisted(() => ({ resolveActor: vi.fn(), readInbox: vi.fn() }));
vi.mock("@/lib/capability/actor", () => ({ resolveCapabilityActor: authority.resolveActor }));
vi.mock("@/lib/capability/authority-store", () => ({ fetchAuthoritativeInboxItems: authority.readInbox }));
vi.mock("@/lib/server/gateway-transport", () => ({ GATEWAY_BINDING_ORIGIN: "https://gateway.internal", resolveGatewayFetcher: async () => fetch }));

describe("Session-BFF Tool Proxy (/api/workbench/tool/[tool])", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.clearAllMocks();
    vi.stubEnv("OAUTH_HS256_SECRET", undefined);
    authority.resolveActor.mockResolvedValue({
      actorId: "actor_1", actorType: "human", tenantId: "customer-zero",
      workspaceId: "workspace_1", roles: ["member"], permissions: ["work:read"],
    });
    authority.readInbox.mockResolvedValue([]);
  });
  afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); });

  it("rejects tools not in the allowlist with 403", async () => {
    const req = new NextRequest("http://localhost:3000/api/workbench/tool/dangerous.tool", {
      method: "POST",
      headers: { Authorization: "Bearer test-token" },
      body: JSON.stringify({}),
    });
    const res = await POST(req, { params: Promise.resolve({ tool: "dangerous.tool" }) });
    expect(res.status).toBe(403);
    const json = await res.json();
    expect(json.error).toBe("tool_not_allowed");
  });

  it("rejects requests missing session bearer token with 401", async () => {
    const req = new NextRequest("http://localhost:3000/api/workbench/tool/inbox.list", {
      method: "POST",
      body: JSON.stringify({}),
    });
    const res = await POST(req, { params: Promise.resolve({ tool: "inbox.list" }) });
    expect(res.status).toBe(401);
    const json = await res.json();
    expect(json.error).toBe("authentication_required");
  });

  it("forwards inbox.list to MCP JSON-RPC 2.0 and formats items", async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          jsonrpc: "2.0",
          id: 1,
          result: {
            content: [
              {
                type: "text",
                text: JSON.stringify({
                  signals: [
                    {
                      id: "sig_101",
                      title: "Critical quota deviation",
                      summary: "Sales rep flagged quota risk for Q3.",
                      severity: "urgent",
                      department: "revops",
                      entity_id: "acct_apex",
                      entity_name: "Apex Corp",
                      created_at: "2026-10-15T12:00:00Z",
                    },
                  ],
                }),
              },
            ],
          },
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      )
    );
    vi.stubGlobal("fetch", fetchMock);

    const req = new NextRequest("http://localhost:3000/api/workbench/tool/inbox.list", {
      method: "POST",
      headers: {
        Authorization: "Bearer test-session-bearer",
        "x-tenant-id": "customer-zero",
      },
      body: JSON.stringify({ status: "all", limit: 20 }),
    });

    const res = await POST(req, { params: Promise.resolve({ tool: "inbox.list" }) });
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.items).toHaveLength(1);
    expect(json.items[0].id).toBe("sig_101");
    expect(json.items[0].subject).toBe("Critical quota deviation");
    expect(json.items[0].urgency).toBe("urgent");
    expect(json.items[0].linkedEntities[0].name).toBe("Apex Corp");

    // Assert that the first fetch sent JSON-RPC 2.0 to MCP
    const [url, init] = fetchMock.mock.calls[0];
    expect(init.method).toBe("POST");
    const sentBody = JSON.parse(init.body);
    expect(sentBody.jsonrpc).toBe("2.0");
    expect(sentBody.method).toBe("tools/call");
    expect(sentBody.params.name).toBe("get_signals");
  });

  it("reads one memory scope through the existing Gateway without a fallback or minted broad token", async () => {
    vi.stubEnv("OAUTH_HS256_SECRET", "must-not-be-used-for-memory");
    const fetchMock = vi.fn(async () => Response.json({ memory: [{
      id: "shared-1", memoryScope: "org", category: "knowledge", occurredAt: "2026-11-01",
      summary: JSON.stringify({ title: "Approved playbook", summary: "Reviewed steps", category: "playbook" }),
    }] }));
    vi.stubGlobal("fetch", fetchMock);
    const req = new NextRequest("http://localhost:3000/api/workbench/tool/memory.read", {
      method: "POST", headers: { Authorization: "Bearer actual-session" },
      body: JSON.stringify({ scope: "org", category: "knowledge" }),
    });
    const response = await POST(req, { params: Promise.resolve({ tool: "memory.read" }) });
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ memory: { scope: "org", scopeId: "customer-zero", entries: [
      { id: "shared-1", value: { title: "Approved playbook" }, source: "continuity:org" },
    ] } });
    expect(fetchMock).toHaveBeenCalledOnce();
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://gateway.internal/api/v1/spine-network/tools/get_permitted_memory");
    expect(new Headers(init.headers).get("authorization")).toBe("Bearer actual-session");
    expect(new Headers(init.headers).get("x-tenant-id")).toBe("customer-zero");
    expect(JSON.parse(String(init.body))).toEqual({ arguments: { scope: "org", category: "knowledge" } });
  });

  it("passes through 401/403 authorization failures from MCP directly", async () => {
    const fetchMock = vi.fn().mockResolvedValueOnce(
      new Response(JSON.stringify({ error: "forbidden" }), {
        status: 403,
        headers: { "Content-Type": "application/json" },
      })
    );
    vi.stubGlobal("fetch", fetchMock);

    const req = new NextRequest("http://localhost:3000/api/workbench/tool/memory.read", {
      method: "POST",
      headers: {
        Authorization: "Bearer invalid-or-unauthorized-bearer",
      },
      body: JSON.stringify({ scope: "user" }),
    });

    const res = await POST(req, { params: Promise.resolve({ tool: "memory.read" }) });
    expect(res.status).toBe(403);
  });
  it("fails closed if actor resolution throws, before any MCP or privileged read", async () => {
    authority.resolveActor.mockRejectedValueOnce(new Error("identity unavailable"));
    const network = vi.fn();
    vi.stubGlobal("fetch", network);
    const req = new NextRequest("http://localhost:3000/api/workbench/tool/inbox.list", {
      method: "POST", headers: { Authorization: "Bearer invalid", "x-tenant-id": "other-tenant" },
      body: JSON.stringify({}),
    });
    const res = await POST(req, { params: Promise.resolve({ tool: "inbox.list" }) });
    expect(res.status).toBe(503);
    expect(network).not.toHaveBeenCalled();
    expect(authority.readInbox).not.toHaveBeenCalled();
  });

  it("preserves only a valid explicit action descriptor from authorized signals", async () => {
    const intent = {
      capability_id: "crm.account.update", input: { accountId: "account_1", fields: { Escalated: false } },
      idempotency_key: "proposal-actual-work-1:v1",
      expected_effects: [{ description: "Account fields updated" }], work_id: "actual_work_1",
    };
    const signals = [
      { id: "sig_action", title: "Review update", governance_prepare: intent },
      { id: "sig_invalid", title: "Read only", governance_prepare: { ...intent, expected_effects: [] } },
      { id: "sig_prose", title: "Text suggestion", proposedAction: "Update account" },
    ];
    vi.stubGlobal("fetch", vi.fn(async () => Response.json({
      jsonrpc: "2.0", id: 1, result: { content: [{ type: "text", text: JSON.stringify({ signals }) }] },
    })));
    const req = new NextRequest("http://localhost:3000/api/workbench/tool/inbox.list", {
      method: "POST", headers: { authorization: "Bearer test-session" }, body: JSON.stringify({}),
    });
    const res = await POST(req, { params: Promise.resolve({ tool: "inbox.list" }) });
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.items[0].governance_prepare).toEqual(intent);
    expect(body.items[1].governance_prepare).toBeNull();
    expect(body.items[2].governance_prepare).toBeNull();
  });

  it("keeps available signals and reports a failed email read instead of an empty healthy inbox", async () => {
    authority.readInbox.mockRejectedValue(new Error("column missing"));
    const network = vi.fn().mockResolvedValue(Response.json({ result: { content: [{ text: JSON.stringify({ signals: [{ id: "signal-real", title: "A real signal" }] }) }] } }));
    vi.stubGlobal("fetch", network);
    const response = await POST(new NextRequest("http://localhost/api/workbench/tool/inbox.list", { method: "POST", headers: { Authorization: "Bearer test-token" }, body: "{}" }), { params: Promise.resolve({ tool: "inbox.list" }) });
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ items: [{ id: "signal-real", timestamp: "" }], unavailableSources: ["email"] });
    expect(network).toHaveBeenCalledTimes(1);
  });

  it("returns an actionable unavailable response when both sources fail", async () => {
    authority.readInbox.mockRejectedValue(new Error("database down"));
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("network down")));
    const response = await POST(new NextRequest("http://localhost/api/workbench/tool/inbox.list", { method: "POST", headers: { Authorization: "Bearer test-token" }, body: "{}" }), { params: Promise.resolve({ tool: "inbox.list" }) });
    expect(response.status).toBe(503);
    expect(await response.json()).toEqual({ error: "inbox_unavailable", unavailableSources: ["signals", "email"] });
  });

  it("does not turn missing signal read state into unread mail", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({ result: { content: [{ text: JSON.stringify({ signals: [{ id: "unknown", title: "Unknown read status" }, { id: "read", title: "Read", read: true }, { id: "unread", title: "Unread", read: false }] }) }] } })));
    const response = await POST(new NextRequest("http://localhost/api/workbench/tool/inbox.list", { method: "POST", headers: { Authorization: "Bearer test-token" }, body: JSON.stringify({ status: "unread" }) }), { params: Promise.resolve({ tool: "inbox.list" }) });
    expect((await response.json()).items.map((item: { id: string }) => item.id)).toEqual(["unread"]);
    expect(authority.readInbox).toHaveBeenCalledWith("customer-zero", "unread");
  });

});
