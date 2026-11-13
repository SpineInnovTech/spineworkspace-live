import { describe, expect, it, vi } from "vitest";
import { CapabilityFabric, StaticConnectionLookup, StaticPolicySource } from "./fabric";
import { createCanonicalRegistry } from "./catalog";
import { policySnapshot } from "./governance";
import { issueApprovalToken } from "./approval";
import { buildAuthorizedCommand } from "./authorization";
import { executeGoverned, ProviderAdapterRegistry } from "./execution";
import { isHealthy } from "./runtime-result";
import {
  approverActor,
  emailSendEffects,
  emailSendInput,
  gmailConnection,
  humanActor,
  TENANT,
} from "./fixtures";
import {
  decideScheduledSync,
  executableSpineAnchor,
  FULL_SYNC_DELAY_MS,
  planSignupHydration,
  stampFullSyncDue,
} from "./spine-execution-gate";

describe("Spine execution gate", () => {
  it("refuses demo ids and provider-api payloads", () => {
    expect(executableSpineAnchor({ workId: "demo_work_followup" })).toEqual({
      ok: false,
      code: "spine_anchor_required",
    });
    expect(
      executableSpineAnchor({
        normalizedInput: { accountId: "acc_1", source: "provider_api" },
      })
    ).toEqual({ ok: false, code: "spine_anchor_required" });
    expect(executableSpineAnchor({ workId: "wrk_deal_4711" }).ok).toBe(true);
    expect(executableSpineAnchor({ normalizedInput: { account_id: "acc_1" } })).toMatchObject({
      ok: true,
      id: "acc_1",
    });
  });

  it("loads the creamy slice immediately and the full sync 12 hours later", () => {
    const now = new Date("2026-11-13T12:00:00.000Z");
    expect(planSignupHydration(now)).toEqual({
      immediatePhase: "creamy",
      fullSyncDueAt: "2026-11-14T00:00:00.000Z",
    });
    expect(FULL_SYNC_DELAY_MS).toBe(12 * 60 * 60 * 1000);
    expect(stampFullSyncDue({}, now.toISOString())).toBe("2026-11-14T00:00:00.000Z");
    expect(stampFullSyncDue({ full_sync_due_at: "2026-11-13T18:00:00.000Z" }, now.toISOString())).toBe(
      "2026-11-13T18:00:00.000Z"
    );
  });

  it("keeps creamy in place until the 12 hour mark, then asks for the full sync once", () => {
    const started = "2026-11-13T12:00:00.000Z";
    const marker = JSON.stringify({ phase: "creamy", full_sync_due_at: "2026-11-14T00:00:00.000Z" });
    expect(decideScheduledSync(null, new Date(started))).toBe("creamy");
    expect(decideScheduledSync(marker, new Date("2026-11-13T18:00:00.000Z"))).toBe("skip");
    expect(decideScheduledSync(marker, new Date("2026-11-14T00:00:00.000Z"))).toBe("full");
    expect(
      decideScheduledSync(
        JSON.stringify({ full_sync_due_at: "2026-11-14T00:00:00.000Z", full_sync_dispatched_at: started }),
        new Date("2026-11-14T01:00:00.000Z")
      )
    ).toBe("skip");
  });

  it("does not dispatch when the approved plan has no Spine record", async () => {
    const policy = policySnapshot(TENANT);
    const fabric = new CapabilityFabric(
      createCanonicalRegistry(),
      new StaticConnectionLookup([gmailConnection]),
      new StaticPolicySource(policy)
    );
    const prepared = await fabric.prepareAction({
      intent: { capabilityId: "email.send", input: emailSendInput },
      actor: humanActor,
      context: { correlationId: "cor_no_spine", origin: "workbench" },
      expectedEffects: emailSendEffects,
    });
    expect(isHealthy(prepared)).toBe(true);
    if (!isHealthy(prepared)) return;
    const { plan, decision } = prepared.data;
    const approval = await issueApprovalToken({
      decision,
      approver: approverActor,
      policy,
      connectionId: plan.connectionId,
      secret: "spine-gate-secret",
    });
    const dispatch = vi.fn(async () => ({ acknowledged: true }));
    const adapters = new ProviderAdapterRegistry();
    adapters.register({ toolCapabilityId: plan.toolCapabilityId, dispatch, observe: async () => [] });
    await expect(
      executeGoverned({
        command: buildAuthorizedCommand(plan, decision, approval.token),
        store: { getExecutionPlan: async () => plan, getGovernanceDecision: async () => decision },
        replayStore: { consume: async () => true },
        idempotencyStore: { claim: async () => true, lookup: async () => null },
        approvalSecret: "spine-gate-secret",
        adapters,
      })
    ).rejects.toMatchObject({ code: "spine_anchor_required" });
    expect(dispatch).not.toHaveBeenCalled();
  });
});
