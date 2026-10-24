import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const { identity, gateway } = vi.hoisted(() => ({ identity: vi.fn(), gateway: vi.fn() }));
vi.mock("@/lib/server/workspace-identity", () => ({ readWorkspaceIdentity: identity }));
vi.mock("@/lib/server/gateway-transport", () => ({ configuredGatewayOrigin: () => "https://gateway.spineworkspace.com", resolveGatewayFetcher: async () => gateway }));
vi.mock("@/lib/trace", () => ({ traceHeaders: () => ({ "x-correlation-id": "corr-test" }) }));
import { GET, POST } from "./route";

function request(method = "GET", body?: unknown, cookie = "iw_session=verified-session") {
  return new NextRequest("https://sales.spineworkspace.com/api/onboarding/connectors", {
    method, headers: { "content-type": "application/json", cookie, "x-tenant-id": "spoofed-tenant" },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
}
describe("session-scoped onboarding connections", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    identity.mockResolvedValue({ status: 200, user: { tenantId: "verified-tenant", needsTenantSelection: false } });
    gateway.mockResolvedValue(new Response(JSON.stringify({ connectors: [] }), { status: 200 }));
  });
  it("rejects an old wizard cookie without a session", async () => {
    expect((await GET(request("GET", undefined, "iw_onboarding=legacy"))).status).toBe(401);
    expect(gateway).not.toHaveBeenCalled();
  });
  it.each([401, 403])("rejects an expired or denied membership (%s)", async status => {
    identity.mockResolvedValue({ status, user: null });
    expect((await POST(request("POST", { connectorId: "gmail" }))).status).toBe(status);
    expect(gateway).not.toHaveBeenCalled();
  });
  it("requires resolved membership", async () => {
    identity.mockResolvedValue({ status: 200, user: { tenantId: null, needsTenantSelection: true } });
    expect((await GET(request())).status).toBe(409);
    expect(gateway).not.toHaveBeenCalled();
  });
  it("loads the catalog with the verified session and no legacy cookie or tenant header", async () => {
    const response = await GET(request());
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ connectors: [] });
    const [url, init] = gateway.mock.calls[0];
    expect(url).toBe("https://gateway.spineworkspace.com/api/v1/connectors/catalog");
    expect(new Headers(init.headers).get("authorization")).toBe("Bearer verified-session");
    expect(new Headers(init.headers).has("x-tenant-id")).toBe(false);
    expect(response.headers.get("cache-control")).toBe("no-store");
  });
  it.each(["session_token", "token"])("normalizes %s from the existing connection service", async key => {
    gateway.mockResolvedValue(new Response(JSON.stringify({ [key]: "connect-session", integration_id: "google-mail" }), { status: 200 }));
    const response = await POST(request("POST", { connectorId: "gmail" }));
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ token: "connect-session", integration_id: "google-mail" });
    const [url, init] = gateway.mock.calls[0];
    expect(url).toBe("https://gateway.spineworkspace.com/api/v1/workspace/connectors/nango-session");
    expect(init.body).toBe(JSON.stringify({ connector_id: "gmail" }));
    expect(new Headers(init.headers).get("authorization")).toBe("Bearer verified-session");
    expect(new Headers(init.headers).has("x-tenant-id")).toBe(false);
  });
  it("rejects malformed connector identifiers before starting a session", async () => {
    expect((await POST(request("POST", { connectorId: "../other-tenant" }))).status).toBe(400);
    expect(gateway).not.toHaveBeenCalled();
  });
  it("preserves service denial and does not expose its internal payload", async () => {
    gateway.mockResolvedValue(new Response(JSON.stringify({ error: "internal-provider-detail" }), { status: 403 }));
    const response = await POST(request("POST", { connectorId: "gmail" }));
    expect(response.status).toBe(403);
    expect(await response.json()).toEqual({ error: "Connection setup is unavailable. Try again later." });
  });
  it("returns unavailable on transport failure or a missing session token", async () => {
    gateway.mockRejectedValueOnce(new Error("private service address"));
    expect((await GET(request())).status).toBe(502);
    gateway.mockResolvedValueOnce(new Response("{}", { status: 200 }));
    expect((await POST(request("POST", { connectorId: "gmail" }))).status).toBe(502);
  });
});
