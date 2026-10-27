import { describe, expect, it } from "vitest";
import {
  CUSTOMER_ZERO_TENANT_ID,
  externalWorkspaceTenantId,
  resolveSessionIdentity,
  workspaceEntryPath,
} from "./session-identity";

describe("resolveSessionIdentity", () => {
  it.each(["/workspace/../admin", "/workspace/%2e%2e/admin", "/workspace/work/sales/%2e%2e/finance/dashboard", "/workspace/%2f..%2fadmin"])("rejects a browser-normalized return path %s", (path) => {
    expect(workspaceEntryPath(path)).toBe("/workspace/my-work");
  });
  it("does not map a spineworkspace.com email onto Customer Zero", () => {
    expect(
      resolveSessionIdentity({ sub: "user-1", email: "ada@spineworkspace.com" })
    ).toMatchObject({
      tenantId: null,
      needsWorkspace: true,
      needsTenantSelection: false,
    });
  });

  it("uses Customer Zero only when it is the verified membership", () => {
    expect(
      resolveSessionIdentity({
        sub: "user-1",
        email: "ada@spineworkspace.com",
        tenants: { "iw-customer-zero": {} },
      })
    ).toMatchObject({
      tenantId: CUSTOMER_ZERO_TENANT_ID,
      needsWorkspace: false,
      needsTenantSelection: false,
    });
  });

  it("uses a general user's own Descope tenant", () => {
    expect(
      resolveSessionIdentity({
        sub: "user-2",
        email: "ada@example.com",
        tenants: [{ id: "tenant-acme" }],
      })
    ).toMatchObject({
      tenantId: "tenant-acme",
      needsWorkspace: false,
      needsTenantSelection: false,
    });
  });

  it("does not turn a new external user into Customer Zero", () => {
    const identity = resolveSessionIdentity({
      sub: "user-3",
      email: "ada@example.com",
      iss: "https://api.descope.com/example",
    });
    expect(identity.tenantId).toBeNull();
    expect(identity.needsWorkspace).toBe(true);
    expect(identity.tenantId).not.toBe(CUSTOMER_ZERO_TENANT_ID);
  });

  it("does not default a multi-tenant user onto Customer Zero or the first tenant", () => {
    const identity = resolveSessionIdentity({
      sub: "user-4",
      email: "ada@spineworkspace.com",
      tenants: { "tenant-acme": {}, "iw-customer-zero": {} },
    });
    expect(identity.tenantId).toBeNull();
    expect(identity.needsTenantSelection).toBe(true);
    expect(identity.needsWorkspace).toBe(false);
  });
});

describe("external workspace", () => {
  it("mints a tenant id that is not Customer Zero", () => {
    expect(externalWorkspaceTenantId("User 3")).toBe("tenant-user-3");
    expect(externalWorkspaceTenantId("User 3")).not.toBe(CUSTOMER_ZERO_TENANT_ID);
  });

  it("sends a finished signup into My Work", () => {
    expect(workspaceEntryPath(null)).toBe("/workspace/my-work");
    expect(workspaceEntryPath("/workspace/work/sales/dashboard")).toBe(
      "/workspace/work/sales/dashboard"
    );
    expect(workspaceEntryPath("https://evil.example")).toBe("/workspace/my-work");
  });
});
