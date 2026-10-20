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
      error: { data: { state: "degraded", owner: "mcp-gateway.spineworkspace.com" } },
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
  });
});
