/**
 * ContinuityRun Stage Advancer — Neon-backed runtime implementation (G-20)
 *
 * Runtime binding for the ContinuityRunStageAdvancer seam declared in
 * state-machine.ts. It advances the ContinuityRun stage in Neon
 * (spine.continuity_runs) using the SAME `stage_history || {...}::jsonb` update
 * shape as the pipeline's ContinuityRunCanonicalWriter.appendStage, so the two
 * writers stay compatible. The pipeline package owns the canonical writer; the
 * intelligence worker cannot import it (no cross-service package dependency), so
 * this thin adapter re-expresses the append against the same table.
 *
 * runId resolution: a handoff package links to a ContinuityRun through the
 * package's `continuity_run_id` column (falling back to `run_id`) in the D1
 * `handoff_packages` row. When neither is present, no run is linked and the
 * stage advance is skipped (the seam returns undefined).
 *
 * INTEGRATION POINT (runtime, not exercised in-sandbox): the Neon SQL function
 * is bound from the worker's DATABASE_URL. In-sandbox there is no live Neon/D1
 * binding, so this adapter is verified via unit tests with a mocked Neon SQL
 * tagged-template function and a mocked D1; the live binding is the residual
 * integration point.
 */

import type {
  ContinuityRunStage,
  ContinuityRunStageAdvancer,
} from "./state-machine";

export type NeonSqlFunction = (
  strings: TemplateStringsArray,
  ...values: unknown[]
) => PromiseLike<Record<string, unknown>[]>;

export class NeonContinuityRunStageAdvancer implements ContinuityRunStageAdvancer {
  constructor(
    private readonly neonSql: NeonSqlFunction,
    private readonly d1: D1Database
  ) {}

  /**
   * Resolve the ContinuityRun id linked to a handoff package via its
   * `continuity_run_id` (preferred) or `run_id` column. Returns undefined when
   * the package is absent or carries no linked run.
   */
  async resolveRunId(packageId: string): Promise<string | undefined> {
    try {
      const row = await this.d1
        .prepare("SELECT * FROM handoff_packages WHERE package_id = ?")
        .bind(packageId)
        .first<Record<string, unknown>>();
      if (!row) return undefined;
      const runId =
        (row.continuity_run_id as string | undefined) ??
        (row.run_id as string | undefined);
      return runId ?? undefined;
    } catch {
      // Non-fatal: caller (state machine) treats a throw/undefined as "skip".
      return undefined;
    }
  }

  /**
   * Append a stage to the ContinuityRun's stage_history in Neon. Mirrors
   * ContinuityRunCanonicalWriter.appendStage byte-for-byte in shape.
   */
  async appendStage(
    runId: string,
    stage: ContinuityRunStage,
    actor: string,
    outcome?: string,
    metadata?: Record<string, unknown>
  ): Promise<void> {
    const now = new Date().toISOString();

    await this.neonSql`
      UPDATE spine.continuity_runs
      SET current_stage = ${stage},
          stage_history = stage_history || ${JSON.stringify([
            {
              stage,
              entered_at: now,
              actor,
              outcome,
              metadata,
            },
          ])}::jsonb,
          updated_at = ${now}
      WHERE run_id = ${runId}
    `;
  }
}
