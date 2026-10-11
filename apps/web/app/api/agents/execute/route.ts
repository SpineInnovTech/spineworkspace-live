/**
 * Governed agent execution BFF — registration, context, proposal, handoff prep.
 * Replaces client-side mock activation; does not fake persistence or approval.
 */

import { NextRequest, NextResponse } from "next/server";

import type { AgentParticipationRecord } from "@/components/iw/contracts/agent-work-contract";
import { continuityFromBusinessContextPayload } from "@/lib/agents/agent-continuity-snapshot";
import {
  observationsFromContext,
  reasoningFromGatewaySteps,
  validateAgentExecutionRequest,
} from "@/lib/agents/agent-execution-service";
import {
  evaluateAgentActivationState,
  getAgentById,
  type AgentExecutionRequest,
  type AgentExecutionResult,
  type AgentProposal,
} from "@/lib/agents/agent-registry";
import { resolveAgentRuntimeBinding } from "@/lib/agents/agent-runtime-inventory";
import {
  buildDurableObjectAnchors,
  registerAgentParticipationInBrain,
  registerApprovalInBrain,
  registerExecutionInBrain,
} from "@/lib/agents/agent-durable-gateway";
import { stageAgentMemoryCandidate } from "@/lib/agents/agent-memory-candidate-stage";
import {
  deriveAgentRunOutcome,
  verifyWorkIdForTenant,
} from "@/lib/agents/agent-staging-authority";
import { resolveDomainWorkAgentBinding } from "@/lib/agents/domain-work-agent-binding";
import { resolveSessionPrincipal } from "@/lib/gateway/session-principal";
import { createCanonicalWorkRecord } from "@/lib/spine/create-canonical-work-record";
import { bearerFromRequestHeaders } from "@/lib/session";
import { getCorrelationId } from "@/lib/trace";
import { resolveGatewayFetcher } from "@/lib/server/gateway-transport";

export const dynamic = "force-dynamic";

const GATEWAY_URL =
  process.env.IW_GATEWAY_URL ||
  process.env.GATEWAY_URL ||
  process.env.NEXT_PUBLIC_IW_API_URL ||
  "https://gateway.spineworkspace.com";

async function loadBusinessContext(request: NextRequest, domain?: string) {
  const qs = domain ? `?domain=${encodeURIComponent(domain)}` : "";
  const origin = new URL(request.url).origin;
  try {
    const res = await (await resolveGatewayFetcher())(`${origin}/api/spine/business-context${qs}`, {
      headers: {
        Authorization: request.headers.get("authorization") ?? "",
        cookie: request.headers.get("cookie") ?? "",
      },
      cache: "no-store",
    });
    if (!res.ok) return continuityFromBusinessContextPayload(null);
    const body = await res.json();
    return continuityFromBusinessContextPayload(body);
  } catch {
    return continuityFromBusinessContextPayload(null);
  }
}


export async function POST(request: NextRequest) {
  const bearer = bearerFromRequestHeaders(request.headers);
  if (!bearer) {
    return NextResponse.json({ error: "authentication_required" }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as
    | (AgentExecutionRequest & {
        viewId?: string;
        workId?: string | null;
        domainId?: string;
      })
    | null;

  if (!body?.agentId || !body.prompt?.trim()) {
    return NextResponse.json({ error: "agentId and prompt required" }, { status: 400 });
  }

  const validation = validateAgentExecutionRequest(body);
  if (!validation.ok) {
    return NextResponse.json({ error: validation.reasons.join(" ") }, { status: 403 });
  }

  const agent = getAgentById(body.agentId)!;
  const runtime = resolveAgentRuntimeBinding(body.agentId);
  const correlationId = request.headers.get("x-correlation-id") || getCorrelationId();
  const domain = body.domainId ?? body.domain;
  const viewId = body.viewId ?? "dashboard";

  const continuity = await loadBusinessContext(request, domain);
  const activation = evaluateAgentActivationState(agent, continuity);

  const availability = {
    available: activation.isActivated && agent.status === "active",
    reasons: activation.isActivated ? [] : activation.reasons,
  };

  if (!availability.available && !body.dryRun) {
    return NextResponse.json(
      {
        error: "agent_not_available",
        availability,
      },
      { status: 409 }
    );
  }

  const start = Date.now();

  let principal: Awaited<ReturnType<typeof resolveSessionPrincipal>> = null;
  if (!body.dryRun) {
    principal = await resolveSessionPrincipal(bearer, correlationId);
    if (!principal) {
      return NextResponse.json({ error: "principal_unresolved" }, { status: 401 });
    }
  }

  let workId = body.workId ?? null;
  let workCreateError: string | null = null;

  if (!workId && !body.dryRun && body.prompt.trim()) {
    const created = await createCanonicalWorkRecord(bearer, {
      title: `Agent: ${body.prompt.slice(0, 120)}`,
      objective: body.prompt.slice(0, 500),
      department: domain,
      status: "todo",
      context_contract: {
        domain_id: domain,
        view_id: viewId,
        agent_catalog_id: body.agentId,
        entity_id: body.entityId,
        entity_type: body.entityType,
      },
      metadata: {
        source: "agent_execute",
        correlation_id: correlationId,
      },
    });
    if (created.ok) {
      workId = created.work_id;
    } else {
      workCreateError = created.error;
    }
  }

  if (!body.dryRun && !workId) {
    return NextResponse.json(
      {
        error: "canonical_work_required",
        workCreateError,
        availability,
        message:
          "Agent Work assignment requires a durable Pipeline work_id before propose or dispatch.",
      },
      { status: workCreateError === "projection_not_authorized" ? 403 : 503 }
    );
  }

  if (!body.dryRun && workId && principal) {
    const workAuth = await verifyWorkIdForTenant({
      bearer,
      tenantId: principal.tenantId,
      workId,
    });
    if (!workAuth.ok) {
      return NextResponse.json(
        { error: workAuth.error, availability },
        { status: workAuth.status }
      );
    }
  }

  const binding = resolveDomainWorkAgentBinding(domain ?? "general", viewId);
  const capabilityId = binding.suggestedCapabilityIds[0] ?? agent.capabilities[0]?.id ?? null;

  let proposal: AgentProposal | undefined;
  let approvalId: string | null = null;
  let prepareError: string | null = null;

  if (!body.dryRun && workId && (runtime.twinFacing || agent.category === "domain-twin")) {
    try {
      const proposeRes = await (await resolveGatewayFetcher())(`${GATEWAY_URL}/api/v1/twin/propose`, {
        method: "POST",
        headers: {
          Authorization: bearer,
          "Content-Type": "application/json",
          "x-correlation-id": correlationId,
        },
        body: JSON.stringify({ work_id: workId }),
        cache: "no-store",
      });
      const proposeBody = (await proposeRes.json().catch(() => null)) as {
        proposal?: {
          proposal_id?: string;
          intent?: string;
          rationale?: string;
          governance?: { approval?: string };
          prepare_body?: Record<string, unknown>;
        };
      } | null;

      if (proposeBody?.proposal?.proposal_id) {
        proposal = {
          id: proposeBody.proposal.proposal_id,
          title: proposeBody.proposal.intent ?? `${agent.name} proposal`,
          summary:
            proposeBody.proposal.rationale ??
            "Gateway contextual proposal — interpretation until approved and verified.",
          recommendedAction: {
            targetSystem: "governed-capability",
            operation: capabilityId ?? "proposal.execute",
            payload: {
              workId,
              agentId: body.agentId,
              prompt: body.prompt,
              prepareBody: proposeBody.proposal.prepare_body ?? {},
            },
          },
          confidence: 0.85,
          riskLevel: "medium",
          requiresApproval: proposeBody.proposal.governance?.approval === "requires_approval",
          oodaAffordance: "approve_action",
        };

        if (proposeBody.proposal.prepare_body && proposal.requiresApproval) {
          const prepRes = await (await resolveGatewayFetcher())(`${GATEWAY_URL}/api/v1/handoff/prepare`, {
            method: "POST",
            headers: {
              Authorization: bearer,
              "Content-Type": "application/json",
              "x-correlation-id": correlationId,
            },
            body: JSON.stringify(proposeBody.proposal.prepare_body),
            cache: "no-store",
          });
          if (prepRes.ok) {
            const prep = (await prepRes.json()) as { package_id?: string; id?: string };
            approvalId = prep.package_id ?? prep.id ?? null;
          } else {
            prepareError = `handoff_prepare_${prepRes.status}`;
          }
        }
      }
    } catch {
      prepareError = "gateway_propose_unavailable";
    }
  }

  if (!proposal && capabilityId && !body.dryRun && workId) {
    try {
      const prepRes = await fetch(new URL("/api/capability/prepare", request.url), {
        method: "POST",
        headers: {
          Authorization: bearer,
          "Content-Type": "application/json",
          cookie: request.headers.get("cookie") ?? "",
        },
        body: JSON.stringify({
          capability_id: capabilityId,
          work_id: workId,
          entity_id: body.entityId,
          entity_type: body.entityType,
          input: { prompt: body.prompt, agentId: body.agentId, domain },
          correlation_id: correlationId,
        }),
      });
      if (prepRes.ok) {
        const prepBody = (await prepRes.json()) as { plan_id?: string; intent_id?: string };
        approvalId = prepBody.plan_id ?? prepBody.intent_id ?? approvalId;
        proposal = {
          id: approvalId ?? `cap_${Date.now()}`,
          title: `${agent.name}: capability prepare`,
          summary: "Capability intent prepared — awaiting governance decision.",
          recommendedAction: {
            targetSystem: "govern",
            operation: capabilityId,
            payload: { workId, domain, viewId },
          },
          confidence: 0.8,
          riskLevel: "medium",
          requiresApproval: true,
          oodaAffordance: "approve_action",
        };
      }
    } catch {
      /* honest absence */
    }
  }

  const actorId = principal?.userId ?? body.tenantId;

  const participation: AgentParticipationRecord = {
    actorId,
    agentCatalogId: body.agentId,
    runtimeActorId: runtime.runtimeActorId,
    workId,
    contextVersion: continuity.source === "persisted" ? `ctx_${continuity.totalMemories}_${continuity.signalsAvailable}` : null,
    capabilityId,
    approvalId,
    executionId: null,
    evidenceRefs: [],
    continuityId: workId ? `continuity:${workId}` : null,
    routeProfile: body.routeProfileOverride ?? agent.routeProfile,
    correlationId,
    resultKind: proposal ? "proposal" : "interpretation",
  };

  let durableRegistration: { ok: boolean; status: number; body?: unknown } | null = null;
  if (!body.dryRun && principal && workId) {
    const anchors = buildDurableObjectAnchors(
      principal.tenantId,
      principal.userId,
      correlationId
    );
    participation.durableObjects = anchors;

    durableRegistration = await registerAgentParticipationInBrain({
      bearer,
      tenantId: principal.tenantId,
      userId: principal.userId,
      correlationId,
      participation,
      anchors,
    });

    const regBody = durableRegistration.body as { id?: string } | undefined;
    if (durableRegistration.ok && regBody?.id && participation.durableObjects) {
      participation.durableObjects.participationId = regBody.id;
    }

    if (proposal) {
      const exec = await registerExecutionInBrain({
        bearer,
        tenantId: principal.tenantId,
        userId: principal.userId,
        correlationId,
        execution: {
          id: `exec_${correlationId}`,
          proposal_id: proposal.id,
          title: proposal.title,
          action_type: capabilityId ?? "proposal",
        },
      });
      if (exec.ok) {
        participation.executionId = `exec_${correlationId}`;
      }

      if (proposal.requiresApproval) {
        const appr = await registerApprovalInBrain({
          bearer,
          tenantId: principal.tenantId,
          userId: principal.userId,
          correlationId,
          approval: {
            proposal_id: proposal.id,
            title: proposal.title,
            summary: proposal.summary,
            confidence: proposal.confidence,
          },
        });
        if (appr.ok && appr.approvalId) {
          participation.approvalId = appr.approvalId;
          approvalId = appr.approvalId;
        }
      }
    }
  }

  const runOutcome = deriveAgentRunOutcome({
    proposalPresent: Boolean(proposal),
    prepareError,
    durableRegistrationOk: durableRegistration?.ok ?? null,
    memoryStageError: null,
  });

  let memoryCandidateId: string | null = null;
  let memoryStageError: string | null = null;
  let runOutcomeStatus = runOutcome;

  if (!body.dryRun && workId && principal) {
    const shouldStageLearning =
      Boolean(proposal) ||
      Boolean(prepareError) ||
      durableRegistration?.ok === false ||
      body.prompt.trim().length > 0;

    if (shouldStageLearning) {
      const participationId = participation.durableObjects?.participationId ?? correlationId;
      const summaryBody = [
        proposal?.summary,
        prepareError ? `Prepare/handoff: ${prepareError}` : null,
        durableRegistration && !durableRegistration.ok
          ? `TenantBrain registration HTTP ${durableRegistration.status}`
          : null,
        !proposal && !prepareError ? body.prompt.slice(0, 1500) : null,
      ]
        .filter(Boolean)
        .join("\n\n");

      const staged = await stageAgentMemoryCandidate({
        tenantId: principal.tenantId,
        topic:
          proposal?.title ??
          (runOutcome === "failed"
            ? `Agent run (failed): ${agent.name}`
            : `Agent run (${runOutcome}): ${agent.name}`),
        content: summaryBody.slice(0, 8000),
        category: proposal ? "agent_proposal" : "agent_learning",
        confidence: proposal?.confidence ?? (runOutcome === "failed" ? 0.45 : 0.55),
        lineageRef: workId,
        requestedBy: `agent:${body.agentId}`,
        requestReason:
          "Agent result ingestion — staging only; preserves outcome and AI audience until governed promotion.",
        outcomeStatus: runOutcome,
        audience: "ai",
        participationId,
        evidenceRefs: [`work:${workId}`, `participation:${participationId}`],
        metadata: {
          correlation_id: correlationId,
          view_id: viewId,
          domain_id: domain,
          proposal_id: proposal?.id,
          prepare_error: prepareError,
          entity_id: body.entityId,
          entity_type: body.entityType,
          context_version: participation.contextVersion,
        },
      });
      if (staged.ok) {
        memoryCandidateId = staged.memoryId;
        participation.resultKind = "memory_candidate";
        participation.evidenceRefs = [
          ...participation.evidenceRefs,
          `memory:${staged.memoryId}`,
          `work:${workId}`,
        ];
      } else {
        memoryStageError = staged.error;
        runOutcomeStatus =
          runOutcome === "succeeded" ? "partial" : runOutcome;
      }
    }
  }

  if (memoryStageError && runOutcomeStatus === "succeeded") {
    runOutcomeStatus = "partial";
  }

  const resolvedStatus: AgentExecutionResult["status"] = body.dryRun
    ? "dry_run"
    : runOutcomeStatus === "failed"
      ? "failed"
      : runOutcomeStatus === "partial"
        ? proposal
          ? "partial"
          : "context_only"
        : proposal
          ? "proposal_generated"
          : "context_only";

  const result: AgentExecutionResult = {
    executionId: `exec_${correlationId}`,
    agentId: body.agentId,
    agentName: agent.name,
    status: resolvedStatus,
    observations: observationsFromContext({
      entityId: body.entityId,
      entityType: body.entityType,
      domain,
      memoryCount: continuity.totalMemories,
      signalCount: continuity.signalsAvailable,
    }),
    reasoningChain: reasoningFromGatewaySteps({
      agentName: agent.name,
      domain,
      prompt: body.prompt,
      snapshotDetail: continuity.detail,
      proposalPresent: Boolean(proposal),
    }),
    proposal,
    output: {
      dryRun: Boolean(body.dryRun),
      availability,
      prepareError,
      workCreateError,
      durableRegistration,
      memoryCandidateId,
      memoryStageError,
      runOutcome: runOutcomeStatus,
      audience: "ai",
      orgMemoryGrounding: false,
      interpretationNotice:
        "Agent output is interpretation until independently verified and governance-approved.",
      participation,
      domainBinding: binding,
    },
    latencyMs: Date.now() - start,
    tokensUsed: 0,
    timestamp: new Date().toISOString(),
  };

  return NextResponse.json({ result, participation, availability });
}
