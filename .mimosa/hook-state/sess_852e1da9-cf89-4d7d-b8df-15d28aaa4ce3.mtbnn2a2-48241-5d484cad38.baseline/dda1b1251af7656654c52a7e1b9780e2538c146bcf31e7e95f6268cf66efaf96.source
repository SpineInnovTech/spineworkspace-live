import { describe, expect, it } from "vitest";

import { GET, OPTIONS, POST } from "./route";

describe("legacy workspace MCP boundary", () => {
  it("fails closed without exposing a local tool manifest", async () => {
    const response = await GET();
    const body = await response.json();

    expect(response.status).toBe(503);
    expect(body).toMatchObject({
      error: { data: { state: "unavailable", owner: "mcp.spineworkspace.com" } },
    });
    expect(response.headers.get("access-control-allow-origin")).toBeNull();
  });

  it("does not trust browser tenant headers or execute a JSON-RPC tool", async () => {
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

    expect(response.status).toBe(503);
    expect(body.id).toBe("request-1");
    expect(body.error.code).toBe(-32003);
    expect(JSON.stringify(body)).not.toContain("victim-tenant");
  });

  it("does not grant wildcard cross-origin access", async () => {
    const response = await OPTIONS();

    expect(response.status).toBe(204);
    expect(response.headers.get("access-control-allow-origin")).toBeNull();
  });
});
