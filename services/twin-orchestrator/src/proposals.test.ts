import { describe, expect, it, vi } from "vitest";
import { generateProposals } from "./proposals";
import { dispatchApproved } from "./coordination";
import type { Env, Proposal, Reasoning } from "./types";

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

describe("Twin Proposals Authority & Governance Invariants", () => {
  it("never auto-approves proposals as twin-auto, always creates pending proposals", async () => {
    const env = mockEnv();
    const reasoning: Reasoning = {
      observations: ["Observation 1"],
      risks: [],
      suggestedActions: [
        {
          id: "act-1",
          type: "act_dispatch",
          target: "crm.deal.update",
          reasoning: "Test action",
          impact: "Update deal",
          risk: "Low",
          requiresApproval: false, // Model requested false
          suggestedApprover: "auto",
        },
      ],
      priority: "normal",
    };

    const proposals = await generateProposals(reasoning, env, "tenant-test");

    expect(proposals).toHaveLength(1);
    const proposal = proposals[0];
    expect(proposal.status).toBe("pending");
    expect(proposal.approvedBy).toBeUndefined();
    expect(proposal.approvedAt).toBeUndefined();

    // Act queue must NOT have been sent an unapproved action
    expect(env.ACT_QUEUE.send).not.toHaveBeenCalled();

    // Proposal queue must receive the pending proposal for external governance
    expect(env.PROPOSAL_QUEUE.send).toHaveBeenCalledWith(
      expect.objectContaining({
        proposal_id: proposal.id,
        action: "act_dispatch",
      })
    );

    // MCP envelope must not use Admin role
    const mcpFetch = env.MCP_CONNECTOR.fetch as unknown as ReturnType<typeof vi.fn>;
    expect(mcpFetch).toHaveBeenCalledOnce();
    const request = mcpFetch.mock.calls[0][0] as Request;
    const body = (await request.json()) as any;
    expect(body.actor.roles).toEqual(["twin"]);
    expect(body.actor.roles).not.toContain("Admin");
  });

  it("dispatchApproved refuses to dispatch proposals with twin-auto approval or unapproved status", async () => {
    const env = mockEnv();
    const proposals: Proposal[] = [
      {
        id: "prop-1",
        status: "approved",
        approvedBy: "twin-auto", // Illegitimate self-approval
        createdAt: new Date().toISOString(),
        action: {
          id: "a-1",
          type: "act_dispatch",
          target: "deal",
          reasoning: "r",
          impact: "i",
          risk: "low",
          requiresApproval: false,
          suggestedApprover: "auto",
        },
      },
      {
        id: "prop-2",
        status: "pending", // Unapproved
        createdAt: new Date().toISOString(),
        action: {
          id: "a-2",
          type: "act_dispatch",
          target: "deal",
          reasoning: "r",
          impact: "i",
          risk: "low",
          requiresApproval: true,
          suggestedApprover: "founder",
        },
      },
      {
        id: "prop-3",
        status: "approved",
        approvedBy: "usr_human_founder_1", // Authoritative human approval
        createdAt: new Date().toISOString(),
        action: {
          id: "a-3",
          type: "act_dispatch",
          target: "deal",
          reasoning: "r",
          impact: "i",
          risk: "low",
          requiresApproval: true,
          suggestedApprover: "founder",
        },
      },
    ];

    const dispatched = await dispatchApproved(proposals, env);

    // Only the legitimately approved proposal (prop-3) should be dispatched
    expect(dispatched).toEqual(["prop-3"]);
    expect(env.ACT_QUEUE.send).toHaveBeenCalledOnce();
    expect(env.ACT_QUEUE.send).toHaveBeenCalledWith(
      expect.objectContaining({
        proposal_id: "prop-3",
      })
    );
  });
});
