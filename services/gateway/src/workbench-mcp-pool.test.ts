import { describe, expect, it, vi } from "vitest";
import { routeWorkbenchMcpPoolRequest } from "./workbench-mcp-pool";

describe("workbench MCP pool evidence", () => {
  it("returns 503 when pool binding is missing", async () => {
    const request = new Request("https://gateway.test/api/v1/workbench/mcp-pool");
    const response = await routeWorkbenchMcpPoolRequest(request, {});
    expect(response?.status).toBe(503);
  });

  it("returns evidence when pool health and capabilities respond", async () => {
    const fetch = vi.fn(async (url: string) => {
      if (url.endsWith("/health")) {
        return new Response(JSON.stringify({ success: true, data: { status: "ok" } }));
      }
      if (url.endsWith("/capabilities")) {
        return new Response(
          JSON.stringify({
            data: {
              capabilities: [{ capability: "crm.account.read", serviceId: "svc-1" }],
              services: [{ id: "svc-1", name: "Demo", healthy: true }],
            },
          })
        );
      }
      return new Response("not found", { status: 404 });
    });

    const request = new Request("https://gateway.test/api/v1/workbench/mcp-pool");
    const response = await routeWorkbenchMcpPoolRequest(request, {
      MCP_POOL: { fetch } as unknown as Fetcher,
    });
    expect(response?.status).toBe(200);
    const body = (await response?.json()) as {
      version: string;
      poolHealthy: boolean;
      capabilities: Array<{ capability: string }>;
    };
    expect(body.version).toBe("workbench-mcp-pool-evidence.v1");
    expect(body.poolHealthy).toBe(true);
    expect(body.capabilities[0]?.capability).toBe("crm.account.read");
  });
});
