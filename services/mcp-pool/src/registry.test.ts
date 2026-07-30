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

/**
 * Provider Management, Integration Management and Spine all declare
 * `connections.*` / `connectors.*`. First-registered-wins would silently route
 * canonical Spine traffic to whichever bound first.
 */
describe("MCP Pool capability collisions", () => {
  const shared = (id: string): MCPServiceManifest => ({
    id,
    name: id,
    version: "1.0.0",
    visibility: "internal",
    capabilities: [{ name: "connections.list", version: "1.0.0", plane: "operational" }],
  });

  const context = { tenantId: "tenant-a", userId: "user-a", plane: "operational" as const };

  const collidingRegistry = () => {
    const registry = new Registry();
    registry.register(shared("provider-management"), "PROVIDER_MANAGEMENT", [], []);
    registry.register(shared("spine"), "SPINE", [], []);
    return registry;
  };

  it("refuses to guess between two services offering the same capability", () => {
    const result = collidingRegistry().resolveWithGovernance(
      { capability: "connections.list" },
      context
    );

    expect(result).toEqual({
      status: "error",
      error:
        'Capability "connections.list" is provided by 2 services ' +
        '(provider-management, spine); specify "service" to choose one',
    });
  });

  it("resolves to the named service when the query disambiguates", () => {
    const result = collidingRegistry().resolveWithGovernance(
      { capability: "connections.list", service: "spine" },
      context
    );

    expect("status" in result).toBe(false);
    if ("status" in result) return;
    expect(result.targetBinding).toBe("SPINE");
  });

  it("still resolves an unambiguous capability without a service hint", () => {
    const registry = new Registry();
    registry.register(shared("spine"), "SPINE", [], []);

    expect(registry.resolve({ capability: "connections.list" })?.targetBinding).toBe("SPINE");
  });
});
