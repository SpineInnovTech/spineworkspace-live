import { afterEach, beforeEach, expect, it, vi } from "vitest";
const deps = vi.hoisted(() => ({ fetch: vi.fn() }));
vi.mock("@/lib/server/gateway-transport", () => ({
  configuredGatewayOrigin: () => "https://gateway.fixture.test",
  resolveGatewayFetcher: async () => deps.fetch,
}));
import { POST } from "./route";

beforeEach(() => {
  deps.fetch.mockReset().mockResolvedValue(
    Response.json(
      {
        ok: true,
        replayed: false,
        operationId: "rec_fixture-op",
        invitations: [
          { tenantId: "tenant-a", tenantName: "A", role: "owner", status: "invited", token: "0f3e2d1c-aaaa-4bbb-8ccc-000000000001", expiresAt: "x" },
          { tenantId: "tenant-b", tenantName: "B", role: "owner", status: "active", token: null, expiresAt: null },
        ],
      },
      { status: 201 }
    )
  );
});
afterEach(() => vi.unstubAllEnvs());
const request = (body: unknown, headers: Record<string, string> = {}) =>
  new Request("https://app.fixture.test/api/auth/invitation/recovery", {
    method: "POST",
    headers: {
      origin: "https://app.fixture.test",
      authorization: "Bearer fixture.jwt",
      "content-type": "application/json",
      ...headers,
    },
    body: JSON.stringify(body),
  });

it("forwards the signed approval with the caller's own credential and returns accept links", async () => {
  const response = await POST(request({ approval: "eyJhIjoxfQ.c2ln" }));
  expect(response.status).toBe(200);
  const [url, init] = deps.fetch.mock.calls[0] as [string, RequestInit];
  expect(url).toBe("https://gateway.fixture.test/api/v1/recovery/memberships");
  expect((init.headers as Record<string, string>).authorization).toBe("Bearer fixture.jwt");
  expect(JSON.parse(String(init.body))).toEqual({ approval: "eyJhIjoxfQ", signature: "c2ln" });
  const body = (await response.json()) as { invitations: Array<{ tenantId: string; acceptPath: string | null }> };
  expect(body.invitations).toEqual([
    expect.objectContaining({ tenantId: "tenant-a", acceptPath: "/invitations/accept#invitation=0f3e2d1c-aaaa-4bbb-8ccc-000000000001" }),
    expect.objectContaining({ tenantId: "tenant-b", acceptPath: null }),
  ]);
  expect(JSON.stringify(body)).not.toContain('"token"');
});

it("rejects cross-site and session-less requests before calling the Gateway", async () => {
  expect((await POST(request({ approval: "a.b" }, { origin: "https://evil.example" }))).status).toBe(403);
  const anonymous = new Request("https://app.fixture.test/api/auth/invitation/recovery", {
    method: "POST",
    headers: { origin: "https://app.fixture.test", "content-type": "application/json" },
    body: JSON.stringify({ approval: "a.b" }),
  });
  expect((await POST(anonymous)).status).toBe(401);
  expect(deps.fetch).not.toHaveBeenCalled();
});

it("passes the Gateway's identity refusals through", async () => {
  deps.fetch.mockResolvedValueOnce(Response.json({ error: "unauthenticated" }, { status: 401 }));
  const unauthenticated = await POST(request({ approval: "a.b" }));
  expect(unauthenticated.status).toBe(401);
  expect(await unauthenticated.json()).toEqual({ error: "authentication_required" });
  deps.fetch.mockResolvedValueOnce(Response.json({ error: "verified_email_required" }, { status: 403 }));
  expect((await POST(request({ approval: "a.b" }))).status).toBe(403);
});

it("refuses malformed approvals and passes refusal codes through", async () => {
  expect((await POST(request({ approval: "no-dot" }))).status).toBe(400);
  expect((await POST(request({ approval: "a.b", extra: 1 }))).status).toBe(400);
  expect(deps.fetch).not.toHaveBeenCalled();
  deps.fetch.mockResolvedValueOnce(Response.json({ error: "recovery_identity_mismatch" }, { status: 403 }));
  const refused = await POST(request({ approval: "a.b" }));
  expect(refused.status).toBe(403);
  expect(await refused.json()).toEqual({ error: "recovery_identity_mismatch" });
});
