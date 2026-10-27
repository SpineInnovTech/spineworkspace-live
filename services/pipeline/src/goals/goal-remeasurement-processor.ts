/**
 * Drains goal remeasurement outbox and re-evaluates from latest KPI observations (v2 §10.3).
 */

import type { CanonicalKPIRecord } from "../canonical/kpi-signal-writer.js";
import { evaluateGoalsForCanonicalKpi } from "./goal-evaluation-from-kpi.js";
import {
  handleGoalRemeasurementRequested,
  type GoalRemeasurementQueueBody,
} from "./goal-remeasurement-handler.js";

export type NeonSql = (
  strings: TemplateStringsArray,
  ...values: unknown[]
) => Promise<unknown[]>;

interface OutboxRow {
  event_id: string;
  tenant_id: string;
  goal_id: string | null;
  metric_id: string | null;
  account_id: string | null;
  reason: string;
}

interface KpiRow {
  kpi_id: string;
  tenant_id: string;
  metric_key: string;
  value: number;
  unit: string;
  entity_type: string | null;
  entity_id: string | null;
  domain: string;
  metric_name: string;
}

function toCanonicalKpi(row: KpiRow): CanonicalKPIRecord {
  return {
    kpi_id: row.kpi_id,
    tenant_id: row.tenant_id,
    domain: row.domain ?? "account",
    metric_name: row.metric_name ?? row.metric_key,
    metric_key: row.metric_key,
    entity_type: row.entity_type ?? undefined,
    entity_id: row.entity_id ?? undefined,
    value: Number(row.value),
    unit: row.unit ?? "count",
    period: "point",
  };
}

async function reevaluateFromLatestKpis(
  sql: NeonSql,
  row: OutboxRow
): Promise<number> {
  const tenantId = row.tenant_id;
  const accountId = row.account_id;
  const metricFilter = row.metric_id;

  let kpiRows: KpiRow[];
  if (accountId && metricFilter) {
    kpiRows = (await sql`
      SELECT kpi_id, tenant_id, metric_key, value, unit, entity_type, entity_id, domain, metric_name
      FROM spine.kpi_records
      WHERE tenant_id = ${tenantId}
        AND entity_type = 'account'
        AND entity_id = ${accountId}
        AND metric_key = ${metricFilter}
      ORDER BY updated_at DESC NULLS LAST, freshness_at DESC NULLS LAST
      LIMIT 5
    `) as KpiRow[];
  } else if (accountId) {
    kpiRows = (await sql`
      SELECT kpi_id, tenant_id, metric_key, value, unit, entity_type, entity_id, domain, metric_name
      FROM spine.kpi_records
      WHERE tenant_id = ${tenantId}
        AND entity_type = 'account'
        AND entity_id = ${accountId}
      ORDER BY updated_at DESC NULLS LAST, freshness_at DESC NULLS LAST
      LIMIT 20
    `) as KpiRow[];
  } else if (metricFilter) {
    kpiRows = (await sql`
      SELECT kpi_id, tenant_id, metric_key, value, unit, entity_type, entity_id, domain, metric_name
      FROM spine.kpi_records
      WHERE tenant_id = ${tenantId}
        AND metric_key = ${metricFilter}
      ORDER BY updated_at DESC NULLS LAST, freshness_at DESC NULLS LAST
      LIMIT 20
    `) as KpiRow[];
  } else {
    kpiRows = (await sql`
      SELECT kpi_id, tenant_id, metric_key, value, unit, entity_type, entity_id, domain, metric_name
      FROM spine.kpi_records
      WHERE tenant_id = ${tenantId}
      ORDER BY updated_at DESC NULLS LAST, freshness_at DESC NULLS LAST
      LIMIT 20
    `) as KpiRow[];
  }

  let evaluations = 0;
  for (const kpi of kpiRows) {
    evaluations += await evaluateGoalsForCanonicalKpi(sql, toCanonicalKpi(kpi));
  }
  return evaluations;
}

export async function processGoalRemeasurementOutboxRow(
  sql: NeonSql,
  row: OutboxRow
): Promise<{ evaluations: number }> {
  const evaluations = await reevaluateFromLatestKpis(sql, row);
  await sql`
    UPDATE spine.goal_remeasurement_outbox
    SET processed_at = now()
    WHERE event_id = ${row.event_id}
      AND processed_at IS NULL
  `;
  return { evaluations };
}

export async function drainGoalRemeasurementOutbox(
  sql: NeonSql,
  limit = 25
): Promise<{ processed: number; evaluations: number }> {
  const pending = (await sql`
    SELECT event_id, tenant_id, goal_id, metric_id, account_id, reason
    FROM spine.goal_remeasurement_outbox
    WHERE processed_at IS NULL
    ORDER BY created_at ASC
    LIMIT ${limit}
  `) as OutboxRow[];

  let processed = 0;
  let evaluations = 0;
  for (const row of pending) {
    try {
      const result = await processGoalRemeasurementOutboxRow(sql, row);
      evaluations += result.evaluations;
      processed += 1;
    } catch (err) {
      console.warn(
        `[goals] remeasurement outbox row failed ${row.event_id}:`,
        err instanceof Error ? err.message : err
      );
    }
  }
  return { processed, evaluations };
}

/** Queue entry: persist outbox row then drain that scope immediately. */
export async function ingestGoalRemeasurementRequest(
  sql: NeonSql,
  body: GoalRemeasurementQueueBody
): Promise<{ enqueued: boolean; evaluations: number }> {
  await handleGoalRemeasurementRequested(sql, body);
  const tenantId = body.tenantId ?? body.tenant_id;
  if (!tenantId) return { enqueued: false, evaluations: 0 };

  const accountId = body.accountId ?? body.account_id ?? null;
  const pending = accountId
    ? ((await sql`
        SELECT event_id, tenant_id, goal_id, metric_id, account_id, reason
        FROM spine.goal_remeasurement_outbox
        WHERE tenant_id = ${tenantId}
          AND processed_at IS NULL
          AND account_id = ${accountId}
        ORDER BY created_at DESC
        LIMIT 1
      `) as OutboxRow[])
    : ((await sql`
        SELECT event_id, tenant_id, goal_id, metric_id, account_id, reason
        FROM spine.goal_remeasurement_outbox
        WHERE tenant_id = ${tenantId}
          AND processed_at IS NULL
        ORDER BY created_at DESC
        LIMIT 1
      `) as OutboxRow[]);

  if (!pending[0]) return { enqueued: true, evaluations: 0 };
  const result = await processGoalRemeasurementOutboxRow(sql, pending[0]);
  return { enqueued: true, evaluations: result.evaluations };
}
