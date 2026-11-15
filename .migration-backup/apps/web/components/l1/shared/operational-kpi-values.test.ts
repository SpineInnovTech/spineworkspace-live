import { describe, expect, it } from "vitest";
import { resolveOperationalKpi } from "./operational-kpi-values";
const retention = {
  id: "retention-tile",
  metricId: "net_revenue_retention",
  label: "Net Revenue Retention",
  value: "—",
  subtext: "Awaiting projection",
};
const pipeline = {
  id: "pipeline-tile",
  metricId: "pipeline_value",
  label: "Active Pipeline",
  value: "—",
};
const data = {
  metrics: [
    { id: "pipeline_value", value: 25000 },
    { id: "net_revenue_retention", value: 0, unit: "%" },
  ],
  summary: { totalEntities: 8, readinessScore: 92 },
};
describe("Operational metric bindings", () => {
  it("keeps domain KPI meanings correct when definitions are reordered", () => {
    expect([pipeline, retention].map((kpi) => resolveOperationalKpi(kpi, data).value)).toEqual([
      "25000",
      "0%",
    ]);
    expect([retention, pipeline].map((kpi) => resolveOperationalKpi(kpi, data).value)).toEqual([
      "0%",
      "25000",
    ]);
  });
  it("never substitutes generic counts or readiness for an unbound business KPI", () => {
    expect(
      resolveOperationalKpi(retention, { summary: { totalEntities: 8, readinessScore: 92 } })
    ).toEqual(retention);
  });
  it("preserves an explicitly supplied value when no new binding is present", () => {
    expect(
      resolveOperationalKpi({ ...retention, value: "103%", subtext: "Projected retention" }, null)
        .value
    ).toBe("103%");
  });
  it("represents unavailable or stale metrics without inventing a trend", () => {
    expect(
      resolveOperationalKpi(retention, {
        metrics: [{ id: "net_revenue_retention", status: "restricted" }],
      })
    ).toMatchObject({ value: "—", subtext: "Metric unavailable" });
    expect(
      resolveOperationalKpi(retention, {
        metrics: [{ id: "net_revenue_retention", value: 103, unit: "%", status: "stale" }],
      })
    ).toMatchObject({ value: "103%", subtext: "Stale projection" });
  });
  it("uses an explicit named summary binding, including an actual zero", () => {
    expect(
      resolveOperationalKpi(
        { ...pipeline, summaryKey: "pipelineValue" },
        { summary: { pipelineValue: 0 } }
      ).value
    ).toBe("0");
  });
});
