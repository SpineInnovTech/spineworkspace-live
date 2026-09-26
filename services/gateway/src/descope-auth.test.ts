import { describe, it, expect } from "vitest";
import { mapDescopePrincipal, classifyTenantFromDescope } from "./descope-auth";

describe("Descope auth adapter", () => {
  it("maps Customer Zero email to canonical tenant/organization", () => {
    const principal = mapDescopePrincipal(
      {
        userId: "user-nirmal-cz",
        email: "nirmal@spineworkspace.com",
        name: "Nirmal",
        roles: ["founder"],
      },
      { surface: "integratewise-web" }
    );

    expect(principal).toEqual({
      userId: "user-nirmal-cz",
      email: "nirmal@spineworkspace.com",
      name: "Nirmal",
      roles: ["founder"],
      tenantId: "iw-customer-zero",
      organizationId: "integratewise",
      surface: "integratewise-web",
      issuedAt: expect.any(Number),
      expiresAt: expect.any(Number),
    });
  });

  it("does not fabricate a tenant from an external email (deny-by-default)", () => {
    const principal = mapDescopePrincipal(
      {
        userId: "user-123",
        email: "operator@example.com",
        name: "Operator",
      },
      { surface: "integratewise-web" }
    );

    // Authentication is not tenant membership: without a trusted Descope
    // tenant binding the tenant stays empty and the AuthorityResolver denies.
    expect(principal.tenantId).toBe("");
    expect(principal.organizationId).toBeUndefined();
    expect(principal.roles).toEqual([]);
  });

  it("prefers tenant ids from Descope tenants payload when provided", () => {
    const principal = mapDescopePrincipal(
      {
        userId: "user-123",
        email: "operator@example.com",
        tenants: ["tenant-abc", { id: "tenant-xyz" }],
      },
      { surface: "integratewise-api" }
    );

    expect(principal.tenantId).toBe("tenant-abc");
  });

  it("classifies Customer Zero tenant from email without granting a role", () => {
    // Email domain identifies the tenant; it never grants privileges.
    expect(classifyTenantFromDescope("nirmal@spineworkspace.com")).toEqual({
      tenantId: "iw-customer-zero",
      organizationId: "integratewise",
      roles: [],
    });
  });

  it("returns empty classification for missing email", () => {
    expect(classifyTenantFromDescope(undefined)).toEqual({ tenantId: "", roles: [] });
  });
});
