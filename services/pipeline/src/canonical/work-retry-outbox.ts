/**
 * Work Canonical Retry Outbox — durable retry intent for canonical
 * Work/Decision/Commitment/ContinuityRun writes.
 *
 * The Work-family canonical writers used to return `{ success: false }` on a
 * failed Neon write and drop the record: nothing persisted the intent, so a
 * worker restart (or a transient Neon failure) silently lost the canonical
 * write. Mirrors the G-39 promotion outbox semantics:
 *
 * Lifecycle:
 *   pending    — written BEFORE the Neon attempt; replayable by the
 *                scheduled drain or the next write request.
 *   succeeded  — canonical write confirmed by post-write readback.
 *   exhausted  — replay attempts exceeded the cap: the loss is audited,
 *                never silent.
 *
 * The intent id is deterministic (`record_type:record_id`) and insert is
 * `ON CONFLICT (id) DO NOTHING`, so retry persistence is itself idempotent —
 * a replayed failure cannot queue a duplicate live intent.
 */

export type WorkRetryRecordType = "work" | "decision" | "commitment" | "continuity_run";

const DRAIN_LIMIT = 50;
export const WORK_RETRY_MAX_ATTEMPTS = 8;

/** Deterministic intent id — dedup key for the same record. */
export function workRetryEventId(recordType: WorkRetryRecordType, recordId: string): string {
  return `${recordType}:${recordId}`;
}

/**
 * Persist the retry intent. Returns the intent id, or null when a live
 * intent already exists for this record (dedup — caller still proceeds).
 */
export async function persistWorkRetryIntent(
  db: D1Database,
  recordType: WorkRetryRecordType,
  recordId: string,
  tenantId: string,
  payload: unknown
): Promise<string> {
  const id = workRetryEventId(recordType, recordId);
  await db
    .prepare(
      `INSERT INTO pipeline_work_retry_events
         (id, tenant_id, record_type, record_id, payload, status, attempts, created_at)
       VALUES (?, ?, ?, ?, ?, 'pending', 0, ?)
       ON CONFLICT (id) DO NOTHING`
    )
    .bind(id, tenantId, recordType, recordId, JSON.stringify(payload), new Date().toISOString())
    .run();
  return id;
}

/** Confirm the intent — the canonical write was verified by readback. */
export async function markWorkRetrySucceeded(db: D1Database, id: string): Promise<void> {
  await db
    .prepare(
      `UPDATE pipeline_work_retry_events
       SET status = 'succeeded', succeeded_at = ?, updated_at = ?
       WHERE id = ? AND status = 'pending'`
    )
    .bind(new Date().toISOString(), new Date().toISOString(), id)
    .run();
}

/** Record a failed attempt — row stays pending for the next drain. */
export async function bumpWorkRetryAttempt(
  db: D1Database,
  id: string,
  error: string
): Promise<void> {
  await db
    .prepare(
      `UPDATE pipeline_work_retry_events
       SET attempts = attempts + 1, last_error = ?, updated_at = ?
       WHERE id = ? AND status = 'pending'`
    )
    .bind(error, new Date().toISOString(), id)
    .run()
    .catch(() => {});
}

export interface WorkRetryDrainResult {
  replayed: number;
  failed: number;
  exhausted: number;
}

/**
 * Replay every `pending` intent through `replay` (typically the canonical
 * writers), then exhaust rows that have hit the attempt cap. A row whose
 * replay fails stays `pending` with attempts+1 for the next drain.
 */
export async function drainWorkRetryOutbox(
  db: D1Database,
  replay: (
    recordType: WorkRetryRecordType,
    payload: unknown
  ) => Promise<{ success: boolean; error?: string }>,
  opts: { tenantId?: string; limit?: number } = {}
): Promise<WorkRetryDrainResult> {
  const limit = opts.limit ?? DRAIN_LIMIT;
  const result: WorkRetryDrainResult = { replayed: 0, failed: 0, exhausted: 0 };

  const rows = await db
    .prepare(
      `SELECT id, record_type, payload FROM pipeline_work_retry_events
       WHERE status = 'pending' ${opts.tenantId ? "AND tenant_id = ?" : ""}
       ORDER BY created_at LIMIT ?`
    )
    .bind(...(opts.tenantId ? [opts.tenantId, limit] : [limit]))
    .all<{ id: string; record_type: WorkRetryRecordType; payload: string }>();

  for (const row of rows.results || []) {
    try {
      const outcome = await replay(row.record_type, JSON.parse(row.payload));
      if (outcome.success) {
        await markWorkRetrySucceeded(db, row.id);
        result.replayed++;
      } else {
        await bumpWorkRetryAttempt(db, row.id, outcome.error || "replay_failed");
        result.failed++;
      }
    } catch (err) {
      await bumpWorkRetryAttempt(db, row.id, err instanceof Error ? err.message : String(err));
      result.failed++;
    }
  }

  const exhausted = await db
    .prepare(
      `UPDATE pipeline_work_retry_events
       SET status = 'exhausted', updated_at = ?
       WHERE status = 'pending' AND attempts >= ?`
    )
    .bind(new Date().toISOString(), WORK_RETRY_MAX_ATTEMPTS)
    .run();
  result.exhausted = (exhausted.meta?.changes as number) ?? 0;

  return result;
}
