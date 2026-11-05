import "server-only";

import { createRuntimeId } from "@spineworkspace/projection-contracts";

import { query } from "./db";
import type { AuditEvent, AuditOutcome, BoardActor } from "./types";

/**
 * Append-only audit trail for Board actions.
 *
 * There is deliberately no update or delete path. Historical evidence survives
 * revocation, rollback and tenant offboarding — that is the point of an audit
 * trail, and it is why the Board never rewrites a row to reflect a later state.
 */

interface AuditRow {
  id: string;
  tenant_id: string;
  workspace_id: string;
  actor_id: string;
  actor_role: string;
  action: string;
  target_type: string;
  target_id: string;
  outcome: string;
  detail: Record<string, unknown> | null;
  trace_id: string;
  occurred_at: Date | string;
}

function toIso(value: Date | string): string {
  return value instanceof Date ? value.toISOString() : new Date(value).toISOString();
}

function toEvent(row: AuditRow): AuditEvent {
  return {
    id: row.id,
    tenantId: row.tenant_id,
    workspaceId: row.workspace_id,
    actorId: row.actor_id,
    actorRole: row.actor_role,
    action: row.action,
    targetType: row.target_type,
    targetId: row.target_id,
    outcome: row.outcome as AuditOutcome,
    detail: row.detail ?? {},
    traceId: row.trace_id,
    occurredAt: toIso(row.occurred_at),
  };
}

export interface AppendAuditInput {
  action: string;
  targetType: string;
  targetId: string;
  outcome: AuditOutcome;
  detail?: Record<string, unknown>;
}

/**
 * Record one Board action. Audit writes are part of the action's transaction
 * boundary: a caller that cannot record the event must not report success, so
 * this throws rather than swallowing.
 */
export async function appendAudit(
  actor: BoardActor,
  input: AppendAuditInput
): Promise<AuditEvent> {
  const id = createRuntimeId("audit");
  const rows = await query<AuditRow>(
    `INSERT INTO platform_board.audit_events
       (id, tenant_id, workspace_id, actor_id, actor_role, action,
        target_type, target_id, outcome, detail, trace_id)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10::jsonb, $11)
     RETURNING *`,
    [
      id,
      actor.tenantId,
      actor.workspaceId,
      actor.userId,
      actor.role,
      input.action,
      input.targetType,
      input.targetId,
      input.outcome,
      JSON.stringify(input.detail ?? {}),
      actor.traceId,
    ]
  );
  return toEvent(rows[0]);
}

export async function listAudit(actor: BoardActor, limit = 100): Promise<AuditEvent[]> {
  const bounded = Math.min(Math.max(limit, 1), 500);
  const rows = await query<AuditRow>(
    `SELECT * FROM platform_board.audit_events
      WHERE tenant_id = $1
      ORDER BY occurred_at DESC
      LIMIT $2`,
    [actor.tenantId, bounded]
  );
  return rows.map(toEvent);
}

export async function listAuditForTarget(
  actor: BoardActor,
  targetType: string,
  targetId: string
): Promise<AuditEvent[]> {
  const rows = await query<AuditRow>(
    `SELECT * FROM platform_board.audit_events
      WHERE tenant_id = $1 AND target_type = $2 AND target_id = $3
      ORDER BY occurred_at DESC
      LIMIT 200`,
    [actor.tenantId, targetType, targetId]
  );
  return rows.map(toEvent);
}
