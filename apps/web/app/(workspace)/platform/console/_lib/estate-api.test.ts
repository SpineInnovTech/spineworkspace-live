import { afterEach, describe, expect, it, vi } from "vitest";
import { getEstateOverview, getEstateStatus, getOrganizations } from "./estate-api";
afterEach(() => vi.unstubAllGlobals());
describe("migrated estate client", () => {
  it("uses the same-origin session adapter and preserves returned tenant identity", async () => {
    const transport = vi.fn(async () => Response.json({ tenantId: "verified-tenant", tenant: { name: "Verified organization" } }));
    vi.stubGlobal("fetch", transport);
    expect(await getOrganizations()).toMatchObject([{ id: "verified-tenant", name: "Verified organization" }]);
    expect(transport).toHaveBeenCalledWith("/api/estate/platform/workspace/discovery", expect.objectContaining({ credentials: "include", headers: { Accept: "application/json" } }));
  });
  it.each([401, 403, 503])("keeps a refused %s read distinct from an empty estate", async (status) => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response(null, { status })));
    await expect(getOrganizations()).rejects.toThrow();
  });
  it("keeps a successful empty discovery empty", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => Response.json({})));
    expect(await getOrganizations()).toEqual([]);
  });
  it("does not report zero connections or approvals when their service fails", async () => {
    vi.stubGlobal("fetch", vi.fn(async (url: string) => {
      if (url.endsWith("/health/ready")) return Response.json({ status: "ready" });
      if (url.endsWith("/workspace/discovery")) return Response.json({ tenantId: "verified-tenant" });
      return new Response(null, { status: 503 });
    }));
    await expect(getEstateOverview()).rejects.toThrow("unavailable");
  });
  it("does not present a denied status read as a successful empty estate", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response(null, { status: 403 })));
    await expect(getEstateStatus()).rejects.toThrow();
  });
});
