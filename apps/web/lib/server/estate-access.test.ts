import { describe, expect, it, vi } from "vitest";
import { readEstateAccess, estateUpstreamPath } from "./estate-access";

describe("estate authority", () => {
  it("requires a credential before contacting an authority", async () => {
    const authority = vi.fn();
    expect((await readEstateAccess(new Headers(), authority, "https://gateway.test")).status).toBe(401);
    expect(authority).not.toHaveBeenCalled();
  });
  it.each(["member", "admin", "owner", "founder", "operator"])("does not infer estate access from %s", async (role) => {
    const authority = vi.fn(async () => Response.json({ actor_id: "u1", tenant_id: "t1", roles: [role] }));
    expect((await readEstateAccess(new Headers({ cookie: "DS=verified" }), authority, "https://gateway.test")).status).toBe(403);
  });
  it("requires an explicit platform-scoped permission from the verified authority", async () => {
    const authority = vi.fn(async () => Response.json({ actor_id: "u1", tenant_id: "t1", authorization_scope: "platform", permissions: ["platform:estate:read"] }));
    expect((await readEstateAccess(new Headers({ cookie: "DS=verified", "x-platform-role": "admin" }), authority, "https://gateway.test")).status).toBe(200);
    expect(new Headers(authority.mock.calls[0]?.[1]?.headers).get("authorization")).toBe("Bearer verified");
    expect(new Headers(authority.mock.calls[0]?.[1]?.headers).has("x-platform-role")).toBe(false);
  });
  it("fails closed when verification is unavailable", async () => {
    expect((await readEstateAccess(new Headers({ authorization: "Bearer verified" }), async () => new Response(null, { status: 500 }), "https://gateway.test")).status).toBe(503);
  });
  it("restricts the estate adapter to known service endpoints", () => {
    expect(estateUpstreamPath("platform", ["connections"], "GET")).toBe("/api/v1/connections");
    expect(estateUpstreamPath("gateway", ["health", "ready"], "GET")).toBe("/health/ready");
    expect(estateUpstreamPath("platform", ["keys"], "POST")).toBeNull();
    expect(estateUpstreamPath("gateway", ["..", "secrets"], "GET")).toBeNull();
  });
});
