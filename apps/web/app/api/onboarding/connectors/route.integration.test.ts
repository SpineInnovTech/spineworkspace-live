import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
vi.mock("@/lib/server/gateway-transport", () => ({
  configuredGatewayOrigin: () => "https://gateway.spineworkspace.com",
  resolveGatewayFetcher: async () => fetch,
}));
import { POST } from "./route";
const fetchMock = vi.fn();
vi.stubGlobal("fetch", fetchMock);

describe("connection setup through verified membership and the Gateway", () => {
  beforeEach(() => fetchMock.mockReset());
  it("resolves identity before opening a tenant-scoped connection without a wizard cookie", async () => {
    fetchMock.mockResolvedValueOnce(new Response(JSON.stringify({
      tenant_id: "verified-tenant", user: { id: "verified-user", role: "member" }, allowed_domains: ["sales"],
    }), { status: 200 })).mockResolvedValueOnce(new Response(JSON.stringify({ session_token: "local-connect-session" }), { status: 200 }));
    const response = await POST(new NextRequest("https://sales.spineworkspace.com/api/onboarding/connectors", {
      method: "POST", headers: { cookie: "iw_session=verified-session", "content-type": "application/json", "x-tenant-id": "spoofed" },
      body: JSON.stringify({ connectorId: "gmail" }),
    }));
    expect(response.status).toBe(200);
    expect((await response.json()).token).toBe("local-connect-session");
    expect(fetchMock.mock.calls.map(call => call[0])).toEqual([
      "https://gateway.spineworkspace.com/api/v1/auth/me",
      "https://gateway.spineworkspace.com/api/v1/workspace/connectors/nango-session",
    ]);
    for (const [, init] of fetchMock.mock.calls) {
      expect(new Headers(init.headers).get("authorization")).toBe("Bearer verified-session");
      expect(new Headers(init.headers).has("x-tenant-id")).toBe(false);
    }
  });
});
