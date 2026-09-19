/**
 * Business Context Enricher — First-Class KPI Sourcing Test (G-19)
 *
 * Asserts that a projected entity's business context surfaces the tenant's
 * governing first-class KPIs (sourced from spine.kpi_records via the Pipeline
 * read binding) IN ADDITION to the existing template/entity-level KPI
 * dimensions, and that the enricher degrades gracefully when no binding is
 * present (existing behaviour preserved).
 */

import { describe, it, expect } from "vitest";
import { BusinessContextEnricher } from "./business-context-enricher";

function makeRequest() {
  return {
    tenant_id: "tenant-abc",
    department: "customer-success",
    include: {},
    options: {},
  } as any;
}

describe("BusinessContextEnricher first-class KPI sourcing", () => {
  it("surfaces first-class KPIs from the Pipeline read path alongside template KPIs", async () => {
    const pipeline = {
      fetch: async (_url: string, _init?: any) =>
        new Response(
          JSON.stringify({
            kpis: [
              {
                kpi_id: "kpi-tenant-abc-nrr-acct-001-monthly",
                tenant_id: "tenant-abc",
                domain: "CustomerSuccess",
                metric_name: "Net Revenue Retention",
                metric_key: "nrr",
                value: 96,
                unit: "%",
                target_value: 110,
                trend: "down",
                entity_type: "Account",
                entity_id: "acct-001",
                freshness_at: "2026-09-06T00:00:00.000Z",
                updated_at: "2026-09-06T00:00:00.000Z",
              },
            ],
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        ),
    };

    const enricher = new BusinessContextEnricher({ PIPELINE: pipeline });
    const ctx = await enricher.enrich([], makeRequest());

    const firstClass = ctx.kpis.find(
      (k) => k.id === "firstclass_kpi-tenant-abc-nrr-acct-001-monthly"
    );
    expect(firstClass).toBeDefined();
    expect(firstClass!.name).toBe("Net Revenue Retention");
    expect(firstClass!.current_value).toBe(96);
    expect(firstClass!.entity_id).toBe("acct-001");
    expect(firstClass!.trend).toBe("down");

    // Template KPIs remain intact (backward compatible).
    expect(ctx.kpis.some((k) => k.id.startsWith("kpi_tenant-abc_"))).toBe(true);
  });

  it("degrades gracefully (template-only) when no Pipeline binding is present", async () => {
    const enricher = new BusinessContextEnricher({});
    const ctx = await enricher.enrich([], makeRequest());

    expect(ctx.kpis.length).toBeGreaterThan(0);
    expect(ctx.kpis.some((k) => k.id.startsWith("firstclass_"))).toBe(false);
  });
});
