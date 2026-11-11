import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
const gateway = vi.hoisted(() => ({ fetch: vi.fn() }));
vi.mock("@/lib/server/gateway-transport", () => ({
  configuredGatewayOrigin: () => "https://gateway.fixture.test",
  resolveGatewayFetcher: async () => gateway.fetch,
}));
import { verifyRenewalScope } from "./renewal-scope";
const scope = { userId: "person-a", tenantId: "tenant-a", workspaceId: "workspace-a" };
beforeEach(() => gateway.fetch.mockReset());
afterEach(() => vi.restoreAllMocks());

describe("renewal current Gateway scope", () => {
  it("uses the new credential and selected tenant to read current owner authority", async () => {
    gateway.fetch.mockResolvedValue(Response.json({ actor_id: scope.userId, actor_type: "human", tenant_id: scope.tenantId, workspace_id: scope.workspaceId }));
    expect(await verifyRenewalScope("new.fixture.jwt", scope)).toEqual({ ok: true });
    expect(gateway.fetch).toHaveBeenCalledWith("https://gateway.fixture.test/api/v1/workbench/actor", expect.objectContaining({
      cache: "no-store", headers: { Authorization: "Bearer new.fixture.jwt", "x-tenant-id": scope.tenantId, "x-expected-workspace-id": scope.workspaceId },
    }));
  });
  it.each([
    { actor_id: "other" }, { tenant_id: "other" }, { workspace_id: "other" }, { actor_type: "host" },
  ])("refuses a changed current scope: %j", async change => {
    gateway.fetch.mockResolvedValue(Response.json({ actor_id: scope.userId, actor_type: "human", tenant_id: scope.tenantId, workspace_id: scope.workspaceId, ...change }));
    expect(await verifyRenewalScope("new.fixture.jwt", scope)).toEqual({ ok: false, status: 403 });
  });
  it.each([401, 403, 503])("preserves denial or unavailability: %s", async status => {
    gateway.fetch.mockResolvedValue(Response.json({}, { status }));
    expect(await verifyRenewalScope("new.fixture.jwt", scope)).toEqual({ ok: false, status });
  });
  it("fails closed when current authority cannot be read", async () => {
    gateway.fetch.mockRejectedValue(new Error("fixture outage"));
    expect(await verifyRenewalScope("new.fixture.jwt", scope)).toEqual({ ok: false, status: 503 });
  });
});
