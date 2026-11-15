import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
const gateway = vi.hoisted(() => ({ fetch: vi.fn(), resolve: vi.fn() }));
vi.mock("@/lib/server/gateway-transport", () => ({ configuredGatewayOrigin: () => "https://gateway.example.test", resolveGatewayFetcher: gateway.resolve }));
import { resolvePostAuthDestination } from "./post-auth-destination";

describe("organization choice during platform session exchange", () => {
  beforeEach(() => { gateway.fetch.mockReset(); gateway.resolve.mockReset(); gateway.resolve.mockResolvedValue(gateway.fetch); });
  afterEach(() => vi.clearAllMocks());
  it("returns authorized choices without provisioning or picking the first organization", async () => {
    gateway.fetch.mockResolvedValue(Response.json({ user: { id: "person" }, needsTenantSelection: true, tenants: [{ id: "tenant-a", name: "Organization A" }, { id: "tenant-b", name: "Organization B" }] }));
    await expect(resolvePostAuthDestination("Bearer fixture", "/workspace/work/finance/dashboard")).rejects.toMatchObject({ code: "tenant_selection_required", status: 409, tenants: [{ id: "tenant-a", name: "Organization A" }, { id: "tenant-b", name: "Organization B" }] });
    expect(gateway.fetch).toHaveBeenCalledOnce();
    expect(gateway.resolve).toHaveBeenCalledWith(undefined, { tenantSelection: false });
  });
  it("forwards the explicit choice for verified membership and retains the return path", async () => {
    gateway.fetch.mockResolvedValue(Response.json({ user: { id: "person" }, tenant_id: "tenant-b", work_profile: { role: "finance" } }));
    const next = "/workspace/work/finance/dashboard?filter=mine#today";
    expect(await resolvePostAuthDestination("Bearer fixture", next, "tenant-b")).toMatchObject({ returnTo: next, tenantId: "tenant-b" });
    expect(new Headers(gateway.fetch.mock.calls[0][1].headers).get("x-tenant-id")).toBe("tenant-b");
    expect(gateway.fetch).toHaveBeenCalledOnce();
  });
  it("fails closed on a rejected choice without creating another organization", async () => {
    gateway.fetch.mockResolvedValue(Response.json({ error: "tenant_selection_rejected" }, { status: 403 }));
    await expect(resolvePostAuthDestination("Bearer fixture", "/workspace", "foreign-tenant")).rejects.toMatchObject({ code: "workspace_identity_rejected", status: 403 });
    expect(gateway.fetch).toHaveBeenCalledOnce();
  });
});
