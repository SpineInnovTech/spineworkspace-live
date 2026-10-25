import { describe, expect, it, vi } from "vitest";
import { routeWorkbenchMcpPoolRequest } from "./workbench-mcp-pool";
import type { WorkbenchMcpPoolEvidence } from "@spineworkspace/contracts";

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
    const body = (await response?.json()) as WorkbenchMcpPoolEvidence;
    expect(body.version).toBe("workbench-mcp-pool-evidence.v1");
    expect(body.poolHealthy).toBe(true);
    expect(body.capabilities[0]?.capability).toBe("crm.account.read");

    // Spine Network MCP alignment assertions
    expect(body.spineNetworkMcp).toBeDefined();
    expect(body.spineNetworkMcp?.key).toBe("spinenetworkMCP");
    expect(body.spineNetworkMcp?.endpoint).toBe("https://mcp.spineworkspace.com");
    expect(body.spineNetworkMcp?.ratifiedToolCount).toBe(29);
    expect(body.spineNetworkMcp?.tenantId).toBe("default");

    // 29 Ratified Tools assertions
    expect(body.ratifiedTools).toBeDefined();
    expect(body.ratifiedTools?.length).toBe(29);
    const toolNames = body.ratifiedTools?.map((t) => t.name);
    expect(toolNames).toContain("get_my_continuity");
    expect(toolNames).toContain("get_business_context");
    expect(toolNames).toContain("ask_twin");
    expect(toolNames).toContain("approve_action");

    // Discovered environments assertions
    expect(body.discoveredEnvironments).toBeDefined();
    expect(body.discoveredEnvironments?.length).toBeGreaterThan(0);
    const providers = body.discoveredEnvironments?.map((d) => d.provider);
    expect(providers).toContain("ChatGPT (Host 1)");
    expect(providers).toContain("Claude Code");
    expect(providers).toContain("GitHub");
  });

  it("extracts scoped headers from incoming request", async () => {
    const fetch = vi.fn(async (url: string) => {
      if (url.endsWith("/health")) {
        return new Response(JSON.stringify({ success: true, data: { status: "ok" } }));
      }
      if (url.endsWith("/capabilities")) {
        return new Response(JSON.stringify({ data: { capabilities: [], services: [] } }));
      }
      return new Response("not found", { status: 404 });
    });

    const request = new Request("https://gateway.test/api/v1/workbench/mcp-pool", {
      headers: {
        "x-tenant-id": "tenant-alpha",
        "x-organization-id": "org-omega",
        "x-client-id": "client-custom",
        "x-account-id": "acc-999",
      },
    });

    const response = await routeWorkbenchMcpPoolRequest(request, {
      MCP_POOL: { fetch } as unknown as Fetcher,
    });
    expect(response?.status).toBe(200);
    const body = (await response?.json()) as WorkbenchMcpPoolEvidence;
    expect(body.spineNetworkMcp?.tenantId).toBe("tenant-alpha");
    expect(body.spineNetworkMcp?.organizationId).toBe("org-omega");
    expect(body.spineNetworkMcp?.clientId).toBe("client-custom");
    expect(body.spineNetworkMcp?.accountId).toBe("acc-999");
  });

  it("resolves x-org-id header fallback and authenticated context scope", async () => {
    const fetch = vi.fn(async (url: string) => {
      if (url.endsWith("/health")) {
        return new Response(JSON.stringify({ success: true, data: { status: "ok" } }));
      }
      if (url.endsWith("/capabilities")) {
        return new Response(JSON.stringify({ data: { capabilities: [], services: [] } }));
      }
      return new Response("not found", { status: 404 });
    });

    const requestWithOrgHeader = new Request("https://gateway.test/api/v1/workbench/mcp-pool", {
      headers: {
        "x-org-id": "org-from-x-org-id",
      },
    });
    const res1 = await routeWorkbenchMcpPoolRequest(
      requestWithOrgHeader,
      { MCP_POOL: { fetch } as unknown as Fetcher },
      { tenantId: "tenant-ctx", organizationId: "org-ctx", clientId: "spinenetworkMCP" }
    );
    const body1 = (await res1?.json()) as WorkbenchMcpPoolEvidence;
    expect(body1.spineNetworkMcp?.tenantId).toBe("tenant-ctx");
    expect(body1.spineNetworkMcp?.organizationId).toBe("org-from-x-org-id");
    expect(body1.spineNetworkMcp?.clientId).toBe("spinenetworkMCP");

    const requestContextOnly = new Request("https://gateway.test/api/v1/workbench/mcp-pool");
    const res2 = await routeWorkbenchMcpPoolRequest(
      requestContextOnly,
      { MCP_POOL: { fetch } as unknown as Fetcher },
      { tenantId: "tenant-ctx", organizationId: "org-ctx", clientId: "spinenetworkMCP" }
    );
    const body2 = (await res2?.json()) as WorkbenchMcpPoolEvidence;
    expect(body2.spineNetworkMcp?.tenantId).toBe("tenant-ctx");
    expect(body2.spineNetworkMcp?.organizationId).toBe("org-ctx");
    expect(body2.spineNetworkMcp?.clientId).toBe("spinenetworkMCP");
  });
});
