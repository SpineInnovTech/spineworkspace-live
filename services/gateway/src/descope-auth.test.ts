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
      { surface: "spineworkspace-web" }
    );

    expect(principal).toEqual({
      userId: "user-nirmal-cz",
      email: "nirmal@spineworkspace.com",
      name: "Nirmal",
      roles: ["founder"],
      tenantId: "iw-customer-zero",
      organizationId: "spineworkspace",
      surface: "spineworkspace-web",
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
      { surface: "spineworkspace-web" }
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
      { surface: "spineworkspace-api" }
    );

    expect(principal.tenantId).toBe("tenant-abc");
  });

  it("resolves tenant binding for host access keys without email (canon 26)", () => {
    // Host access keys exchange to claims carrying `dct`/tenants but no email —
    // the tenants claim is the trusted membership binding, not the email domain.
    const principal = mapDescopePrincipal(
      {
        userId: "K3JtshKyoK4xLkBggqbwYv2j0clQ",
        name: "iw-host-devin",
        roles: ["host"],
        tenants: [{ id: "iw-customer-zero" }],
      },
      { surface: "spineworkspace-api" }
    );

    expect(principal.tenantId).toBe("iw-customer-zero");
    expect(principal.organizationId).toBe("spineworkspace");
    expect(principal.roles).toEqual(["host"]);
  });

  it("assigns the 'host' identity class to access-key principals carrying no roles", () => {
    // Real exchange output has no roles — the identity class must materialize
    // so host-scoped gates (fetch_secret_refs) can distinguish runtime from
    // human actors. "host" is narrower than member, not a privilege grant.
    const principal = mapDescopePrincipal(
      {
        userId: "K3JtshKyoK4xLkBggqbwYv2j0clQ",
        name: "iw-host-devin",
        tenants: [{ id: "iw-customer-zero" }],
      },
      { surface: "spineworkspace-api" }
    );

    expect(principal.tenantId).toBe("iw-customer-zero");
    expect(principal.roles).toEqual(["host"]);
  });

  it("does not assign 'host' to a human session that simply lacks email", () => {
    // A principal with email but no roles stays roleless — 'host' only
    // materializes for the access-key shape (no email + tenant binding).
    const principal = mapDescopePrincipal(
      { userId: "u-1", email: "nirmal@spineworkspace.com", tenants: [] },
      { surface: "spineworkspace-web" }
    );
    expect(principal.roles).toEqual([]);
  });

  it("classifies Customer Zero tenant from email without granting a role", () => {
    // Email domain identifies the tenant; it never grants privileges.
    expect(classifyTenantFromDescope("nirmal@spineworkspace.com")).toEqual({
      tenantId: "iw-customer-zero",
      organizationId: "spineworkspace",
      roles: [],
    });
  });

  it("returns empty classification for missing email", () => {
    expect(classifyTenantFromDescope(undefined)).toEqual({ tenantId: "", roles: [] });
  });
});
