import { describe, it, expect } from "vitest";
import { mapDescopePrincipal, classifyTenantFromDescope } from "./descope-auth";

describe("Descope auth adapter", () => {
  it("maps Customer Zero email to canonical tenant/organization", () => {
    const principal = mapDescopePrincipal(
      {
        userId: "user-nirmal-cz",
        email: "nirmal@integratewise.ai",
        name: "Nirmal",
        roles: ["founder"],
      },
      { surface: "integratewise-web" }
    );

    expect(principal).toEqual({
      userId: "user-nirmal-cz",
      email: "nirmal@integratewise.ai",
      name: "Nirmal",
      roles: ["founder"],
      tenantId: "iw-customer-zero",
      organizationId: "integratewise",
      surface: "integratewise-web",
      issuedAt: expect.any(Number),
      expiresAt: expect.any(Number),
    });
  });

  it("maps external email to tenant id derived from local part", () => {
    const principal = mapDescopePrincipal(
      {
        userId: "user-123",
        email: "operator@example.com",
        name: "Operator",
      },
      { surface: "integratewise-web" }
    );

    expect(principal.tenantId).toBe("tenant-operator");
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

  it("classifies Customer Zero tenant from email", () => {
    expect(classifyTenantFromDescope("nirmal@integratewise.ai")).toEqual({
      tenantId: "iw-customer-zero",
      organizationId: "integratewise",
      roles: ["owner"],
    });
  });

  it("returns empty classification for missing email", () => {
    expect(classifyTenantFromDescope(undefined)).toEqual({ tenantId: "", roles: [] });
  });
});
