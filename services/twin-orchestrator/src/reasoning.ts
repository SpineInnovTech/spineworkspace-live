import { redactBeforeInference } from "../../../packages/context-contracts/src/active-context";
import type { Env, TwinContext, Reasoning } from "./types";

export async function reasonAboutContext(
  context: TwinContext,
  env: Env,
  tenantId: string
): Promise<Reasoning> {
  // Twin does NOT run inference directly. It delegates to Intelligence worker
  // using the pre-redacted, typed-budgeted ActiveContextBundle representation.
  const inferenceContextBlock =
    context.renderedInferenceContext ??
    JSON.stringify(redactBeforeInference(context).redacted, null, 2);

  const systemPrompt = `You are the Twin Cognitive Orchestrator.

You observe governed ActiveContextBundle state across 6 typed sections and reason about what should happen next.
You do NOT execute actions directly. You reason and propose governed actions linked to Work, Goals, KPIs, and Capabilities.

Current context summary:
- Time: ${context.timestamp}
- Pending signals: ${context.signals.length}
- Pending proposals: ${context.proposals.length}
- Time triggers: ${JSON.stringify(context.timeTriggers)}

Respond with JSON:
{
  "observations": ["string"],
  "risks": ["string"],
  "suggestedActions": [
    {
      "type": "memory_update|signal_review|objective_check|governance_action|act_dispatch",
      "target": "what this action targets",
      "reasoning": "why this matters",
      "impact": "expected outcome",
      "risk": "what could go wrong",
      "requiresApproval": true|false,
      "suggestedApprover": "founder|governance_bot|auto",
      "workId": "optional workId",
      "goalId": "optional goalId",
      "kpiId": "optional kpiId",
      "capabilityId": "optional capabilityId",
      "accountId": "optional accountId"
    }
  ],
  "priority": "critical|high|normal|low"
}`;

  const response = await env.INTELLIGENCE.fetch(
    new Request("http://internal/v1/test/rag", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-tenant-id": tenantId,
        "cf-worker": "twin-orchestrator",
      },
      body: JSON.stringify({
        question: `Analyze this governed system state and suggest next actions:\n${inferenceContextBlock}\n\nRespond with JSON matching this schema:\n${systemPrompt}`,
        tier: "balanced",
      }),
    })
  );

  if (!response.ok) {
    return {
      observations: ["Intelligence worker unavailable"],
      risks: ["Cannot reason about current state"],
      suggestedActions: [],
      priority: "normal",
    };
  }

  const result: any = await response.json();

  try {
    const content =
      result.data?.response || result.data?.content || result.content || result.response || "{}";
    const parsed = JSON.parse(content);
    const workRoot = (context.assembled?.workRoot ?? {}) as Record<string, unknown>;
    const businessContext = (context.assembled?.businessContext ?? {}) as Record<string, unknown>;
    const selection = (context.assembled?.selection ?? {}) as Record<string, unknown>;

    return {
      observations: parsed.observations || [],
      risks: parsed.risks || [],
      suggestedActions: (parsed.suggestedActions || []).map((a: any, i: number) => ({
        id: `action-${Date.now()}-${i}`,
        type: a.type || "governance_action",
        target: a.target || "unknown",
        reasoning: a.reasoning || "",
        impact: a.impact || "",
        risk: a.risk || "",
        requiresApproval: true,
        suggestedApprover: a.suggestedApprover || "founder",
        workId: a.workId || (typeof workRoot.workId === "string" ? workRoot.workId : undefined),
        goalId: a.goalId || (typeof businessContext.goalId === "string" ? businessContext.goalId : undefined),
        kpiId: a.kpiId,
        capabilityId: a.capabilityId,
        accountId:
          a.accountId ||
          (typeof workRoot.accountId === "string"
            ? workRoot.accountId
            : typeof selection.entityId === "string"
              ? selection.entityId
              : undefined),
      })),
      priority: parsed.priority || "normal",
    };
  } catch (_e) {
    return {
      observations: ["Failed to parse reasoning"],
      risks: ["AI response malformed"],
      suggestedActions: [],
      priority: "low",
    };
  }
}
