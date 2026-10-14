import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import * as routes from "./route";
const upstream = vi.hoisted(() => ({ fetch: vi.fn() }));
vi.mock("@/lib/server/gateway-transport", async (original) => ({
  ...await original<typeof import("@/lib/server/gateway-transport")>(), resolveGatewayFetcher: async () => upstream.fetch,
}));
const identity = { user: { id: "dynamic-principal", role: "owner" }, tenant_id: "dynamic-tenant",
  available_work_roles: [{ role: "sales-rep" }, { role: "personal" }], allowed_domains: ["personal"] };
function request(body: unknown) {
  return new NextRequest("https://app.test/api/onboarding/start-workspace?next=/workspace/work/founderops/company-overview", {
    method: "POST", headers: { cookie: "DS=verified-session", "content-type": "application/json" }, body: JSON.stringify(body),
  });
}
describe("durable role selection before discovery", () => {
  beforeEach(() => { upstream.fetch.mockReset(); vi.stubEnv("IW_GATEWAY_URL", "https://gateway.test.spineworkspace.com"); });
  afterEach(() => vi.unstubAllEnvs());
  it("loads only role options allowed by verified membership", async () => {
    upstream.fetch.mockResolvedValue(Response.json(identity));
    const response = await routes.GET(new NextRequest("https://app.test/api/onboarding/start-workspace", { headers: { cookie: "DS=verified-session" } }));
    expect(await response.json()).toMatchObject({ availableWorkRoles: ["sales-rep", "personal"], workProfile: null });
    expect(upstream.fetch.mock.calls[0][0]).toContain("/api/v1/auth/me");
  });
  it("saves the role for the verified tenant and returns its home instead of a forbidden entry hint", async () => {
    upstream.fetch.mockResolvedValueOnce(Response.json({ success: true, work_profile: { role: "sales-rep", projectionId: "sales" } }))
      .mockResolvedValueOnce(Response.json({ ...identity, work_profile: { role: "sales-rep", projectionId: "sales" }, allowed_domains: ["sales", "personal"] }));
    const response = await routes.POST(request({ role: "sales-rep" }));
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ tenantId: "dynamic-tenant", next: "/workspace/work/sales/dashboard" });
    expect(upstream.fetch.mock.calls[0][0]).toContain("/api/v1/auth/update");
    expect(upstream.fetch.mock.calls[0][1]).toMatchObject({ method: "PATCH", body: JSON.stringify({ work_profile: { role: "sales-rep" } }) });
    expect(new Headers(upstream.fetch.mock.calls[0][1].headers).get("authorization")).toBe("Bearer verified-session");
  });
  it("cannot report completion when role persistence or readback fails", async () => {
    upstream.fetch.mockResolvedValueOnce(Response.json({ success: true })).mockResolvedValueOnce(Response.json(identity));
    const response = await routes.POST(request({ role: "sales-rep" }));
    expect(response.status).toBe(503);
    expect(await response.json()).toMatchObject({ error: "work_profile_not_saved" });
  });
  it("rejects browser tenant and privilege fields rather than forwarding them", async () => {
    expect((await routes.POST(request({ role: "sales-rep", tenantId: "other", membershipRole: "owner" }))).status).toBe(400);
    expect(upstream.fetch).not.toHaveBeenCalled();
  });
  it("keeps membership denial distinct from an empty discovery", async () => {
    upstream.fetch.mockResolvedValue(Response.json({ error: "work_role_denied" }, { status: 403 }));
    const response = await routes.POST(request({ role: "founder" }));
    expect(response.status).toBe(403);
    expect(await response.json()).toMatchObject({ error: "work_role_denied" });
  });
});
