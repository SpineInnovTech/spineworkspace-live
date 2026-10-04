/**
 * Optional live Neon continuity write — runs only when DATABASE_URL is set.
 * Customer Zero / release agents can export DATABASE_URL to prove real writes.
 */

import { neon } from "@neondatabase/serverless";
import { describe, expect, it } from "vitest";

import { handleExecutionOutcome } from "../normalizer/index";

const liveDatabaseUrl = process.env.DATABASE_URL?.trim();

describe.skipIf(!liveDatabaseUrl)("Live Neon continuity write (DATABASE_URL)", () => {
  it("writes a ContinuityRun for a valid execution_outcome envelope and readbacks row", async () => {
    const promotionId = `prm_live_${Date.now()}`;
    const correlationId = `corr_live_${Date.now()}`;
    const tenantId = process.env.FULL_STACK_WIRING_TENANT_ID ?? "tenant-a";
    const runId = `run-${promotionId}`;

    const msg = {
      stage: "normalize" as const,
      tenant_id: tenantId,
      source: "hermes",
      source_type: "execution_outcome",
      payload: {
        promotion_id: promotionId,
        plan_hash: "e".repeat(64),
        reconciliation_state: "reconciled",
        observed_effects: [{ kind: "test", detail: "full-stack-wiring-live-probe" }],
        chain: {
          correlationId,
          tenantId,
          workspaceId: "wsp_revenue",
          actorId: "act_live_probe",
          workId: "wrk_live_probe",
          entityId: "ent_live_probe",
          capabilityId: "crm.account.update",
          toolCapabilityId: "salesforce.account.update@3",
          connectionId: "con_probe",
          executionPlanId: "xpl_live_probe",
          governanceDecisionId: "gdc_live_probe",
          executionId: "exe_live_probe",
          reconciliationId: "rec_live_probe",
        },
      },
      metadata: {
        trace_id: correlationId,
        attempt: 0,
        received_at: new Date().toISOString(),
      },
    };

    await expect(
      handleExecutionOutcome(msg as never, {
        DATABASE_URL: liveDatabaseUrl,
      } as never)
    ).resolves.toBeUndefined();

    const sql = neon(liveDatabaseUrl!);
    const rows = await sql`
      SELECT run_id, tenant_id, reconciliation_state, verification_state
      FROM spine.continuity_runs
      WHERE run_id = ${runId} AND tenant_id = ${tenantId}
      LIMIT 1
    `;
    expect(rows.length).toBe(1);
    expect(rows[0]?.reconciliation_state).toBe("reconciled");
    expect(rows[0]?.verification_state).toBe("pending_verification");
  });
});
