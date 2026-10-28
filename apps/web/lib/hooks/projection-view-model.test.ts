import { describe, expect, it } from "vitest";
import { projectionEntityPlural, projectionViewModel } from "./projection-view-model";
import type { AuthorizedProjectionPayload } from "@/components/projections/domain-view-shell";
import type { ActiveContextBundle } from "@spineworkspace/context-contracts";
import { resolveOperationalKpi } from "@/components/l1/shared/operational-kpi-values";
function payload(extra: Record<string, unknown> = {}): AuthorizedProjectionPayload {
  return {
    workbench: {
      tenant_id: "tenant-a",
      workspace_id: "workspace-a",
      projection_id: "account-success",
      profile: {
        selectedView: { id: "cs-today", path: "cs-today", entity: "Account" },
        dimensions: { principalId: "principal-a" },
      },
      entities: {
        account_master: [
          {
            id: "account-1",
            name: "Actual projected account",
            tenant_id: "tenant-a",
            metadata: { health_score: 73, arr: 85000, id: "cannot-override-id" },
          },
        ],
      },
      signals: [],
      capabilities: [],
      relationships: [],
      timeline: [],
      actions: [],
      governance: [],
      knowledge: {},
      readiness: { overall_state: "live", overall_score: 80 },
      provenance: {},
      twinContext: { recent_proposals: [] },
      ...extra,
    },
    metadata: {},
  } as unknown as AuthorizedProjectionPayload;
}
function context(overrides: Record<string, unknown> = {}): ActiveContextBundle {
  return {
    tenantId: "tenant-a",
    principal: { principalId: "principal-a", workspaceId: "workspace-a" },
    projection: { projectionId: "account-success", viewId: "cs-today" },
    businessContext: {
      kpis: [
        {
          dimension: "net_revenue_retention",
          label: "Net Revenue Retention",
          currentValue: 0,
          unit: "%",
        },
      ],
    },
    ...overrides,
  } as unknown as ActiveContextBundle;
}
describe("Authorized domain view model", () => {
  it("uses one selected-context value per metric ID consistently in summary and editable tiles", () => {
    const model = projectionViewModel(payload({
      entities: { metric: [{ id: "metric-entity", metadata: { metricId: "net_revenue_retention", value: 80 } }] },
      kpis: [{ dimension: "net_revenue_retention", currentValue: 90 }],
    }), context());
    expect(model.metrics).toEqual([expect.objectContaining({ id: "net_revenue_retention", value: 0 })]);
    expect(model.summary).toMatchObject({ net_revenue_retention: 0, netRevenueRetention: 0 });
    expect(resolveOperationalKpi({ id: "nrr", metricId: "net_revenue_retention", label: "NRR", value: "—" }, model).value).toBe("0%");
  });

  it("does not retain an older summary value when the authoritative metric is unavailable", () => {
    const model = projectionViewModel(payload({
      summary: { net_revenue_retention: 90, netRevenueRetention: 90 },
      kpis: [{ dimension: "net_revenue_retention", value: 80 }, { dimension: "net_revenue_retention", status: "unavailable" }],
    }));
    expect(model.metrics).toEqual([expect.objectContaining({ id: "net_revenue_retention", value: undefined, status: "unavailable" })]);
    expect((model.summary as Record<string, unknown>).net_revenue_retention).toBeUndefined();
    expect((model.summary as Record<string, unknown>).netRevenueRetention).toBeUndefined();
  });

  it("exposes selected-route identity and metadata fields without losing entity authority", () => {
    const model = projectionViewModel(payload());
    expect(model).toMatchObject({
      activeViewId: "cs-today",
      activeViewPath: "cs-today",
      projectionId: "account-success",
      tenant_id: "tenant-a",
      workspace_id: "workspace-a",
    });
    expect(model.accounts).toEqual(model.account_masters);
    expect(model.selectedRecords).toEqual(model.accounts);
    expect((model.accounts as Record<string, unknown>[])[0]).toMatchObject({
      id: "account-1",
      name: "Actual projected account",
      healthScore: 73,
      arr: 85000,
      tenant_id: "tenant-a",
    });
    expect((model.summary as Record<string, unknown>).pipelineValue).toBeUndefined();
  });
  it("binds explicit zero-valued business metrics by dimension instead of record counts", () => {
    const model = projectionViewModel(payload(), context());
    expect(model.metrics).toContainEqual(
      expect.objectContaining({ id: "net_revenue_retention", value: 0, unit: "%" })
    );
    expect(model.summary).toMatchObject({
      totalEntities: 1,
      net_revenue_retention: 0,
      netRevenueRetention: 0,
    });
  });
  it.each([
    { tenantId: "tenant-b" },
    { principal: { principalId: "principal-b", workspaceId: "workspace-a" } },
    { principal: { principalId: "principal-a", workspaceId: "workspace-b" } },
    { projection: { projectionId: "finance", viewId: "cs-today" } },
    { projection: { projectionId: "account-success", viewId: "another-view" } },
  ])("rejects metrics from a different authority or selected view: %j", (override) => {
    expect(projectionViewModel(payload(), context(override)).metrics).toEqual([]);
  });
  it("retains explicit domain summary and chart read models without inventing absent series", () => {
    const trend = [{ month: "October", revenue: 85000 }];
    const model = projectionViewModel(
      payload({ summary: { pipelineValue: 12500 }, monthlyTrend: trend })
    );
    expect(model.summary).toMatchObject({ pipelineValue: 12500 });
    expect(model.monthlyTrend).toEqual(trend);
    expect(model.waterfall).toBeUndefined();
  });
  it("does not substitute unrelated records when the selected entity collection is empty", () => {
    const input = payload();
    input.workbench.profile.selectedView!.entity = "Invoice";
    expect(projectionViewModel(input).selectedRecords).toEqual([]);
  });
  it("adapts authorized opportunity and chart collection names for the existing views", () => {
    const model = projectionViewModel(
      payload({
        entities: {
          opportunity: [
            {
              id: "deal-1",
              name: "Projected opportunity",
              metadata: { close_date: "2026-11-01", account_name: "Projected account" },
            },
          ],
          monthly_trend: [{ id: "month-1", metadata: { month: "October", revenue: 100 } }],
        },
      })
    );
    expect(model.deals).toEqual(model.opportunities);
    expect((model.deals as Record<string, unknown>[])[0]).toMatchObject({
      closeDate: "2026-11-01",
      accountName: "Projected account",
    });
    expect(model.monthlyTrend).toEqual([
      expect.objectContaining({ month: "October", revenue: 100 }),
    ]);
    expect(projectionEntityPlural("opportunity")).toBe("opportunities");
  });
});
