import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import * as route from "./route";

const upstream = vi.hoisted(() => ({ fetch: vi.fn() }));

vi.mock("@/lib/server/gateway-transport", async (original) => ({
  ...(await original<typeof import("@/lib/server/gateway-transport")>()),
  resolveGatewayFetcher: async () => upstream.fetch,
}));

describe("POST /api/onboarding/complete-membership", () => {
  beforeEach(() => {
    upstream.fetch.mockReset();
    vi.stubEnv("IW_GATEWAY_URL", "https://gateway.test.spineworkspace.com");
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("fails with 401 when no session authorization is present", async () => {
    const req = new NextRequest("https://app.test/api/onboarding/complete-membership", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tenantId: "tenant-acme", userId: "user-123" }),
    });

    const res = await route.POST(req);
    expect(res.status).toBe(401);
    const body = await res.json();
    expect(body.error).toBe("authentication_required");
  });

  it("fails with 403 when provided userId mismatches authenticated principal", async () => {
    upstream.fetch.mockResolvedValueOnce(
      Response.json({
        user: { id: "authenticated-user-1", email: "user@test.com", name: "Test User" },
      })
    );

    const req = new NextRequest("https://app.test/api/onboarding/complete-membership", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        cookie: "DS=valid-token",
      },
      body: JSON.stringify({ tenantId: "tenant-acme", userId: "attacker-spoofed-id" }),
    });

    const res = await route.POST(req);
    expect(res.status).toBe(403);
    const body = await res.json();
    expect(body.error).toBe("user_id_mismatch");
  });

  it("provisions membership successfully when authenticated and IDs match", async () => {
    upstream.fetch
      .mockResolvedValueOnce(
        Response.json({
          user: { id: "user-legit-1", email: "user@test.com", name: "Test User" },
        })
      )
      .mockResolvedValueOnce(
        Response.json({
          success: true,
          membership_id: "mem-001",
        })
      );

    const req = new NextRequest("https://app.test/api/onboarding/complete-membership", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        cookie: "DS=valid-token",
      },
      body: JSON.stringify({ tenantId: "tenant-acme", userId: "user-legit-1" }),
    });

    const res = await route.POST(req);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.ok).toBe(true);
    expect(body.membership).toMatchObject({ success: true, membership_id: "mem-001" });
  });
});
