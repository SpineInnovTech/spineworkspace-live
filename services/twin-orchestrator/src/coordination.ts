import type { Env, Proposal } from "./types";

// MCP tool invocation envelope
function mcpInvoke(tenantId: string, toolName: string, args: Record<string, unknown>) {
  return {
    request_id: `twin-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    actor: {
      tenant_id: tenantId,
      user_id: "twin-orchestrator",
      roles: ["Admin"] as const,
    },
    tool: {
      name: toolName,
      arguments: args,
    },
  };
}

export async function dispatchApproved(proposals: Proposal[], env: Env): Promise<string[]> {
  // Only dispatch eligible proposals; builds the message list once (O(n), no I/O).
  const messages = proposals
    .filter((p) => p.status === "approved" && !p.action.requiresApproval)
    .map((p) => ({
      body: {
        proposal_id: p.id,
        type: p.action.type,
        target: p.action.target,
        reasoning: p.action.reasoning,
      },
      id: p.id,
    }));

  if (messages.length === 0) return [];

  // Batch send: one queue operation instead of N sequential awaits.
  await env.ACT_QUEUE.sendBatch(messages.map((m) => ({ body: m.body })));

  return messages.map((m) => m.id);
}

export async function monitorOutcomes(dispatchedIds: string[], env: Env): Promise<void> {
  if (dispatchedIds.length === 0) return;

  // Fan out status checks concurrently instead of awaiting each sequentially.
  const results = await Promise.allSettled(
    dispatchedIds.map(async (id) => {
      const status = await env.MCP_CONNECTOR.fetch(
        new Request("http://internal/invoke", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-tenant-id": "iw-customer-zero",
            "cf-worker": "twin-orchestrator",
          },
          body: JSON.stringify(
            mcpInvoke("iw-customer-zero", "proposal.status", {
              tenant_id: "iw-customer-zero",
              proposal_id: id,
            })
          ),
        })
      );
      if (!status.ok) return null;
      const result: any = await status.json();
      return { id, result };
    })
  );

  // Collect follow-up messages and send them in a single batch operation.
  const followups: { body: Record<string, unknown> }[] = [];

  for (const res of results) {
    if (res.status !== "fulfilled" || !res.value) continue;
    const { id, result } = res.value;

    if (result.status === "completed") {
      // Propose memory update (does NOT write directly)
      followups.push({
        body: {
          type: "memory_update",
          source: "twin_outcome",
          data: {
            proposal_id: id,
            outcome: result.outcome,
            timestamp: new Date().toISOString(),
          },
        },
      });
    } else if (result.status === "failed") {
      // Escalate
      followups.push({
        body: {
          type: "escalation",
          source: "twin_monitor",
          data: {
            proposal_id: id,
            error: result.error,
            requires_founder_attention: true,
          },
        },
      });
    }
  }

  if (followups.length > 0) {
    await env.PROPOSAL_QUEUE.sendBatch(followups);
  }
}
