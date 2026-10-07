/**
 * POST /api/memory-promotion/stage — stage agent/work insight as promotion candidate (G-41).
 * Authority is server-derived; foreign Work/participation/evidence refs are rejected.
 */

import { NextRequest, NextResponse } from "next/server";

import { stageAgentMemoryCandidate } from "@/lib/agents/agent-memory-candidate-stage";
import {
  assertNoForeignEvidenceRefs,
  resolveStagingOutcomeStatus,
  verifyParticipationForSession,
  verifyWorkIdForTenant,
} from "@/lib/agents/agent-staging-authority";
import { resolveCapabilityActor } from "@/lib/capability/actor";
import { bearerFromRequestHeaders } from "@/lib/session";
import { getCorrelationId } from "@/lib/trace";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const actor = await resolveCapabilityActor(request);
  if (!actor) {
    return NextResponse.json({ error: "authentication_required" }, { status: 401 });
  }

  if (!actor.permissions.includes("spine:store:propose")) {
    return NextResponse.json({ error: "staging_not_permitted" }, { status: 403 });
  }

  const body = (await request.json().catch(() => null)) as {
    topic?: string;
    content?: string;
    category?: string;
    confidence?: number;
    lineage_ref?: string | null;
    agent_catalog_id?: string;
    work_id?: string | null;
    participation_id?: string | null;
    correlation_id?: string;
    outcome_status?: "succeeded" | "partial" | "failed";
    evidence_refs?: unknown;
    evidence_ref?: unknown;
  } | null;

  if (!body?.topic?.trim() || !body?.content?.trim()) {
    return NextResponse.json({ error: "topic_and_content_required" }, { status: 400 });
  }

  const evidenceGate = assertNoForeignEvidenceRefs(body);
  if (!evidenceGate.ok) {
    return NextResponse.json({ error: evidenceGate.error }, { status: evidenceGate.status });
  }

  const bearer = bearerFromRequestHeaders(request.headers);
  if (!bearer) {
    return NextResponse.json({ error: "authentication_required" }, { status: 401 });
  }

  const correlationId =
    body.correlation_id?.trim() || request.headers.get("x-correlation-id") || getCorrelationId();

  let resolvedWorkId = body.work_id?.trim() || body.lineage_ref?.trim() || null;
  let resolvedAgentId = body.agent_catalog_id?.trim() || null;

  if (body.participation_id?.trim()) {
    const part = await verifyParticipationForSession({
      bearer,
      tenantId: actor.tenantId,
      userId: actor.actorId,
      correlationId,
      participationId: body.participation_id.trim(),
      expectedWorkId: resolvedWorkId,
    });
    if (!part.ok) {
      return NextResponse.json({ error: part.error }, { status: part.status });
    }
    resolvedWorkId = part.workId ?? resolvedWorkId;
    resolvedAgentId = part.agentCatalogId ?? resolvedAgentId;
  }

  if (resolvedWorkId) {
    const work = await verifyWorkIdForTenant({
      bearer,
      tenantId: actor.tenantId,
      workId: resolvedWorkId,
    });
    if (!work.ok) {
      return NextResponse.json({ error: work.error }, { status: work.status });
    }
  }

  const requestedBy = resolvedAgentId
    ? `agent:${resolvedAgentId}`
    : `user:${actor.actorId}`;

  const audience = resolvedAgentId ? ("personal_ai" as const) : ("human" as const);

  const { outcomeStatus, userAssertedOutcome } = resolveStagingOutcomeStatus({
    clientAsserted: body.outcome_status,
    derived: null,
  });

  const staged = await stageAgentMemoryCandidate({
    tenantId: actor.tenantId,
    topic: body.topic,
    content: body.content,
    category: body.category ?? "agent_insight",
    confidence: body.confidence,
    lineageRef: resolvedWorkId,
    requestedBy,
    requestReason:
      "Work-surface output staged for governance review — not organizational truth or approved memory.",
    outcomeStatus,
    audience,
    participationId: body.participation_id?.trim() || null,
    evidenceRefs: resolvedWorkId ? [`work:${resolvedWorkId}`] : [],
    metadata: {
      work_id: resolvedWorkId,
      correlation_id: correlationId,
      staged_by: actor.actorId,
      workspace_id: actor.workspaceId,
      ...(userAssertedOutcome
        ? { user_asserted_outcome_status: userAssertedOutcome, outcome_verified: false }
        : { outcome_verified: false }),
    },
  });

  if (!staged.ok) {
    return NextResponse.json({ error: staged.error }, { status: staged.status });
  }

  return NextResponse.json({
    success: true,
    memory_id: staged.memoryId,
    promotion_status: "staging",
    org_memory_grounding: false,
    authority_note:
      "Candidate appears on the memory promotion queue — exact-version review/publication is a separate step.",
  });
}
