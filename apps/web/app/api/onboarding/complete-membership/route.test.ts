import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "./route";

const upstream = vi.hoisted(() => ({ fetch: vi.fn() }));
vi.mock("@/lib/server/gateway-transport", () => ({
  resolveGatewayFetcher: async () => upstream.fetch,
}));

beforeEach(() => {
  upstream.fetch.mockReset();
  vi.stubGlobal("fetch", upstream.fetch);
  vi.stubEnv("MCP_TUNNEL_TOKEN", "fixture-service-credential");
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("retired membership shortcut", () => {
  it("requires sign-in without making a membership request", async () => {
    const response = await POST(
      new NextRequest("https://app.test/api/onboarding/complete-membership", { method: "POST" })
    );
    expect(response.status).toBe(401);
    expect(upstream.fetch).not.toHaveBeenCalled();
  });

  it.each(["owner", "admin", "founder", "member"])(
    "cannot mint membership in a caller-selected tenant as %s",
    async (role) => {
      const response = await POST(
        new NextRequest("https://app.test/api/onboarding/complete-membership", {
          method: "POST",
          headers: { cookie: "iw_session=fixture-session", "content-type": "application/json" },
          body: JSON.stringify({ userId: "other-person", tenantId: "other-tenant", role }),
        })
      );
      expect(response.status).toBe(410);
      expect(await response.json()).toEqual({
        error: "membership_endpoint_retired",
        message: "Continue through workspace onboarding to resolve your membership.",
        next: "/onboarding",
      });
      expect(response.headers.get("cache-control")).toBe("no-store");
      expect(upstream.fetch).not.toHaveBeenCalled();
    }
  );

  it("does not turn malformed input or unavailable services into successful membership", async () => {
    upstream.fetch.mockRejectedValue(new Error("offline"));
    const response = await POST(
      new NextRequest("https://app.test/api/onboarding/complete-membership", {
        method: "POST",
        headers: { authorization: "Bearer fixture-session" },
        body: "{",
      })
    );
    expect(response.status).toBe(410);
    expect(await response.json()).not.toHaveProperty("ok", true);
    expect(upstream.fetch).not.toHaveBeenCalled();
  });
});
