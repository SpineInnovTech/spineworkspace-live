import { NextRequest } from "next/server";
import { beforeEach, expect, it, vi } from "vitest";
const mocks = vi.hoisted(() => ({ identity: vi.fn(), gateway: vi.fn(), projection: vi.fn() }));
vi.mock("@/lib/server/workspace-identity", () => ({ readWorkspaceIdentity: mocks.identity }));
vi.mock("@/lib/server/gateway-transport", () => ({
  configuredGatewayOrigin: () => "https://gateway.test",
  resolveGatewayFetcher: async () => mocks.gateway,
}));
vi.mock("../connection-status/route", () => ({ GET: mocks.projection }));
import { GET, POST } from "./route";
const request = (method = "GET", body?: string) =>
  new NextRequest("https://app.test/api/onboarding/hydrate?next=/workspace/work/sales/dashboard", {
    method,
    body,
    headers: { cookie: "iw_session=fixture", "x-tenant-id": "forged" },
  });
beforeEach(() => {
  vi.clearAllMocks();
  mocks.identity.mockResolvedValue({
    status: 200,
    user: { tenantId: "verified", workProfile: { projectionId: "sales" } },
  });
  mocks.gateway.mockImplementation(async () =>
    Response.json({ providers: [{ state: "healthy", lastCreamyAt: "now" }] })
  );
  mocks.projection.mockImplementation(async () =>
    Response.json({ projection: { status: "ready", records: 0 } })
  );
});
it("requires fresh membership and never accepts identity from onboarding progress", async () => {
  expect((await GET(new NextRequest("https://app.test/api/onboarding/hydrate"))).status).toBe(401);
  mocks.identity.mockResolvedValue({ status: 403, user: null });
  expect((await GET(request())).status).toBe(403);
  expect(mocks.gateway).not.toHaveBeenCalled();
});
it("forwards the session without browser tenant headers or provider choices", async () => {
  expect((await POST(request("POST", '{"tenantId":"forged"}'))).status).toBe(400);
  expect((await POST(request("POST", "{}"))).status).toBe(200);
  const [url, init] = mocks.gateway.mock.calls[0];
  expect(url).toBe("https://gateway.test/api/v1/workspace/initial-data");
  expect(init.headers).toEqual({
    authorization: "Bearer fixture",
    "content-type": "application/json",
  });
  expect(init.body).toBe("{}");
});
it("uses materialized authorized projections separately from extraction success", async () => {
  const req = request();
  const response = await GET(req);
  expect(await response.json()).toMatchObject({
    providers: [{ state: "healthy" }],
    projection: { records: 0 },
  });
  expect(mocks.projection).toHaveBeenCalledWith(req);
});
it("reports transport failure without fabricating readiness", async () => {
  mocks.gateway.mockRejectedValue(new Error("offline"));
  expect((await GET(request())).status).toBe(503);
});
