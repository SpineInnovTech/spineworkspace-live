import type { AgentParticipationRecord } from "@/components/iw/contracts/agent-work-contract";
import type {
  AgentExecutionRequest,
  AgentExecutionResult,
  AgentObservation,
  AgentReasoningStep,
} from "@/lib/agents/agent-registry";
import { getAgentById } from "@/lib/agents/agent-registry";
import { resolveAgentRuntimeBinding } from "@/lib/agents/agent-runtime-inventory";
import { isAgentPermittedForWorkSurface } from "@/lib/agents/domain-work-agent-binding";
import { getCorrelationId } from "@/lib/trace";

export interface AgentExecuteApiResponse {
  result: AgentExecutionResult;
  participation: AgentParticipationRecord;
  availability: { available: boolean; reasons: string[] };
}

function buildParticipation(
  request: AgentExecutionRequest & { viewId?: string; workId?: string | null },
  runtimeActorId: string,
  correlationId: string,
  overrides: Partial<AgentParticipationRecord> = {}
): AgentParticipationRecord {
  return {
    actorId: request.tenantId,
    agentCatalogId: request.agentId,
    runtimeActorId,
    workId: overrides.workId ?? request.workId ?? null,
    contextVersion: overrides.contextVersion ?? null,
    capabilityId: overrides.capabilityId ?? null,
    approvalId: overrides.approvalId ?? null,
    executionId: overrides.executionId ?? null,
    evidenceRefs: overrides.evidenceRefs ?? [],
    continuityId: overrides.continuityId ?? null,
    routeProfile:
      request.routeProfileOverride ??
      getAgentById(request.agentId)?.routeProfile ??
      "reasoning-standard",
    correlationId,
    resultKind: overrides.resultKind ?? "interpretation",
  };
}

/** Browser BFF entry — governed agent dispatch (no client-side mock). */
export async function executeAgentTask(
  request: AgentExecutionRequest & {
    viewId?: string;
    workId?: string | null;
    domainId?: string;
  }
): Promise<AgentExecuteApiResponse> {
  const correlationId = getCorrelationId();
  const res = await fetch("/api/agents/execute", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-correlation-id": correlationId,
    },
    body: JSON.stringify(request),
  });

  const body = (await res.json().catch(() => null)) as
    | AgentExecuteApiResponse
    | {
        error?: string;
        availability?: { available?: boolean; reasons?: unknown };
      }
    | null;

  if (!res.ok || !body || !("result" in body)) {
    const agent = getAgentById(request.agentId);
    const binding = resolveAgentRuntimeBinding(request.agentId);
    const errorMessage =
      body && "error" in body && body.error ? String(body.error) : `agent_execute_${res.status}`;
    const reasons = Array.isArray(body?.availability?.reasons)
      ? body.availability.reasons.filter((reason): reason is string => typeof reason === "string")
      : [];

    const fallback: AgentExecutionResult = {
      executionId: `exec_blocked_${Date.now()}`,
      agentId: request.agentId,
      agentName: agent?.name ?? request.agentId,
      status: "blocked",
      observations: [],
      reasoningChain: [],
      output: { error: errorMessage },
      latencyMs: 0,
      tokensUsed: 0,
      timestamp: new Date().toISOString(),
    };

    return {
      result: fallback,
      participation: buildParticipation(request, binding.runtimeActorId, correlationId),
      availability: { available: false, reasons: reasons.length ? reasons : [errorMessage] },
    };
  }

  return body;
}

export function validateAgentExecutionRequest(
  request: AgentExecutionRequest & { domainId?: string; viewId?: string }
): { ok: boolean; reasons?: string[] } {
  const agent = getAgentById(request.agentId);
  if (!agent) {
    return { ok: false, reasons: [`Unknown agent catalog id: ${request.agentId}`] };
  }
  if (agent.status === "maintenance") {
    return { ok: false, reasons: [`${agent.name} is in maintenance.`] };
  }
  const domainKey = request.domainId ?? request.domain ?? "";
  const viewId = request.viewId ?? "dashboard";
  if (domainKey && !isAgentPermittedForWorkSurface(domainKey, viewId, request.agentId)) {
    return {
      ok: false,
      reasons: [
        `Agent ${request.agentId} is not permitted on Work surface ${domainKey}/${viewId}.`,
      ],
    };
  }
  if (request.autonomyLevel === "autonomous" && agent.autonomyLevel !== "autonomous") {
    return {
      ok: false,
      reasons: ["Autonomous dispatch requires an agent explicitly authorized for autonomous mode."],
    };
  }
  return { ok: true };
}

export function reasoningFromGatewaySteps(input: {
  agentName: string;
  domain?: string;
  prompt: string;
  snapshotDetail?: string;
  proposalPresent: boolean;
}): AgentReasoningStep[] {
  return [
    {
      step: 1,
      phase: "Observe",
      title: "Authorized context gather",
      details:
        input.snapshotDetail ??
        `Gathering Business Context for ${input.domain ?? "workspace"} (provenance recorded).`,
      confidence: 0.9,
    },
    {
      step: 2,
      phase: "Orient",
      title: "Twin / agent interpretation",
      details: `${input.agentName} interprets the request as advisory analysis until evidence and approval gates pass.`,
      confidence: 0.88,
    },
    {
      step: 3,
      phase: "Decide",
      title: input.proposalPresent ? "Proposal persisted" : "No executable proposal",
      details: input.proposalPresent
        ? "Exact plan version stored for human approval — agent cannot self-approve consequential actions."
        : "No governed proposal returned; Work remains unchanged.",
      confidence: input.proposalPresent ? 0.92 : 0.5,
    },
    {
      step: 4,
      phase: "Act",
      title: "Awaiting human or Hermes dispatch",
      details: "Execution requires approval receipt and Governed Executor / capability plane.",
      confidence: 0.85,
    },
  ];
}

export function observationsFromContext(input: {
  entityId?: string;
  entityType?: string;
  domain?: string;
  memoryCount: number;
  signalCount: number;
}): AgentObservation[] {
  return [
    {
      source: "BusinessContext",
      type: "work_surface_context",
      data: {
        entityId: input.entityId,
        entityType: input.entityType,
        domain: input.domain,
        memoryCount: input.memoryCount,
        signalCount: input.signalCount,
        interpretation: true,
      },
      timestamp: new Date().toISOString(),
    },
  ];
}
