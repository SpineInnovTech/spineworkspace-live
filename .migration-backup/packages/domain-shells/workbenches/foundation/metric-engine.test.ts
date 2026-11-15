import { describe, expect, it } from "vitest";

import { MetricEngine } from "./metric-engine";
import type { MetricDefinition, SpineRow } from "./spine-types";

function metric(overrides: Partial<MetricDefinition>): MetricDefinition {
  return {
    metric_id: "m1",
    metric_name: "Test Metric",
    domain: "sales",
    formula: "SUM(value)",
    entity_type: "Account",
    field_refs: ["value"],
    goal_refs: [],
    threshold_good: 50,
    threshold_warning: 20,
    unit: "count",
    trend_period: "30d",
    signal_type: "positive",
    ...overrides,
  };
}

function rows(field: string, values: number[]): SpineRow[] {
  return values.map((v, i) => ({
    id: `row-${i}`,
    tenant_id: "tenant-acme",
    entity_type: "Account",
    entity_id: `acc-${i}`,
    created_at: "2026-01-01T00:00:00.000Z",
    updated_at: "2026-01-01T00:00:00.000Z",
    data: { [field]: v },
    data_quality_score: 1,
    missing_fields: [],
    connected_tools: [],
  })) as unknown as SpineRow[];
}

describe("MetricEngine.computeMetric — legitimate formulas still compute", () => {
  it("computes SUM", () => {
    const result = MetricEngine.computeMetric(
      metric({ formula: "SUM(value)" }),
      rows("value", [10, 20, 30])
    );
    expect(result.value).toBe(60);
  });

  it("computes AVG", () => {
    const result = MetricEngine.computeMetric(
      metric({ formula: "AVG(value)" }),
      rows("value", [10, 20, 30])
    );
    expect(result.value).toBe(20);
  });

  it("computes COUNT", () => {
    const result = MetricEngine.computeMetric(
      metric({ formula: "COUNT(value)" }),
      rows("value", [1, 2, 3])
    );
    expect(result.value).toBe(3);
  });

  it("computes a plain arithmetic formula through the safe parser", () => {
    // Falls through to the arithmetic path (no SUM/AVG/COUNT/RATE prefix).
    const result = MetricEngine.computeMetric(
      metric({ formula: "value + 1", field_refs: ["value"] }),
      rows("value", [41])
    );
    expect(result.value).toBe(42);
  });

  it("reports insufficient data when a required field is missing", () => {
    const result = MetricEngine.computeMetric(
      metric({ formula: "SUM(value)" }),
      [] as SpineRow[]
    );
    expect(result.status).toBe("insufficient_data");
    expect(result.value).toBeNull();
  });
});

describe("MetricEngine.computeMetric — malicious formulas never execute", () => {
  const malicious = [
    "process.exit(1)",
    "globalThis.__pwned = true",
    "require('fs').readFileSync('/etc/passwd')",
    "constructor.constructor('return process')()",
    "value; console.log('pwned')",
  ];

  it.each(malicious)("neutralizes %j to 0 without executing it", (formula) => {
    const result = MetricEngine.computeMetric(
      metric({ formula, field_refs: ["value"] }),
      rows("value", [1, 2, 3])
    );
    expect(result.value).toBe(0);
  });

  it("does not set a global marker when a formula attempts it", () => {
    MetricEngine.computeMetric(
      metric({ formula: "globalThis.__metric_pwned__ = true", field_refs: ["value"] }),
      rows("value", [1])
    );
    expect((globalThis as Record<string, unknown>)["__metric_pwned__"]).toBeUndefined();
  });
});
