/**
 * S5 — cross-tenant MCP invocation denial at the real Pool invocation router.
 *
 * Both tenants are intentionally registered as allowed users of the service:
 * the request must still be denied when it targets a different tenant without
 * explicit cross-tenant capability authorization. A denied call must never
 * resolve or invoke the downstream Cloudflare service binding.
 */
import { describe, expect, it } from "vitest";
import { Pool } from "./pool";
import type { MCPServiceManifest } from "./types";

const manifest: MCPServiceManifest = {
  id: "s5-tenant-scoped-service",
  name: "S5 Tenant Scoped Service",
  version: "1.0.0",
  visibility: "internal",
  capabilities: [{
    name: "records.list",
    version: "1.0.0",
    plane: "operational",
    machineClient: false,
    // crossTenant deliberately absent: deny by default.
  }],
};

describe("S5: cross-tenant MCP dispatch boundary", () => {
  it("denies a cross-tenant invocation before resolving any downstream binding", async () => {
    const pool = new Pool();
    const registered = pool.register(manifest, "S5_INTERNAL", ["tenant-a", "tenant-b"], ["user-a"]);
    expect(registered.success).toBe(true);

    let bindingResolutionCount = 0;
    const result = await pool.invoke({
      capability: "records.list",
      args: {},
      context: {
        tenantId: "tenant-a",
        targetTenantId: "tenant-b",
        userId: "user-a",
        plane: "operational",
        correlationId: "s5_cross_tenant_001",
      },
    }, () => {
      bindingResolutionCount += 1;
      return undefined;
    });

    expect(result.status).toBe("error");
    expect(result.code).toBe("governance_denied");
    expect(result.error).toContain("Cross-tenant invocation is not allowed");
    expect(bindingResolutionCount).toBe(0);
    expect(result.targetService).toBeUndefined();
  });
});
