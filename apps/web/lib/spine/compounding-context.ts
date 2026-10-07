/**
 * Spine context anchors for Twin and workflow BFF routes.
 * Ensures AI assist/propose paths are tied to governed business context.
 */

import type { SpineContextAnchor } from "@spineworkspace/contracts";

export type TwinAnchoredAction = "ask" | "analyze" | "assign" | "approve" | "store";

export interface TwinAnchorInput {
  account_id?: string;
  entity_id?: string;
  context?: Record<string, unknown>;
  entity?: Record<string, unknown>;
  proposal?: Record<string, unknown>;
}

function asString(value: unknown): string | undefined {
  return typeof value === "string" && value.trim().length > 0 ? value.trim() : undefined;
}

function fromContext(context: Record<string, unknown> | undefined): Partial<SpineContextAnchor> {
  if (!context) return {};
  return {
    workId: asString(context.work_id) ?? asString(context.workId),
    entityId: asString(context.entity_id) ?? asString(context.entityId),
    entityType: asString(context.entity_type) ?? asString(context.entityType),
    accountId: asString(context.account_id) ?? asString(context.accountId),
    signalId: asString(context.signal_id) ?? asString(context.signalId),
    objectiveId: asString(context.objective_id) ?? asString(context.objectiveId),
    kpiId: asString(context.kpi_id) ?? asString(context.kpiId),
    processId: asString(context.process_id) ?? asString(context.processId),
  };
}

/** Extract spine anchors from a Twin API request body. */
export function extractSpineAnchors(
  tenantId: string,
  input: TwinAnchorInput
): SpineContextAnchor {
  const ctx = fromContext(input.context);
  const entity = input.entity;
  return {
    tenantId,
    workId: ctx.workId ?? asString(input.proposal?.work_id),
    entityId:
      input.entity_id ??
      ctx.entityId ??
      asString(entity?.id) ??
      asString(entity?.entity_id),
    entityType: ctx.entityType ?? asString(entity?.entity_type),
    accountId:
      input.account_id ??
      ctx.accountId ??
      asString(entity?.account_id),
    signalId: ctx.signalId,
    objectiveId: ctx.objectiveId,
    kpiId: ctx.kpiId,
    processId: ctx.processId,
  };
}

export function hasSpineAnchor(anchor: SpineContextAnchor): boolean {
  return Boolean(
    anchor.workId ||
      anchor.entityId ||
      anchor.accountId ||
      anchor.signalId ||
      anchor.objectiveId ||
      anchor.kpiId ||
      anchor.processId
  );
}

/** Fail closed when AI assist would not be tied to shared business context. */
export function assertSpineAnchoredTwinAction(
  action: TwinAnchoredAction,
  anchor: SpineContextAnchor
): { ok: true } | { ok: false; error: string } {
  if (action === "store" || action === "approve") {
    return { ok: true };
  }
  if (action === "ask" || action === "analyze" || action === "assign") {
    if (!hasSpineAnchor(anchor)) {
      return {
        ok: false,
        error:
          "spine_anchor_required: provide work_id, entity_id, account_id, signal_id, or objective_id in context",
      };
    }
  }
  return { ok: true };
}

export function enrichTwinPayloadContext(
  base: Record<string, unknown>,
  anchor: SpineContextAnchor,
  orient?: {
    approved_memory?: unknown[];
    memory_candidates?: unknown[];
    orient_summary?: string;
  }
): Record<string, unknown> {
  return {
    ...base,
    spine_anchor: {
      tenant_id: anchor.tenantId,
      work_id: anchor.workId,
      entity_id: anchor.entityId,
      entity_type: anchor.entityType,
      account_id: anchor.accountId,
      signal_id: anchor.signalId,
      objective_id: anchor.objectiveId,
      kpi_id: anchor.kpiId,
      process_id: anchor.processId,
    },
    ...(orient?.approved_memory?.length || orient?.memory_candidates?.length
      ? {
          orient: {
            approved_memory: orient.approved_memory ?? [],
            memory_candidates: orient.memory_candidates ?? [],
            ...(orient.orient_summary ? { summary: orient.orient_summary } : {}),
          },
        }
      : {}),
  };
}
