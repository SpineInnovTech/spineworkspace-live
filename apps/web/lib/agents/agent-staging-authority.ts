/**
 * Server-side authority for memory staging — rejects foreign Work, participation, evidence.
 */

import { fetchAgentParticipationFromBrain } from "@/lib/agents/agent-durable-gateway";
import { fetchSpineWorkRow } from "@/lib/spine-work-write";

function gatewayOrigin(): string {
  return (
    process.env.IW_GATEWAY_URL ||
    process.env.GATEWAY_URL ||
    process.env.NEXT_PUBLIC_IW_API_URL ||
    "http://localhost:8786"
  );
}

export async function verifyWorkIdForTenant(input: {
  bearer: string;
  tenantId: string;
  workId: string;
}): Promise<{ ok: true; tenantId: string } | { ok: false; error: string; status: number }> {
  const workId = input.workId.trim();
  if (!workId) {
    return { ok: false, error: "work_id_required", status: 400 };
  }

  const probe = await fetchSpineWorkRow(gatewayOrigin(), workId, input.bearer);
  if (probe.status === 403) {
    return { ok: false, error: "work_access_denied", status: 403 };
  }
  if (!probe.row) {
    return { ok: false, error: "work_not_found_for_session", status: 404 };
  }
  if (probe.tenantId !== input.tenantId) {
    return { ok: false, error: "foreign_work_rejected", status: 403 };
  }

  const rowTenant =
    typeof probe.row.tenant_id === "string" ? probe.row.tenant_id : probe.tenantId;
  if (rowTenant && rowTenant !== input.tenantId) {
    return { ok: false, error: "foreign_work_rejected", status: 403 };
  }

  return { ok: true, tenantId: probe.tenantId };
}

export async function verifyParticipationForSession(input: {
  bearer: string;
  tenantId: string;
  userId: string;
  correlationId: string;
  participationId: string;
  expectedWorkId?: string | null;
}): Promise<
  | {
      ok: true;
      workId: string | null;
      agentCatalogId: string | null;
      correlationId: string | null;
    }
  | { ok: false; error: string; status: number }
> {
  const participationId = input.participationId.trim();
  if (!participationId) {
    return { ok: false, error: "participation_id_required", status: 400 };
  }

  const loaded = await fetchAgentParticipationFromBrain({
    bearer: input.bearer,
    tenantId: input.tenantId,
    userId: input.userId,
    correlationId: input.correlationId,
    participationId,
  });

  if (!loaded.ok || !loaded.record) {
    return { ok: false, error: "participation_not_found", status: loaded.status === 404 ? 404 : 403 };
  }

  const record = loaded.record as {
    participation?: {
      workId?: string | null;
      agentCatalogId?: string | null;
      correlationId?: string | null;
      actorId?: string;
    };
    durable_objects?: { tenantBrainInstanceKey?: string };
  };

  if (record.durable_objects?.tenantBrainInstanceKey !== input.tenantId) {
    return { ok: false, error: "foreign_participation_rejected", status: 403 };
  }

  const recordActorId = record.participation?.actorId?.trim();
  if (recordActorId && recordActorId !== input.userId.trim()) {
    return { ok: false, error: "participation_actor_mismatch", status: 403 };
  }

  const workId = record.participation?.workId ?? null;
  if (workId) {
    const work = await verifyWorkIdForTenant({
      bearer: input.bearer,
      tenantId: input.tenantId,
      workId,
    });
    if (!work.ok) {
      return { ok: false, error: work.error, status: work.status };
    }
  }
  if (input.expectedWorkId && workId && input.expectedWorkId !== workId) {
    return { ok: false, error: "participation_work_mismatch", status: 403 };
  }

  return {
    ok: true,
    workId,
    agentCatalogId: record.participation?.agentCatalogId ?? null,
    correlationId: record.participation?.correlationId ?? null,
  };
}

/** Client-supplied evidence refs are never trusted for staging authority. */
export function assertNoForeignEvidenceRefs(body: {
  evidence_refs?: unknown;
  evidence_ref?: unknown;
}): { ok: true } | { ok: false; error: string; status: number } {
  const refs = body.evidence_refs;
  if (refs !== undefined && refs !== null) {
    if (Array.isArray(refs) && refs.length > 0) {
      return { ok: false, error: "client_evidence_refs_rejected", status: 403 };
    }
    if (!Array.isArray(refs)) {
      return { ok: false, error: "client_evidence_refs_rejected", status: 403 };
    }
  }
  if (body.evidence_ref !== undefined && body.evidence_ref !== null && body.evidence_ref !== "") {
    return { ok: false, error: "client_evidence_refs_rejected", status: 403 };
  }
  return { ok: true };
}

export type AgentRunOutcomeStatus = "succeeded" | "partial" | "failed";

export type AgentRunAudience = "ai" | "human" | "personal_ai";

export function deriveAgentRunOutcome(input: {
  proposalPresent: boolean;
  prepareError: string | null;
  durableRegistrationOk: boolean | null;
  memoryStageError: string | null;
}): AgentRunOutcomeStatus {
  if (!input.proposalPresent && input.prepareError) {
    return "failed";
  }
  if (input.proposalPresent && input.prepareError) {
    return "partial";
  }
  if (input.durableRegistrationOk === false) {
    return "partial";
  }
  if (input.memoryStageError) {
    return "partial";
  }
  if (input.proposalPresent) {
    // Proposal/handoff preparation only — not a verified provider execution outcome.
    return "partial";
  }
  return "partial";
}

/** Manual staging must not treat browser-supplied outcome labels as verified run evidence. */
export function resolveStagingOutcomeStatus(input: {
  clientAsserted?: AgentRunOutcomeStatus | undefined;
  derived?: AgentRunOutcomeStatus | null;
}): {
  outcomeStatus: AgentRunOutcomeStatus;
  userAssertedOutcome: AgentRunOutcomeStatus | null;
} {
  const userAssertedOutcome = input.clientAsserted ?? null;
  const outcomeStatus = input.derived ?? "partial";
  return { outcomeStatus, userAssertedOutcome };
}
