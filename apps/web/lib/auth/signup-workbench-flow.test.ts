import { NextRequest } from "next/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { workProfileEntryPath } from "@spineworkspace/workbench-config";
import { resolvePostAuthReturnTo } from "./post-auth-destination";
import { POST as saveWorkProfile } from "@/app/api/onboarding/start-workspace/route";
import { proxy } from "@/proxy";

const gateway = vi.hoisted(() => ({ fetch: vi.fn() }));
vi.mock("@/lib/server/gateway-transport", () => ({
  configuredGatewayOrigin: () => "https://gateway.test.spineworkspace.com",
  resolveGatewayFetcher: async () => gateway.fetch,
}));
afterEach(() => { vi.clearAllMocks(); vi.unstubAllEnvs(); });

describe("signup → saved profile → Workbench entry", () => {
  it("enters My Work without the legacy wizard cookie and resumes after signing in again", async () => {
    vi.stubEnv("NODE_ENV", "production");
    let tenantId: string | null = null;
    let workProfile: { role: string; industry: string; organization: string } | null = null;
    gateway.fetch.mockImplementation(async (input: string, init?: RequestInit) => {
      const path = new URL(input).pathname;
      expect(new Headers(init?.headers).get("authorization")).toBe("Bearer fixture-session");
      if (path === "/api/v1/onboarding/workspace") {
        expect(init?.body).toBe("{}");
        tenantId = "fixture-new-tenant";
        return Response.json({ tenant_id: tenantId }, { status: 201 });
      }
      if (path === "/api/v1/auth/update") {
        workProfile = JSON.parse(String(init?.body)).work_profile;
        return Response.json({ updated: true });
      }
      if (path !== "/api/v1/auth/me") throw new Error(`Unexpected route: ${path}`);
      return Response.json({
        user: { id: "fixture-new-user", role: "member" }, tenant_id: tenantId,
        workspace_id: tenantId ? "fixture-workspace" : null,
        needs_work_profile: !workProfile, work_profile: workProfile,
        allowed_domains: ["sales"], available_work_roles: [{ role: "sales-rep" }],
      });
    });
    const next = "/work?scope=personal";
    expect(await resolvePostAuthReturnTo("Bearer fixture-session", next))
      .toBe(`/onboarding/welcome?next=${encodeURIComponent(next)}`);
    const saved = await saveWorkProfile(new NextRequest("https://app.spineworkspace.com/api/onboarding/start-workspace", {
      method: "POST", headers: { cookie: "iw_session=fixture-session", "content-type": "application/json" },
      body: JSON.stringify({ role: "sales-rep", industry: "saas", organization: "Fixture organization" }),
    }));
    expect(saved.status).toBe(200);
    const profile = (await saved.json()).workProfile;
    const destination = workProfileEntryPath(profile, next);
    const entry = await proxy(new NextRequest(`https://app.spineworkspace.com${destination}`, {
      headers: { host: "app.spineworkspace.com", cookie: "iw_session=fixture-session" },
    }));
    expect(entry.headers.get("location")).toBeNull();
    expect(entry.headers.get("x-middleware-next")).toBe("1");
    expect(await resolvePostAuthReturnTo("Bearer fixture-session", destination)).toBe(destination);
    expect(gateway.fetch.mock.calls.filter(([input]) => new URL(input).pathname === "/api/v1/onboarding/workspace"))
      .toHaveLength(1);
  });
});
