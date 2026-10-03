/**
 * Build canonical CapabilityIntent payloads from Workbench surfaces.
 *
 * The browser never invents a capability id. A Work row or Twin proposal may
 * carry an explicit `governance_prepare` canonical body; otherwise a guarded
 * fallback derives the intent from Spine-authored fields only.
 */

import type { SpineRow } from "@/lib/spine-business-context";

export interface PreparedIntent {
  capability_id: string;
  input: Record<string, unknown>;
  expected_effects: {
    description: string;
    targetId?: string;
    assertions?: Record<string, unknown>;
  }[];
  evidence?: { id: string; kind: string; capturedAt: string; summary?: string; uri?: string }[];
  connection_id?: string;
  preferred_provider?: string;
  work_id?: string;
  entity_id?: string;
  entity_type?: string;
  idempotency_key?: string;
  correlation_id?: string;
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function asString(value: unknown): string | undefined {
  return typeof value === "string" && value ? value : undefined;
}

/**
 * Build a prepare body from a Spine Work row surfaced in the queue.
 *
 * Explicit canonical body wins:
 *   data.governance_prepare.capability_id
 *   data.governance_prepare.expected_effects[]
 *
 * Fallback (fail-closed derivation):
 *   data.capability_id + data.capability_input + default expected effect
 */
export function intentFromQueueRow(row: SpineRow): PreparedIntent | null {
  const data = row.data ?? {};
  const explicit = asRecord(data.governance_prepare);
  if (explicit?.capability_id && Array.isArray(explicit.expected_effects)) {
    return {
      capability_id: String(explicit.capability_id),
      input: asRecord(explicit.input) ?? {},
      expected_effects: explicit.expected_effects as PreparedIntent["expected_effects"],
      evidence: Array.isArray(explicit.evidence) ? explicit.evidence as PreparedIntent["evidence"] : undefined,
      connection_id: asString(explicit.connection_id),
      preferred_provider: asString(explicit.preferred_provider),
      work_id: asString(explicit.work_id) ?? row.id,
      entity_id: asString(explicit.entity_id),
      entity_type: asString(explicit.entity_type),
      idempotency_key: asString(explicit.idempotency_key) ?? `wb_queue_${row.id}_${Date.now()}`,
      correlation_id: asString(explicit.correlation_id),
    };
  }

  const capabilityId = asString(data.capability_id);
  if (!capabilityId || !row.id) return null;

  const input = asRecord(data.capability_input) ?? { work_id: row.id };
  const expectedEffects = Array.isArray(data.expected_effects)
    ? (data.expected_effects as PreparedIntent["expected_effects"])
    : [
        {
          description: `Execute ${capabilityId} for work ${row.id}`,
          targetId: asString(data.target_id) ?? row.id,
        },
      ];

  return {
    capability_id: capabilityId,
    input,
    expected_effects: expectedEffects,
    work_id: row.id,
    idempotency_key: `wb_queue_${row.id}_${Date.now()}`,
  };
}

/**
 * Build a prepare body from a Twin proposal.
 *
 * Explicit canonical body wins:
 *   proposal.governance_prepare.capability_id
 *   proposal.governance_prepare.expected_effects[]
 *
 * Fallback (guarded derivation from the Twin prepare_body):
 *   prepare_body.capabilities[0] + prepare_body.action.params
 */
export function intentFromTwinProposal(
  proposal: Record<string, unknown>
): PreparedIntent | null {
  const explicit = asRecord(proposal.governance_prepare);
  if (explicit?.capability_id && Array.isArray(explicit.expected_effects)) {
    return {
      capability_id: String(explicit.capability_id),
      input: asRecord(explicit.input) ?? {},
      expected_effects: explicit.expected_effects as PreparedIntent["expected_effects"],
      evidence: Array.isArray(explicit.evidence) ? explicit.evidence as PreparedIntent["evidence"] : undefined,
      connection_id: asString(explicit.connection_id),
      preferred_provider: asString(explicit.preferred_provider),
      work_id: asString(explicit.work_id),
      entity_id: asString(explicit.entity_id),
      entity_type: asString(explicit.entity_type),
      idempotency_key:
        asString(explicit.idempotency_key) ?? `twin_${proposal.proposal_id ?? Date.now()}`,
      correlation_id: asString(explicit.correlation_id),
    };
  }

  const prepareBody = asRecord(proposal.prepare_body);
  const capabilities = Array.isArray(prepareBody?.capabilities)
    ? (prepareBody.capabilities as unknown[]).filter((c): c is string => typeof c === "string")
    : [];
  const capabilityId = capabilities[0];
  if (!capabilityId) return null;

  const action = asRecord(prepareBody?.action);
  const work = asRecord(prepareBody?.work);
  const workId = asString(work?.id);

  const input: Record<string, unknown> = {
    ...(action?.params && typeof action.params === "object"
      ? (action.params as Record<string, unknown>)
      : {}),
    ...(workId ? { work_id: workId } : {}),
  };

  const target = asString(action?.target) ?? capabilityId;
  const kind = asString(action?.kind) ?? "execute";

  return {
    capability_id: capabilityId,
    input,
    expected_effects: [
      {
        description: `Execute ${capabilityId}: ${kind} on ${target}`,
        targetId: workId,
      },
    ],
    work_id: workId,
    idempotency_key: `twin_${proposal.proposal_id ?? Date.now()}`,
  };
}
