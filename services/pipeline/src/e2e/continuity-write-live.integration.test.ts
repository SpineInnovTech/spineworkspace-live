/**
 * Optional live Neon continuity write — runs only when DATABASE_URL is set.
 * Customer Zero / release agents can export DATABASE_URL to prove real writes.
 */

import { describe, expect, it } from "vitest";

import { handleExecutionOutcome } from "../normalizer/index";

const liveDatabaseUrl = process.env.DATABASE_URL?.trim();

describe.skipIf(!liveDatabaseUrl)("Live Neon continuity write (DATABASE_URL)", () => {
  it("writes a ContinuityRun for a valid execution_outcome envelope", async () => {
    const msg = {
      stage: "normalize" as const,
      tenant_id: process.env.FULL_STACK_WIRING_TENANT_ID ?? "tenant-a",
      source: "hermes",
      source_type: "execution_outcome",
      payload: {
        promotion_id: `prm_live_${Date.now()}`,
        plan_hash: "e".repeat(64),
        reconciliation_state: "reconciled",
        observed_effects: [{ kind: "test", detail: "full-stack-wiring-live-probe" }],
        chain: {
          correlationId: `corr_live_${Date.now()}`,
          tenantId: process.env.FULL_STACK_WIRING_TENANT_ID ?? "tenant-a",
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
        trace_id: `corr_live_${Date.now()}`,
        attempt: 0,
        received_at: new Date().toISOString(),
      },
    };

    await expect(
      handleExecutionOutcome(msg as never, {
        DATABASE_URL: liveDatabaseUrl,
      } as never)
    ).resolves.toBeUndefined();
  });
});
