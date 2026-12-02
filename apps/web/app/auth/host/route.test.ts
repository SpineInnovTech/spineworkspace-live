import { afterEach, beforeEach, expect, it, vi } from "vitest";
const mocks = vi.hoisted(() => ({ resolve: vi.fn(), hint: vi.fn() }));
vi.mock("@/lib/auth/post-auth-destination", async (original) => ({
  ...(await original<typeof import("@/lib/auth/post-auth-destination")>()),
  resolvePostAuthDestination: mocks.resolve,
}));
vi.mock("@/lib/auth/tenant-selection", () => ({ selectedTenantHint: mocks.hint }));
import { GET } from "./route";

const id = "txn_0123456789abcdef0123456789abcdef";
const handoff = `/auth/host?txn=${id}`;
const onboarding = `/onboarding/welcome?next=${encodeURIComponent(handoff)}`;
const request = (path = handoff, auth = true) =>
  new Request(`https://app.fixture.test${path}`, {
    headers: auth ? { authorization: "Bearer fixture-session", "x-workbench-qa": "true" } : {},
  });

beforeEach(() => {
  vi.stubEnv("MCP_OAUTH_ISSUER_URL", "https://issuer.fixture.test");
  mocks.resolve.mockReset().mockResolvedValue({ tenantId: "verified-tenant" });
  mocks.hint.mockReset().mockResolvedValue("verified-tenant");
});
afterEach(() => vi.unstubAllEnvs());

it("rejects an unbounded host hand-off before contacting identity", async () => {
  const response = await GET(request("/auth/host?txn=txn_not_a_transaction"));
  expect(response.status).toBe(400);
  expect(await response.json()).toEqual({ error: "invalid_host_handoff" });
  expect(mocks.resolve).not.toHaveBeenCalled();
});

it("reports an unavailable host connection when no issuer is configured", async () => {
  vi.stubEnv("MCP_OAUTH_ISSUER_URL", "");
  const response = await GET(request());
  expect(response.status).toBe(503);
  expect(await response.json()).toEqual({ error: "host_connection_unavailable" });
  expect(mocks.resolve).not.toHaveBeenCalled();
});

it("sends a request without a session to sign-in with the hand-off preserved", async () => {
  const response = await GET(request(handoff, false));
  expect(response.status).toBe(303);
  expect(response.headers.get("location")).toBe(`/login?${new URLSearchParams({ next: handoff })}`);
  expect(mocks.resolve).not.toHaveBeenCalled();
});

it("runs onboarding first while leaving the invitation cookie alone", async () => {
  mocks.resolve.mockResolvedValue({ returnTo: onboarding, tenantId: "verified-tenant" });
  const response = await GET(request());
  expect(mocks.resolve).toHaveBeenCalledWith(
    "Bearer fixture-session",
    handoff,
    "verified-tenant",
    { allowProvisioning: false }
  );
  expect(response.status).toBe(303);
  expect(response.headers.get("location")).toBe(onboarding);
  expect(response.headers.get("cache-control")).toContain("no-store");
  expect(response.headers.get("set-cookie")).toBeNull();
});

it("redirects a ready member to the issuer authorization endpoint", async () => {
  mocks.resolve.mockResolvedValue({ returnTo: handoff, tenantId: "verified-tenant" });
  const response = await GET(request());
  expect(response.status).toBe(303);
  expect(response.headers.get("location")).toBe(
    `https://issuer.fixture.test/oauth/authorize?txn=${id}`
  );
  expect(response.headers.get("cache-control")).toContain("no-store");
  expect(response.cookies.get("iw_pending_invitation")?.maxAge).toBe(0);
});
