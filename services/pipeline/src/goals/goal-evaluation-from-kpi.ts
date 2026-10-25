/**
 * Links canonical KPI writes to goal metric observations + evaluations (v2 §5.4).
 */

import type { CanonicalKPIRecord } from "../canonical/kpi-signal-writer.js";
import { deriveGoalEvaluation } from "./goal-evaluation-derivation.js";
import { persistGoalEvaluation, persistMetricObservation } from "./goal-neon-persistence.js";

type NeonSql = (strings: TemplateStringsArray, ...values: unknown[]) => Promise<unknown[]>;

interface GoalTargetRow {
  target_id: string;
  goal_id: string;
  goal_version: number;
  target_version: number;
  direction: string;
  baseline_value: number | null;
  target_value: number | null;
  range_min: number | null;
  range_max: number | null;
  effective_version: number;
}

export async function evaluateGoalsForCanonicalKpi(
  sql: NeonSql,
  kpi: CanonicalKPIRecord
): Promise<number> {
  if (!kpi.metric_key || !kpi.tenant_id) return 0;
  const rows = (await sql`
    SELECT t.target_id, t.goal_id, t.goal_version, t.effective_version AS target_version,
           t.direction, t.baseline_value, t.target_value, t.range_min, t.range_max
    FROM spine.goal_metric_targets t
    JOIN spine.metric_definitions d
      ON d.metric_id = t.metric_id AND d.definition_version = t.definition_version
    WHERE t.tenant_id = ${kpi.tenant_id}
      AND d.metric_key = ${kpi.metric_key}
      AND (t.goal_id IS NOT NULL)
    LIMIT 20
  `) as GoalTargetRow[];

  let written = 0;
  for (const row of rows) {
    const observationId = `obs_${kpi.kpi_id}_${row.target_id}`;
    await persistMetricObservation(sql, {
      observation_id: observationId,
      tenant_id: kpi.tenant_id,
      metric_id: kpi.metric_key,
      definition_version: 1,
      binding_version: 1,
      goal_id: row.goal_id,
      account_id: kpi.entity_id ?? null,
      value: kpi.value,
      unit: kpi.unit ?? "count",
      quality_status: "valid",
      calculated_at: new Date().toISOString(),
      kpi_record_id: kpi.kpi_id,
      trace_id: null,
    });
    const evaluation = deriveGoalEvaluation({
      tenant_id: kpi.tenant_id,
      goal_id: row.goal_id,
      goal_version: row.goal_version,
      target_id: row.target_id,
      target_version: row.target_version ?? row.effective_version ?? 1,
      direction: row.direction as "higher_is_better",
      baseline_value: row.baseline_value,
      target_value: row.target_value,
      range_min: row.range_min,
      range_max: row.range_max,
      observed_value: kpi.value,
      observation_id: observationId,
      quality_status: "valid",
    });
    await persistGoalEvaluation(sql, evaluation);
    written += 1;
  }
  return written;
}
