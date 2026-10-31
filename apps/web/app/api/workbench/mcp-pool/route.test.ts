import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import * as route from "./route";

const upstream = vi.hoisted(() => ({ fetch: vi.fn() }));
vi.mock("@/lib/server/gateway-transport", async (original) => ({
  ...(await original<typeof import("@/lib/server/gateway-transport")>()),
  resolveGatewayFetcher: async () => upstream.fetch,
}));

describe("GET /api/workbench/mcp-pool", () => {
  beforeEach(() => {
    upstream.fetch.mockReset();
    vi.unstubAllEnvs();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("returns 401 when neither bearer nor local QA cookie/header is present", async () => {
    const req = new NextRequest("https://app.test/api/workbench/mcp-pool");
    const res = await route.GET(req);
    expect(res.status).toBe(401);
    expect(await res.json()).toEqual({ error: "authentication_required" });
  });

  it("returns 502 when upstream fails and isLocalQa is false", async () => {
    vi.stubEnv("IW_GATEWAY_URL", "https://gateway.test.spineworkspace.com");
    upstream.fetch.mockRejectedValueOnce(new Error("Gateway down"));

    const req = new NextRequest("https://app.test/api/workbench/mcp-pool", {
      headers: { cookie: "__session=verified-session" },
    });
    const res = await route.GET(req);
    expect(res.status).toBe(502);
    expect(await res.json()).toEqual({ error: "workbench_mcp_pool_unavailable" });
  });

  it("returns local QA WorkbenchMcpPoolEvidence with dynamic cookie/header scope when iw_qa=true", async () => {
    const onboardingJson = encodeURIComponent(
      JSON.stringify({
        tenantId: "tenant-dynamic-qa",
        workProfile: { organization: "org-dynamic-qa" },
      })
    );
    const req = new NextRequest("https://app.test/api/workbench/mcp-pool", {
      headers: {
        cookie: `iw_qa=true; iw_onboarding=${onboardingJson}`,
      },
    });
    const res = await route.GET(req);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.version).toBe("workbench-mcp-pool-evidence.v1");
    expect(body.poolHealthy).toBe(true);
    expect(body.spineNetworkMcp).toMatchObject({
      key: "spinenetworkMCP",
      endpoint: "https://mcp.spineworkspace.com",
      tenantId: "tenant-dynamic-qa",
      organizationId: "org-dynamic-qa",
      clientId: "spinenetworkMCP",
      ratifiedToolCount: 29,
    });
    expect(body.ratifiedTools).toHaveLength(29);
    expect(body.discoveredEnvironments.length).toBeGreaterThanOrEqual(6);
  });
});
