import { describe, expect, it } from "vitest";
import {
  buildDescopeOwnerBindSql,
  buildDomainSql,
  DEMO,
  DEMO_OWNER_DESCOPE_PRINCIPAL,
} from "../../../scripts/uat/seed-demo-tenant";
import { buildNeonResetSql, buildNeonSeedSql } from "../../../scripts/uat/seed-demo-tenant-neon";

describe("demo tenant platform seed", () => {
  const sql = buildDomainSql(
    new Set(["tenant_integrations", "tenant_connections", "spine_entities", "tenant_spine_config"]),
    new Set(["tenant_id", "tenant_slug"])
  );

  it("binds the demo owner to the demo tenant and does not touch Customer Zero", () => {
    expect(sql).toContain(DEMO.tenantId);
    expect(sql).toContain(DEMO.principalId);
    expect(sql).not.toMatch(/customer-zero|customer_zero/i);
    const bind = buildDescopeOwnerBindSql();
    expect(bind).toContain(DEMO_OWNER_DESCOPE_PRINCIPAL);
    expect(bind).toContain(DEMO.tenantId);
    expect(bind).not.toMatch(/customer-zero|customer_zero/i);
  });

  it("seeds the providers the runtime wiring can activate, plus platform spine rows", () => {
    expect(sql).toContain(`"salesforce"`);
    expect(sql).toContain(`"slack"`);
    expect(sql).toContain("Northwind renewal brief (DEMO)");
    expect(sql).toContain("Renewal desk agent (DEMO)");
    expect(sql).toContain("Workspace reasoning model (DEMO)");
    expect(sql).toContain("Renewal risk digest (DEMO)");
    expect(sql).toContain("Account health normalize (DEMO)");
    expect(sql).toContain("Approve renewal save plan (DEMO)");
    expect(sql).toContain("Workbench runtime binding (DEMO)");
    expect(sql).toContain("Spine MCP binding (DEMO)");
    expect(sql).toContain("INSERT INTO tenant_integrations");
    expect(sql).toContain("INSERT INTO tenant_connections");
  });

  it("seeds a Neon continuity run for the same tenant and resets only that tenant", () => {
    const neon = buildNeonSeedSql();
    expect(neon).toContain("spine.continuity_runs");
    expect(neon).toContain(DEMO.tenantId);
    expect(neon).toContain("salesforce.account.update");
    expect(neon).not.toMatch(/customer-zero|customer_zero/i);
    const reset = buildNeonResetSql();
    expect(reset).toContain("DELETE FROM spine.continuity_runs");
    expect(reset).toContain(DEMO.tenantId);
  });
});
