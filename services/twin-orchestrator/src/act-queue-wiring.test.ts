import { describe, expect, it, vi } from "vitest";
import { dispatchApproved } from "./coordination";
import { mapApprovedProposalPayload } from "./proposal-map";
import type { Env, Proposal } from "./types";

function mockEnv(overrides: Partial<Env> = {}): Env {
  return {
    TWIN_STATE: {} as Env["TWIN_STATE"],
    INTELLIGENCE: { fetch: vi.fn() } as unknown as Fetcher,
    MCP_CONNECTOR: {
      fetch: vi.fn(async () => new Response(JSON.stringify({ status: "ok" }))),
    } as unknown as Fetcher,
    PIPELINE: { fetch: vi.fn() } as unknown as Fetcher,
    CONTINUITY: { fetch: vi.fn() } as unknown as Fetcher,
    PROPOSAL_QUEUE: { send: vi.fn() } as unknown as Queue,
    ACT_QUEUE: { send: vi.fn() } as unknown as Queue,
    CACHE: { get: vi.fn(), put: vi.fn() } as unknown as KVNamespace,
    D1: {} as D1Database,
    ...overrides,
  };
}

describe("ACT_QUEUE approved-proposal mapping", () => {
  it("maps D1 proposal.list rows into dispatchable Proposal shapes", async () => {
    const mapped = mapApprovedProposalPayload({
      id: "prop-d1-1",
      status: "approved",
      action_type: "act_dispatch",
      action_description: "Escalate renewal risk",
      reasoning_summary: "NRR at risk",
      originating_entity_type: "account",
      reviewed_by: "usr_founder",
      reviewed_at: "2026-03-09T12:00:00.000Z",
      created_at: "2026-03-09T11:00:00.000Z",
      govern_plan_id: "gov-plan-55",
      work_id: "work-9",
      capability_id: "crm.renewal.escalate",
    });

    expect(mapped).toMatchObject({
      id: "prop-d1-1",
      status: "approved",
      approvedBy: "usr_founder",
      governPlanId: "gov-plan-55",
      action: {
        type: "act_dispatch",
        target: "account",
        capabilityId: "crm.renewal.escalate",
        workId: "work-9",
        reasoning: "NRR at risk",
      },
    });

    const env = mockEnv();
    const dispatched = await dispatchApproved([mapped as Proposal], env);
    expect(dispatched).toEqual(["prop-d1-1"]);
    expect(env.ACT_QUEUE.send).toHaveBeenCalledWith(
      expect.objectContaining({
        proposal_id: "prop-d1-1",
        govern_plan_id: "gov-plan-55",
        capability_id: "crm.renewal.escalate",
      })
    );
  });

  it("drops twin-auto approvals so dispatchApproved cannot self-approve", async () => {
    const mapped = mapApprovedProposalPayload({
      id: "prop-auto",
      status: "approved",
      reviewed_by: "twin-auto",
      action_type: "act_dispatch",
      target: "deal",
    });

    expect(mapped?.approvedBy).toBeUndefined();
    const env = mockEnv();
    expect(await dispatchApproved([mapped as Proposal], env)).toEqual([]);
    expect(env.ACT_QUEUE.send).not.toHaveBeenCalled();
  });

  it("rejects non-approved statuses", () => {
    expect(
      mapApprovedProposalPayload({
        id: "prop-pending",
        status: "pending",
        reviewed_by: "usr_founder",
      })
    ).toBeNull();
  });
});
