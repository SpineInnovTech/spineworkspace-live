import { beforeEach, describe, expect, it, vi } from "vitest";

const { resolveActor, getGatewaySessionCredential, gatewayBase } = vi.hoisted(() => ({
  resolveActor: vi.fn(),
  getGatewaySessionCredential: vi.fn(),
  gatewayBase: vi.fn(),
}));

vi.mock("server-only", () => ({}));
vi.mock("@/lib/server/session", () => ({ resolveActor, getGatewaySessionCredential }));
vi.mock("@/lib/server/board/upstream", () => ({ gatewayBase }));

import { POST } from "./route";

function connectRequest(connectorId = "slack", headers: Record<string, string> = {}) {
  return new Request("https://platform.test/api/v1/integration-manager/nango-session", {
    method: "POST",
    headers: { "content-type": "application/json", origin: "https://platform.test", ...headers },
    body: JSON.stringify({ connectorId }),
  });
}

describe("Nango Connect session boundary", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    resolveActor.mockReset();
    getGatewaySessionCredential.mockReset();
    gatewayBase.mockReset();
    gatewayBase.mockReturnValue("https://gateway.test");
    getGatewaySessionCredential.mockResolvedValue("gateway-verified-session");
  });

  it("refuses an unverified browser tenant before calling Gateway", async () => {
    resolveActor.mockResolvedValue(null);
    const fetcher = vi.fn();
    vi.stubGlobal("fetch", fetcher);

    const response = await POST(connectRequest("slack", { "x-tenant-id": "victim" }));
    expect(response.status).toBe(401);
    expect(fetcher).not.toHaveBeenCalled();
    vi.unstubAllGlobals();
  });

  it("rejects a cross-origin request before resolving the caller", async () => {
    const response = await POST(connectRequest("slack", {
      origin: "https://untrusted.test", "sec-fetch-site": "cross-site",
    }));
    expect(response.status).toBe(403);
    expect(resolveActor).not.toHaveBeenCalled();
  });

  it("rejects a session without a verified workspace", async () => {
    resolveActor.mockResolvedValue({ userId: "user-1", tenantId: "tenant-a", profile: "admin", via: "session" });
    expect((await POST(connectRequest())).status).toBe(403);
    expect(getGatewaySessionCredential).not.toHaveBeenCalled();
  });

  it("forwards only a verified session credential and a validated provider", async () => {
    resolveActor.mockResolvedValue({ userId: "user-1", tenantId: "tenant-a", workspaceId: "workspace-a", profile: "admin", via: "session" });
    const fetcher = vi.fn().mockResolvedValue(Response.json({
      session_token: "short-lived-token", integration_id: "slack", expires_at: "2026-11-09T09:00:00Z",
    }));
    vi.stubGlobal("fetch", fetcher);

    const response = await POST(connectRequest("slack", {
      "x-tenant-id": "other-tenant",
      authorization: "Bearer attacker-token",
      cookie: "iw_session=gateway-verified-session",
    }));
    expect(response.status).toBe(200);
    expect(response.headers.get("Cache-Control")).toBe("private, no-store");
    expect(await response.json()).toMatchObject({ token: "short-lived-token", integrationId: "slack" });
    const [, init] = fetcher.mock.calls[0] as [string, RequestInit];
    const forwarded = new Headers(init.headers);
    expect(forwarded.get("authorization")).toBe("Bearer gateway-verified-session");
    expect(forwarded.get("x-tenant-id")).toBe("tenant-a");
    expect(forwarded.get("cookie")).toBeNull();
    vi.unstubAllGlobals();
  });

  it.each(["hubspot", "HubSpot", "hubspot-marketing"])("rejects %s on the workspace-wide session route", async (provider) => {
    resolveActor.mockResolvedValue({ userId: "user-1", tenantId: "tenant-a", workspaceId: "workspace-a", profile: "admin", via: "session" });
    const fetcher = vi.fn();
    vi.stubGlobal("fetch", fetcher);
    try {
      expect((await POST(connectRequest(provider))).status).toBe(409);
      expect(fetcher).not.toHaveBeenCalled();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it("does not offer a Connect session to an API key or for a malformed provider", async () => {
    const fetcher = vi.fn();
    vi.stubGlobal("fetch", fetcher);
    resolveActor.mockResolvedValue({ userId: "key:1", tenantId: "tenant-a", profile: "integrator", via: "api-key" });
    expect((await POST(connectRequest())).status).toBe(403);
    resolveActor.mockResolvedValue({ userId: "user-1", tenantId: "tenant-a", workspaceId: "workspace-a", profile: "admin", via: "session" });
    expect((await POST(connectRequest("../../internal"))).status).toBe(400);
    expect(fetcher).not.toHaveBeenCalled();
    vi.unstubAllGlobals();
  });
});
