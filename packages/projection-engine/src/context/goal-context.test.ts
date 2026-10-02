import { describe, it, expect } from "vitest";
import {
  buildDefinitionKpi,
  findFabricatedFacts,
  resolveKpiFromPersisted,
} from "./goal-context";

describe("fabrication guard", () => {
  it("flags template-derived KPIs that carry factual current values", () => {
    const violations = findFabricatedFacts(
      [
        {
          ...buildDefinitionKpi(
            {
              suffix: "nrr",
              name: "NRR",
              target_value: 110,
              unit: "%",
              trend: "flat",
              direction: "higher_is_better",
            },
            "goal-1",
            "tenant-a",
            "CUSTOMER_SUCCESS"
          ),
          current_value: 92,
        },
      ],
      []
    );
    expect(violations.length).toBeGreaterThan(0);
  });

  it("passes when persisted KPIs carry factual values with provenance", () => {
    const kpi = resolveKpiFromPersisted(
      {
        kpi_id: "kpi-001",
        tenant_id: "tenant-a",
        metric_key: "nrr",
        metric_name: "NRR",
        value: 96,
        target_value: 110,
        freshness_at: "2026-09-06T00:00:00.000Z",
        updated_at: "2026-09-06T00:00:00.000Z",
      },
      "tenant-a",
      "goal-1"
    );
    expect(findFabricatedFacts([kpi], [])).toEqual([]);
    expect(kpi.provenance?.source).toBe("persisted");
  });
});
