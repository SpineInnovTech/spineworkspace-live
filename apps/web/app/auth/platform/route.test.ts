import { afterEach, beforeEach, expect, it, vi } from "vitest";
const mocks = vi.hoisted(() => ({ resolve: vi.fn(), hint: vi.fn() }));
vi.mock("@/lib/auth/post-auth-destination", async (original) => ({
  ...(await original<typeof import("@/lib/auth/post-auth-destination")>()),
  resolvePostAuthDestination: mocks.resolve,
}));
vi.mock("@/lib/auth/tenant-selection", () => ({ selectedTenantHint: mocks.hint }));
import { WorkspaceEntryError } from "@/lib/auth/post-auth-destination";
import { GET } from "./route";
const request = (path = "/auth/platform?target=integrations", auth = true) =>
  new Request(`https://app.fixture.test${path}`, {
    headers: auth ? { authorization: "Bearer fixture-session", "x-workbench-qa": "true" } : {},
  });
beforeEach(() => {
  vi.stubEnv("PLATFORM_CONSOLE_URL", "https://console.fixture.test");
  mocks.resolve.mockReset().mockResolvedValue({ tenantId: "verified-tenant" });
  mocks.hint.mockReset().mockResolvedValue("verified-tenant");
});
afterEach(() => vi.unstubAllEnvs());
it("rechecks membership with the credential-bound tenant hint and never provisions on GET", async () => {
  const response = await GET(request());
  expect(mocks.resolve).toHaveBeenCalledWith(
    "Bearer fixture-session",
    "/auth/platform?target=integrations",
    "verified-tenant",
    { allowProvisioning: false }
  );
  expect(response.status).toBe(303);
  expect(response.headers.get("location")).toBe("https://console.fixture.test/integrate");
  expect(response.headers.get("cache-control")).toContain("no-store");
  expect(response.headers.get("location")).not.toContain("fixture-session");
  expect(response.cookies.get("iw_pending_invitation")?.maxAge).toBe(0);
});
it("returns to sign-in without relying on QA hints or a cookie's presence", async () => {
  const response = await GET(request(undefined, false));
  expect(response.status).toBe(303);
  expect(response.headers.get("location")).toContain("/login?next=");
  expect(mocks.resolve).not.toHaveBeenCalled();
});
it.each([401, 403, 503])(
  "does not enter Console when verified identity returns %s",
  async (status) => {
    mocks.resolve.mockRejectedValue(new WorkspaceEntryError("workspace_identity_rejected", status));
    const response = await GET(request());
    expect(response.status).toBe(status === 401 ? 303 : status);
    expect(response.headers.get("location")).not.toBe("https://console.fixture.test/integrate");
    expect(response.headers.get("set-cookie")).toBeNull();
  }
);
it("does not contact identity for an invalid target or missing Console configuration", async () => {
  expect((await GET(request("/auth/platform?target=integrations&target=marketplace"))).status).toBe(
    400
  );
  vi.stubEnv("PLATFORM_CONSOLE_URL", "");
  expect((await GET(request())).status).toBe(503);
  expect(mocks.resolve).not.toHaveBeenCalled();
});
