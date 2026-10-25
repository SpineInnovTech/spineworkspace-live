import { beforeEach, describe, expect, it, vi } from "vitest";

import { GET, OPTIONS, POST } from "./route";

describe("governed workspace MCP proxy boundary", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.stubGlobal(
      "fetch",
      vi.fn().mockRejectedValue(new Error("fetch failed (governed gateway unreachable)"))
    );
  });

  it("fails closed when governed MCP gateway is unreachable", async () => {
    const response = await GET();
    const body = await response.json();

    expect(response.status).toBe(502);
    expect(body).toMatchObject({
      error: { data: { state: "degraded", owner: "mcp.spineworkspace.com" } },
    });
  });

  it("does not trust browser tenant headers or execute a JSON-RPC tool directly", async () => {
    const response = await POST(
      new Request("https://sales.spineworkspace.com/api/mcp", {
        method: "POST",
        headers: {
          authorization: "Bearer iw_victim_forged",
          "content-type": "application/json",
          "x-tenant-id": "victim-tenant",
        },
        body: JSON.stringify({
          jsonrpc: "2.0",
          id: "request-1",
          method: "tools/call",
          params: { name: "salesforce.opportunity.update", arguments: {} },
        }),
      })
    );
    const body = await response.json();

    expect(response.status).toBe(502);
    expect(body.error.code).toBe(-32603);
    expect(JSON.stringify(body)).not.toContain("victim-tenant");
  });

  it("provides CORS preflight headers on OPTIONS", async () => {
    const response = await OPTIONS();

    expect(response.status).toBe(204);
    expect(response.headers.get("access-control-allow-origin")).toBe("*");
    expect(response.headers.get("access-control-allow-methods")).toContain("GET, POST, OPTIONS");
    const allowHeaders = response.headers.get("access-control-allow-headers") || "";
    expect(allowHeaders).toContain("x-tenant-id");
    expect(allowHeaders).toContain("x-organization-id");
    expect(allowHeaders).toContain("x-client-id");
    expect(allowHeaders).toContain("x-account-id");
    expect(allowHeaders).toContain("x-work-id");
  });

  it("forwards tenant, organization, client, account, and work headers on POST", async () => {
    let capturedHeaders: Record<string, string> | undefined;
    vi.stubGlobal(
      "fetch",
      vi.fn().mockImplementation(async (_url, init) => {
        capturedHeaders = init?.headers;
        return new Response(JSON.stringify({ jsonrpc: "2.0", id: "1", result: {} }), { status: 200 });
      })
    );

    const req = new Request("https://spineworkspace.com/api/mcp", {
      method: "POST",
      headers: {
        authorization: "Bearer valid_jwt",
        "content-type": "application/json",
        "x-tenant-id": "tenant-alpha",
        "x-organization-id": "org-omega",
        "x-client-id": "client-123",
        "x-account-id": "acc-999",
        "x-work-id": "work-777",
      },
      body: JSON.stringify({ jsonrpc: "2.0", id: "1", method: "tools/list", params: {} }),
    });

    const res = await POST(req);
    expect(res.status).toBe(200);
    expect(capturedHeaders).toMatchObject({
      "x-tenant-id": "tenant-alpha",
      "x-organization-id": "org-omega",
      "x-client-id": "client-123",
      "x-account-id": "acc-999",
      "x-work-id": "work-777",
    });
  });

  it("surfaces spinenetworkMCP metadata on degraded GET", async () => {
    const response = await GET();
    const body = await response.json();

    expect(response.status).toBe(502);
    expect(body.error.data).toMatchObject({
      owner: "mcp.spineworkspace.com",
      requiredScopeHeaders: ["x-tenant-id", "x-organization-id", "x-client-id"],
      optionalScopeHeaders: ["x-account-id", "x-work-id"],
    });
  });
});
