import { describe, expect, it } from "vitest";
import { Pool } from "./pool";
import { Registry } from "./registry";
import type { MCPServiceManifest } from "./types";

const manifest: MCPServiceManifest = {
  id: "scoped-service",
  name: "Scoped Service",
  version: "1.0.0",
  description: "AI search operations with an explicitly operational capability",
  visibility: "internal",
  capabilities: [
    {
      name: "records.list",
      version: "1.0.0",
      plane: "operational",
    },
  ],
};

describe("MCP Pool governance scopes", () => {
  it("preserves tenant and user allowlists through Pool registration", () => {
    const pool = new Pool();

    const result = pool.register(manifest, "SCOPED_SERVICE", ["tenant-a"], ["user-a"]);

    expect(result.success).toBe(true);
    if (!result.success) return;
    expect(result.entry.allowedTenants).toEqual(["tenant-a"]);
    expect(result.entry.allowedUsers).toEqual(["user-a"]);
  });

  it("denies a tenant outside the registered service scope", () => {
    const registry = new Registry();
    registry.register(manifest, "SCOPED_SERVICE", ["tenant-a"], []);

    const result = registry.resolveWithGovernance(
      { capability: "records.list" },
      { tenantId: "tenant-b", userId: "user-a", plane: "operational" }
    );

    expect(result).toEqual({
      status: "error",
      error: 'Tenant "tenant-b" is not allowed to invoke service "scoped-service"',
    });
  });

  it("denies a user outside the registered service scope", () => {
    const registry = new Registry();
    registry.register(manifest, "SCOPED_SERVICE", [], ["user-a"]);

    const result = registry.resolveWithGovernance(
      { capability: "records.list" },
      { tenantId: "tenant-a", userId: "user-b", plane: "operational" }
    );

    expect(result).toEqual({
      status: "error",
      error: 'User "user-b" is not allowed to invoke service "scoped-service"',
    });
  });

  it("honors an explicit operational plane even when the service description mentions AI", () => {
    const registry = new Registry();
    registry.register(manifest, "SCOPED_SERVICE", ["tenant-a"], ["user-a"]);

    const result = registry.resolveWithGovernance(
      { capability: "records.list" },
      { tenantId: "tenant-a", userId: "user-a", plane: "operational" }
    );

    expect("status" in result).toBe(false);
    if ("status" in result) return;
    expect(result.targetBinding).toBe("SCOPED_SERVICE");
  });

  it("enforces workspace, role, and development-plane isolation + immediate revocation", () => {
    const registry = new Registry();
    registry.register(manifest, "SCOPED_SERVICE", ["tenant-a"], ["user-a"], {
      allowedWorkspaces: ["ws-1"],
      allowedRoles: ["admin", "owner"],
      plane: "operational",
    });

    // Wrong workspace denied
    expect(
      registry.resolveWithGovernance(
        { capability: "records.list" },
        { tenantId: "tenant-a", userId: "user-a", workspaceId: "ws-other", roles: ["admin"] }
      )
    ).toMatchObject({ status: "error" });

    // Wrong role denied
    expect(
      registry.resolveWithGovernance(
        { capability: "records.list" },
        { tenantId: "tenant-a", userId: "user-a", workspaceId: "ws-1", roles: ["viewer"] }
      )
    ).toMatchObject({ status: "error" });

    // Authorized workspace + role allowed
    expect(
      registry.resolveWithGovernance(
        { capability: "records.list" },
        { tenantId: "tenant-a", userId: "user-a", workspaceId: "ws-1", roles: ["admin"] }
      )
    ).toMatchObject({ targetBinding: "SCOPED_SERVICE" });

    // Service revocation denies immediately and hides from registry listing
    expect(registry.revokeService("scoped-service", "security_incident")).toBe(true);
    expect(
      registry.resolveWithGovernance(
        { capability: "records.list" },
        { tenantId: "tenant-a", userId: "user-a", workspaceId: "ws-1", roles: ["admin"] }
      )
    ).toMatchObject({ status: "error" });
    expect(
      registry.listRegistryEntries({
        tenantId: "tenant-a",
        userId: "user-a",
        workspaceId: "ws-1",
        roles: ["admin"],
      })
    ).toEqual([]);

    // Tenant revocation denies immediately across remaining active services
    const pool = new Pool();
    const generalManifest: MCPServiceManifest = {
      id: "general-svc",
      name: "General Service",
      version: "1.0.0",
      visibility: "internal",
      capabilities: [{ name: "general.read", version: "1.0.0", plane: "operational", machineClient: true }],
    };
    const reg = pool.register(generalManifest, "GENERAL");
    expect(reg.success).toBe(true);
    if (!reg.success) return;
    // Also verify manifest-loader preserves capability flags (plane, machineClient)
    expect(reg.entry.manifest.capabilities[0]).toMatchObject({
      plane: "operational",
      machineClient: true,
    });
    pool.revokeTenant("tenant-x", "billing_suspended");
    expect(
      pool.registry.resolveWithGovernance(
        { capability: "general.read" },
        { tenantId: "tenant-x", userId: "user-x" }
      )
    ).toMatchObject({ status: "error" });
    expect(pool.registryEntries({ tenantId: "tenant-x", userId: "user-x" })).toEqual([]);
  });
});
