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
});
