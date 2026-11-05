import "server-only";

import {
  denied,
  errorState,
  ok,
  unbound,
  zero,
  type OperationalState,
  type SourceRef,
} from "@spineworkspace/design-system";

import { canReadConsoleData, type Viewer } from "../viewer";
import { getConsoleSql } from "./db";

/**
 * Tenant-scoped read contracts behind the Overview and the Context / Pipelines
 * surfaces. Each returns an `OperationalState` with a `SourceRef` naming the
 * table and query that produced it. Rows are always filtered by the viewer's
 * tenant (R20) — the tenant id is a bound parameter, never interpolated.
 */

const STALE_AFTER_MS = 15 * 60 * 1000;

function source(name: string, contract: string): SourceRef {
  return {
    name,
    contract,
    verifiedAt: new Date().toISOString(),
    href: `/developers#${encodeURIComponent(name)}`,
  };
}

async function guarded<T>(
  viewer: Viewer,
  src: SourceRef,
  dependency: string,
  read: (sql: NonNullable<ReturnType<typeof getConsoleSql>>) => Promise<OperationalState<T>>
): Promise<OperationalState<T>> {
  if (!canReadConsoleData(viewer)) return denied(src, "console:read");
  const sql = getConsoleSql();
  if (!sql) return unbound(dependency, `Set SPINE_DATABASE_URL to bind ${src.name}.`);
  try {
    return await read(sql);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return errorState(src, dependency, message.replace(/\s+/g, " ").slice(0, 200));
  }
}

// ---------------------------------------------------------------------------
// Continuity — spine.continuity_runs + spine.continuity_checkpoints (084)
// ---------------------------------------------------------------------------

export interface ContinuityRunRow {
  id: string;
  workId: string | null;
  initiatingPrincipal: string;
  capabilityId: string | null;
  status: "running" | "verifying" | "reconciling" | "complete" | "failed";
  startedAt: string;
  completedAt: string | null;
  failureReason: string | null;
}

export interface ContinuitySummary {
  counts: Record<ContinuityRunRow["status"], number>;
  total: number;
  lastCheckpointAt: string | null;
  checkpointCount: number;
  recent: ContinuityRunRow[];
}

export async function readContinuity(viewer: Viewer): Promise<OperationalState<ContinuitySummary>> {
  const src = source(
    "spine.continuity_runs",
    "SELECT status, count(*) FROM spine.continuity_runs WHERE tenant_id = $1 GROUP BY status"
  );
  return guarded<ContinuitySummary>(viewer, src, "Continuity", async (sql) => {
    const [countRows, checkpointRows, recentRows] = await Promise.all([
      sql`SELECT status, count(*)::int AS n FROM spine.continuity_runs WHERE tenant_id = ${viewer.tenantId} GROUP BY status`,
      sql`SELECT max(checkpoint_at) AS last_at, count(*)::int AS n FROM spine.continuity_checkpoints WHERE tenant_id = ${viewer.tenantId}`,
      sql`SELECT id, work_id, initiating_principal, capability_id, status, started_at, completed_at, failure_reason
          FROM spine.continuity_runs WHERE tenant_id = ${viewer.tenantId}
          ORDER BY started_at DESC LIMIT 8`,
    ]);

    const counts: ContinuitySummary["counts"] = {
      running: 0,
      verifying: 0,
      reconciling: 0,
      complete: 0,
      failed: 0,
    };
    let total = 0;
    for (const row of countRows as Array<{ status: ContinuityRunRow["status"]; n: number }>) {
      counts[row.status] = row.n;
      total += row.n;
    }
    const cp = (checkpointRows as Array<{ last_at: string | null; n: number }>)[0];

    if (total === 0 && (cp?.n ?? 0) === 0) return zero(src);

    const recent = (recentRows as Array<Record<string, unknown>>).map((r) => ({
      id: String(r.id),
      workId: (r.work_id as string | null) ?? null,
      initiatingPrincipal: String(r.initiating_principal),
      capabilityId: (r.capability_id as string | null) ?? null,
      status: r.status as ContinuityRunRow["status"],
      startedAt: new Date(r.started_at as string).toISOString(),
      completedAt: r.completed_at ? new Date(r.completed_at as string).toISOString() : null,
      failureReason: (r.failure_reason as string | null) ?? null,
    }));

    return ok(
      {
        counts,
        total,
        lastCheckpointAt: cp?.last_at ? new Date(cp.last_at).toISOString() : null,
        checkpointCount: cp?.n ?? 0,
        recent,
      },
      src
    );
  });
}

// ---------------------------------------------------------------------------
// Reconciliation — spine.reconciliation_records (084). Visibility only.
// ---------------------------------------------------------------------------

export interface ReconciliationRow {
  id: string;
  runId: string | null;
  outcomeEventRef: string | null;
  verificationState: "pending" | "verified" | "failed";
  reconciliationState: "pending" | "matched" | "mismatch" | "resolved";
  mismatchReason: string | null;
  updatedAt: string;
}

export interface ReconciliationSummary {
  byState: Record<ReconciliationRow["reconciliationState"], number>;
  total: number;
  openMismatches: ReconciliationRow[];
  recent: ReconciliationRow[];
}

export async function readReconciliation(
  viewer: Viewer
): Promise<OperationalState<ReconciliationSummary>> {
  const src = source(
    "spine.reconciliation_records",
    "SELECT reconciliation_state, count(*) FROM spine.reconciliation_records WHERE tenant_id = $1 GROUP BY 1"
  );
  return guarded<ReconciliationSummary>(viewer, src, "Reconciliation", async (sql) => {
    const [countRows, rows] = await Promise.all([
      sql`SELECT reconciliation_state AS s, count(*)::int AS n FROM spine.reconciliation_records WHERE tenant_id = ${viewer.tenantId} GROUP BY 1`,
      sql`SELECT id, run_id, outcome_event_ref, verification_state, reconciliation_state, mismatch_reason, updated_at
          FROM spine.reconciliation_records WHERE tenant_id = ${viewer.tenantId}
          ORDER BY updated_at DESC LIMIT 25`,
    ]);

    const byState: ReconciliationSummary["byState"] = {
      pending: 0,
      matched: 0,
      mismatch: 0,
      resolved: 0,
    };
    let total = 0;
    for (const row of countRows as Array<{ s: ReconciliationRow["reconciliationState"]; n: number }>) {
      byState[row.s] = row.n;
      total += row.n;
    }
    if (total === 0) return zero(src);

    const recent = (rows as Array<Record<string, unknown>>).map((r) => ({
      id: String(r.id),
      runId: (r.run_id as string | null) ?? null,
      outcomeEventRef: (r.outcome_event_ref as string | null) ?? null,
      verificationState: r.verification_state as ReconciliationRow["verificationState"],
      reconciliationState: r.reconciliation_state as ReconciliationRow["reconciliationState"],
      mismatchReason: (r.mismatch_reason as string | null) ?? null,
      updatedAt: new Date(r.updated_at as string).toISOString(),
    }));

    return ok(
      {
        byState,
        total,
        openMismatches: recent.filter((r) => r.reconciliationState === "mismatch"),
        recent,
      },
      src
    );
  });
}

// ---------------------------------------------------------------------------
// Promotion — spine.promotion_queue (092). Recorded divergence from the D1
// canonical queue; shown as promotion state only, never as an approval queue.
// ---------------------------------------------------------------------------

export interface PromotionRow {
  promotionId: string;
  scope: string;
  candidateType: string;
  assetClass: string;
  state: string;
  confidence: number;
  authorityRequired: string | null;
  createdAt: string;
}

export interface PromotionSummary {
  byState: Record<string, number>;
  total: number;
  recent: PromotionRow[];
}

export async function readPromotion(viewer: Viewer): Promise<OperationalState<PromotionSummary>> {
  const src = source(
    "spine.promotion_queue",
    "SELECT state, count(*) FROM spine.promotion_queue WHERE tenant_id = $1 GROUP BY state"
  );
  return guarded<PromotionSummary>(viewer, src, "Promotion", async (sql) => {
    const [countRows, rows] = await Promise.all([
      sql`SELECT state, count(*)::int AS n FROM spine.promotion_queue WHERE tenant_id = ${viewer.tenantId} GROUP BY state`,
      sql`SELECT promotion_id, scope, candidate_type, asset_class, state, confidence, authority_required, created_at
          FROM spine.promotion_queue WHERE tenant_id = ${viewer.tenantId}
          ORDER BY created_at DESC LIMIT 10`,
    ]);
    const byState: Record<string, number> = {};
    let total = 0;
    for (const row of countRows as Array<{ state: string; n: number }>) {
      byState[row.state] = row.n;
      total += row.n;
    }
    if (total === 0) return zero(src);

    const recent = (rows as Array<Record<string, unknown>>).map((r) => ({
      promotionId: String(r.promotion_id),
      scope: String(r.scope),
      candidateType: String(r.candidate_type),
      assetClass: String(r.asset_class),
      state: String(r.state),
      confidence: Number(r.confidence),
      authorityRequired: (r.authority_required as string | null) ?? null,
      createdAt: new Date(r.created_at as string).toISOString(),
    }));

    return ok({ byState, total, recent }, src);
  });
}

export { STALE_AFTER_MS };
