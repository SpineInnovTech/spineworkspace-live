import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { getGatewaySessionCredential } = vi.hoisted(() => ({
  getGatewaySessionCredential: vi.fn(),
}));

vi.mock("server-only", () => ({}));
vi.mock("@/lib/server/session", () => ({ getGatewaySessionCredential }));

import { readMarketplace } from "./marketplace";
import { readPlugins } from "./plugins";

const viewer = {
  tenantId: "tenant-test",
  workspaceId: "ws-test",
  profile: "admin",
  via: "session" as const,
};

const fetchMock = vi.fn<typeof fetch>();

beforeEach(() => {
  vi.stubEnv("IW_GATEWAY_URL", "https://gateway.test.local");
  vi.stubEnv("GATEWAY_URL", "");
  getGatewaySessionCredential.mockReset().mockResolvedValue("session-token");
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("Gateway collection readers (marketplace & plugins)", () => {
  it("reads marketplace apps from /api/v1/marketplace/apps with tenant, workspace, and correlation headers", async () => {
    fetchMock.mockResolvedValue(Response.json({ listings: [{ id: "hubspot", name: "HubSpot" }] }));
    const req = new Request("https://platform.test/integrate/marketplace?tab=published", {
      headers: { "x-correlation-id": "corr-mkt-1" },
    });

    const result = await readMarketplace(viewer, req);
    expect(result).toEqual({
      state: "ready",
      payload: { listings: [{ id: "hubspot", name: "HubSpot" }] },
    });
    expect(fetchMock).toHaveBeenCalledWith(
      "https://gateway.test.local/api/v1/marketplace/apps",
      expect.objectContaining({
        cache: "no-store",
        headers: expect.objectContaining({
          authorization: "Bearer session-token",
          "x-tenant-id": "tenant-test",
          "x-expected-workspace-id": "ws-test",
          "x-correlation-id": "corr-mkt-1",
        }),
      })
    );
  });

  it("reads plugin packages from /api/v1/plugin/install", async () => {
    fetchMock.mockResolvedValue(Response.json({ plugins: [{ id: "pack-crm", version: "1.0.0" }] }));
    const result = await readPlugins(viewer);
    expect(result.state).toBe("ready");
    expect(fetchMock).toHaveBeenCalledWith(
      "https://gateway.test.local/api/v1/plugin/install",
      expect.any(Object)
    );
  });

  it("returns denied, unbound, and unavailable states honestly", async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 401 }));
    expect(await readPlugins(viewer)).toEqual({ state: "denied" });

    fetchMock.mockResolvedValue(new Response(null, { status: 503 }));
    expect(await readMarketplace(viewer)).toEqual({ state: "unavailable" });

    vi.stubEnv("IW_GATEWAY_URL", "");
    vi.stubEnv("NEXT_PUBLIC_IW_API_URL", "");
    expect(await readMarketplace(viewer)).toEqual({ state: "unbound" });
  });
});
