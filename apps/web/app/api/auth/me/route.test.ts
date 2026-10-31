import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GET } from "./route";
const upstream = vi.hoisted(() => ({ fetch: vi.fn() }));
vi.mock("@/lib/server/gateway-transport", async (original) => ({
  ...await original<typeof import("@/lib/server/gateway-transport")>(), resolveGatewayFetcher: async () => upstream.fetch,
}));
describe("workbench identity comes from verified Gateway membership", () => {
  beforeEach(() => { upstream.fetch.mockReset(); vi.stubEnv("IW_GATEWAY_URL", "https://gateway.test.spineworkspace.com"); });
  afterEach(() => vi.unstubAllEnvs());
  it("shows dynamic membership and its work profile without trusting browser token claims", async () => {
    upstream.fetch.mockResolvedValue(Response.json({
      user: { id: "principal-1", email: "member@example.test", name: "Member", role: "owner" },
      tenant_id: "dynamically-provisioned", tenant: { id: "dynamically-provisioned", name: "Example organization" },
      work_profile: { role: "sales-rep", projectionId: "sales" }, allowed_domains: ["sales", "personal"], needs_work_profile: false,
    }));
    const response = await GET(new Request("https://app.test/api/auth/me", { headers: { cookie: "__session=verified-fixture" } }));
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ authenticated: true, user: {
      userId: "principal-1", tenantId: "dynamically-provisioned", tenantName: "Example organization",
      membershipRole: "owner", accessibleDomains: ["sales", "personal"], workProfile: { role: "sales-rep", projectionId: "sales" },
    } });
    expect(new Headers(upstream.fetch.mock.calls[0][1].headers).get("authorization")).toBe("Bearer verified-fixture");
  });
  it("reports a lookup outage instead of a signed-out or invented identity", async () => {
    upstream.fetch.mockResolvedValue(Response.json({ error: "unavailable" }, { status: 503 }));
    const response = await GET(new Request("https://app.test/api/auth/me", { headers: { cookie: "iw_session=verified-fixture" } }));
    expect(response.status).toBe(503);
    expect(await response.json()).toMatchObject({ error: "identity_unavailable", user: null });
  });
  it("returns a signed-out identity without calling Gateway when no credential exists", async () => {
    const response = await GET(new Request("https://app.test/api/auth/me"));
    expect(await response.json()).toEqual({ authenticated: false, user: null });
    expect(upstream.fetch).not.toHaveBeenCalled();
  });
});
