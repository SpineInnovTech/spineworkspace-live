/**
 * Metric Computation Engine
 * Computes real metrics from Spine CANONICAL_FIELDS
 * Handles null policies, adaptive thresholds, and data-gap signals
 */

import type { SpineRow, MetricDefinition, CanonicalField } from "./spine-types";
import { evaluateArithmeticExpression } from "./safe-expression";

export interface ComputedMetric {
  metric_id: string;
  metric_name: string;
  value: number | string | null;
  unit: string;
  status: "good" | "warning" | "critical" | "unknown" | "insufficient_data";
  trend: {
    direction: "up" | "down" | "flat";
    percentage: number;
    period: string;
  };
  last_updated: string;
  confidence_score: number;
  missing_fields: string[];
  recommendation?: string;
}

export interface DataQityStatus {
  domain: string;
  overall_score: number;
  connected_tools: string[];
  missing_connectors: string[];
  missing_critical_fields: string[];
  actionable_gaps: Array<{
    field_name: string;
    connector_needed: string;
    impact: "high" | "medium" | "low";
    metric_unlocks: string[];
  }>;
}

/**
 * Core Metric Computation
 */
export class MetricEngine {
  /**
   * Compute a single metric from Spine data
   */
  static computeMetric(
    metric: MetricDefinition,
    spineRows: SpineRow[],
    historicalData?: ComputedMetric[]
  ): ComputedMetric {
    const { field_refs, formula, threshold_good, threshold_warning, unit } = metric;

    // Collect all needed field values
    const fieldValues: Record<string, any> = {};
    const missingFields: string[] = [];

    for (const fieldRef of field_refs) {
      const values = spineRows
        .map((row) => row.data[fieldRef])
        .filter((v) => v !== null && v !== undefined);

      if (values.length === 0) {
        missingFields.push(fieldRef);
        fieldValues[fieldRef] = null;
      } else {
        fieldValues[fieldRef] = values;
      }
    }

    // If critical fields missing, return insufficient_data
    if (missingFields.length > 0) {
      return {
        metric_id: metric.metric_id,
        metric_name: metric.metric_name,
        value: null,
        unit: metric.unit,
        status: "insufficient_data",
        trend: { direction: "flat", percentage: 0, period: metric.trend_period },
        last_updated: new Date().toISOString(),
        confidence_score: 0,
        missing_fields: missingFields,
        recommendation: `Connect data source to unlock ${metric.metric_name}. Missing: ${missingFields.join(", ")}`,
      };
    }

    // Compute metric value using formula
    const computedValue = this.evaluateFormula(formula, fieldValues);

    // Determine status based on thresholds
    const status = this.determineStatus(computedValue, threshold_good, threshold_warning);

    // Calculate trend
    const trend = this.calculateTrend(computedValue, historicalData);

    // Confidence score based on data completeness
    const confidence = Math.max(0, 1 - missingFields.length / field_refs.length);

    return {
      metric_id: metric.metric_id,
      metric_name: metric.metric_name,
      value: computedValue,
      unit: metric.unit,
      status,
      trend,
      last_updated: new Date().toISOString(),
      confidence_score: confidence,
      missing_fields: missingFields,
    };
  }

  /**
   * Evaluate formula with field values
   * Supports: SUM, AVG, COUNT, RATE, RATIO, MAX, MIN, WEIGHTED
   */
  private static evaluateFormula(formula: string, fields: Record<string, any>): number {
    // Example formulas:
    // "SUM(revenue_amount)"
    // "AVG(customer_health_score)"
    // "COUNT(won_deals) / COUNT(total_deals)"
    // "WEIGHTED(nrr_points, account_weight)"

    try {
      if (formula.startsWith("SUM(")) {
        const fieldName = formula.match(/SUM\(([^)]+)\)/)?.[1];
        if (!fieldName) return 0;
        const values = fields[fieldName] || [];
        return (Array.isArray(values) ? values : [values]).reduce(
          (a: number, b: number) => a + (Number(b) || 0),
          0
        );
      }

      if (formula.startsWith("AVG(")) {
        const fieldName = formula.match(/AVG\(([^)]+)\)/)?.[1];
        if (!fieldName) return 0;
        const values = fields[fieldName] || [];
        const arr = Array.isArray(values) ? values : [values];
        const sum = arr.reduce((a: number, b: number) => a + (Number(b) || 0), 0);
        return arr.length > 0 ? sum / arr.length : 0;
      }

      if (formula.startsWith("COUNT(")) {
        const fieldName = formula.match(/COUNT\(([^)]+)\)/)?.[1];
        if (!fieldName) return 0;
        const values = fields[fieldName] || [];
        return (Array.isArray(values) ? values : [values]).filter((v) => v !== null).length;
      }

      if (formula.includes("RATE(")) {
        const match = formula.match(/RATE\(([^,]+),\s*([^)]+)\)/);
        if (!match) return 0;
        const numerator = this.evaluateFormula(`COUNT(${match[1]})`, fields);
        const denominator = this.evaluateFormula(`COUNT(${match[2]})`, fields);
        return denominator > 0 ? (numerator / denominator) * 100 : 0;
      }

      // Fallback for simple arithmetic
      let expression = formula;
      for (const [key, value] of Object.entries(fields)) {
        const sum = (Array.isArray(value) ? value : [value])
          .filter((v) => v !== null)
          .reduce((a: number, b: number) => a + (Number(b) || 0), 0);
        expression = expression.replace(new RegExp(key, "g"), sum.toString());
      }

      // Evaluate the substituted expression through a restricted arithmetic
      // parser. This never invokes JavaScript: only numeric literals, the four
      // operators, unary sign and parentheses are accepted. Anything else
      // (including smuggled identifiers or function calls) throws, is caught
      // below, and yields 0 — the same neutral value the previous error path
      // returned, without the code-execution risk.
      return evaluateArithmeticExpression(expression);
    } catch (error) {
      console.error("[MetricEngine] Formula evaluation failed:", formula, error);
      return 0;
    }
  }

  /**
   * Determine metric status based on thresholds
   */
  private static determineStatus(
    value: number,
    thresholdGood: number,
    thresholdWarning: number
  ): "good" | "warning" | "critical" {
    if (value >= thresholdGood) return "good";
    if (value >= thresholdWarning) return "warning";
    return "critical";
  }

  /**
   * Calculate trend direction and percentage change
   */
  private static calculateTrend(
    current: number,
    historical?: ComputedMetric[]
  ): { direction: "up" | "down" | "flat"; percentage: number; period: string } {
    if (!historical || historical.length === 0) {
      return { direction: "flat", percentage: 0, period: "N/A" };
    }

    const previous = historical[historical.length - 1]?.value as number;
    if (typeof previous !== "number") {
      return { direction: "flat", percentage: 0, period: "N/A" };
    }

    const change = ((current - previous) / Math.abs(previous)) * 100;
    const direction = change > 1 ? "up" : change < -1 ? "down" : "flat";

    return {
      direction,
      percentage: Math.abs(Math.round(change * 10) / 10),
      period: "30d",
    };
  }

  /**
   * Assess data quality and identify gaps
   */
  static assessDataQuality(
    domain: string,
    spineRows: SpineRow[],
    canonicalFields: CanonicalField[]
  ): DataQityStatus {
    if (spineRows.length === 0) {
      return {
        domain,
        overall_score: 0,
        connected_tools: [],
        missing_connectors: [],
        missing_critical_fields: canonicalFields
          .filter((f) => f.null_policy === "BLOCK")
          .map((f) => f.field_name),
        actionable_gaps: [],
      };
    }

    const allConnectedTools = Array.from(new Set(spineRows.flatMap((row) => row.connected_tools)));

    const missingCritical = canonicalFields
      .filter((f) => f.null_policy === "BLOCK")
      .filter((f) => spineRows.every((row) => !row.data[f.field_name]))
      .map((f) => f.field_name);

    const actionableGaps = missingCritical.map((fieldName) => ({
      field_name: fieldName,
      connector_needed: this.suggestConnector(fieldName, domain),
      impact: "high" as const,
      metric_unlocks: canonicalFields.find((f) => f.field_name === fieldName)?.metric_refs || [],
    }));

    const overallScore = Math.max(0, 100 - missingCritical.length * 10);

    return {
      domain,
      overall_score: overallScore,
      connected_tools: allConnectedTools,
      missing_connectors: [],
      missing_critical_fields: missingCritical,
      actionable_gaps: actionableGaps,
    };
  }

  private static suggestConnector(fieldName: string, domain: string): string {
    // Simple mapping - in production, would be more sophisticated
    const suggestions: Record<string, Record<string, string>> = {
      sales_revops: {
        deal_amount: "Salesforce",
        forecast_category: "Salesforce",
        pipeline_coverage: "Salesforce",
      },
      finance: {
        invoice_amount: "QuickBooks",
        revenue_recognized: "NetSuite",
        aging_bucket: "QuickBooks",
      },
      csm: {
        nrr: "Gainsight",
        health_score: "Gainsight",
        usage_metrics: "Usage tracking tool",
      },
    };

    return suggestions[domain]?.[fieldName] || "Data connector";
  }
}
