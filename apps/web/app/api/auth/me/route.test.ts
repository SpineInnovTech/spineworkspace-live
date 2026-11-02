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
    upstream.fetch.mockResolvedValueOnce(Response.json({
      user: { id: "principal-1", email: "member@example.test", name: "Member", role: "owner" },
      tenant_id: "dynamically-provisioned", tenant: { id: "dynamically-provisioned", name: "Example organization" },
      work_profile: { role: "sales-rep", projectionId: "sales" }, allowed_domains: ["sales", "personal"], needs_work_profile: false,
    })).mockResolvedValueOnce(Response.json({
      actor_id: "principal-1", actor_type: "human", tenant_id: "dynamically-provisioned",
      workspace_id: "verified-workspace", roles: ["owner"],
    }));
    const response = await GET(new Request("https://app.test/api/auth/me", { headers: { cookie: "DS=verified-fixture" } }));
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ authenticated: true, user: {
      userId: "principal-1", tenantId: "dynamically-provisioned", tenantName: "Example organization",
      workspaceId: "verified-workspace", needsWorkspace: false,
      membershipRole: "owner", accessibleDomains: ["sales", "personal"], workProfile: { role: "sales-rep", projectionId: "sales" },
    } });
    expect(new Headers(upstream.fetch.mock.calls[0][1].headers).get("authorization")).toBe("Bearer verified-fixture");
    expect(String(upstream.fetch.mock.calls[1][0])).toContain("/api/v1/workbench/actor");
    expect(new Headers(upstream.fetch.mock.calls[1][1].headers).get("authorization")).toBe("Bearer verified-fixture");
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
  it.each([401, 403, 503])("never fabricates or provisions a workspace after actor lookup failure %s", async (status) => {
    upstream.fetch.mockResolvedValueOnce(Response.json({
      user: { id: "person", role: "member" }, tenant_id: "tenant", tenant: { id: "tenant" },
    })).mockResolvedValueOnce(Response.json({ error: "actor_unavailable" }, { status }));
    const response = await GET(new Request("https://app.test/api/auth/me", {
      headers: { cookie: "iw_session=verified-fixture", "x-tenant-id": "forged-tenant", "x-workspace-id": "forged-workspace" },
    }));
    expect(response.status).toBe(503);
    expect(await response.json()).toMatchObject({ user: null, error: "identity_unavailable" });
    expect(upstream.fetch).toHaveBeenCalledTimes(2);
    expect(upstream.fetch.mock.calls.every((call) => (call[1].method ?? "GET") === "GET")).toBe(true);
    expect(new Headers(upstream.fetch.mock.calls[1][1].headers).has("x-tenant-id")).toBe(false);
  });
  it.each(["actor_id", "tenant_id"])("rejects workspace scope when %s differs from the verified identity", async (field) => {
    upstream.fetch.mockResolvedValueOnce(Response.json({
      user: { id: "person", role: "member" }, tenant_id: "tenant", tenant: { id: "tenant" },
    })).mockResolvedValueOnce(Response.json({
      actor_id: "person", actor_type: "human", tenant_id: "tenant", workspace_id: "workspace", roles: ["member"], [field]: "other",
    }));
    const response = await GET(new Request("https://app.test/api/auth/me", { headers: { authorization: "Bearer verified-fixture" } }));
    expect(response.status).toBe(403); expect((await response.json()).user).toBeNull();
  });
  it("keeps a verified new user without a tenant available for onboarding without an actor lookup", async () => {
    upstream.fetch.mockResolvedValueOnce(Response.json({
      user: { id: "new-person", role: "member" }, tenant_id: null, tenant: null, needsTenantSelection: false,
    }));
    const response = await GET(new Request("https://app.test/api/auth/me", { headers: { authorization: "Bearer verified-fixture" } }));
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ authenticated: true, user: { userId: "new-person", workspaceId: null, needsWorkspace: true } });
    expect(upstream.fetch).toHaveBeenCalledTimes(1);
  });
});
