import { describe, expect, it } from "vitest";
import {
  CUSTOMER_ZERO_TENANT_ID,
  externalWorkspaceTenantId,
  resolveSessionIdentity,
  workspaceEntryPath,
} from "./session-identity";

describe("resolveSessionIdentity", () => {
  it("keeps a Customer Zero email on the Customer Zero tenant", () => {
    expect(
      resolveSessionIdentity({ sub: "user-1", email: "ada@spineworkspace.com" })
    ).toMatchObject({
      tenantId: CUSTOMER_ZERO_TENANT_ID,
      needsWorkspace: false,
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
