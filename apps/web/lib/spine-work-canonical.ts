/**
 * Build a Pipeline `CanonicalWorkRecord` from a spine.work read row (Neon or mock gateway).
 */

export interface SpineWorkReadRow {
  work_id?: string;
  id?: string;
  tenant_id?: string;
  workspace_id?: string;
  work_type?: string;
  title?: string;
  objective?: string;
  status?: string;
  priority?: string;
  owner_id?: string;
  initiator?: string;
  current_holder?: string;
  previous_holder?: string;
  next_action?: string;
  due_at?: string;
  department?: string;
  context_contract?: Record<string, unknown>;
  metadata?: Record<string, unknown>;
  [key: string]: unknown;
}

export interface CanonicalWorkPayload {
  work_id: string;
  tenant_id: string;
  workspace_id?: string;
  work_type: string;
  title: string;
  objective: string;
  status: string;
  priority?: string;
  owner_id: string;
  initiator: string;
  current_holder: string;
  previous_holder?: string;
  next_action?: string;
  due_at?: string;
  context_contract?: Record<string, unknown>;
  metadata?: Record<string, unknown>;
}

function str(value: unknown): string | undefined {
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

export function buildCanonicalWorkFromSpineRow(
  row: SpineWorkReadRow,
  tenantId: string,
  statusOverride: string
): CanonicalWorkPayload | null {
  const workId = str(row.work_id) ?? str(row.id);
  const title = str(row.title);
  if (!workId || !title) return null;

  const ownerId = str(row.owner_id) ?? "unknown-owner";
  const objective = str(row.objective) ?? title;

  const contextContract =
    row.context_contract && typeof row.context_contract === "object"
      ? { ...row.context_contract }
      : row.department
        ? { department: row.department }
        : undefined;

  return {
    work_id: workId,
    tenant_id: tenantId,
    workspace_id: str(row.workspace_id),
    work_type: str(row.work_type) ?? "task",
    title,
    objective,
    status: statusOverride,
    priority: str(row.priority) ?? "medium",
    owner_id: ownerId,
    initiator: str(row.initiator) ?? "workbench",
    current_holder: str(row.current_holder) ?? ownerId,
    previous_holder: str(row.previous_holder),
    next_action: str(row.next_action),
    due_at: str(row.due_at),
    context_contract: contextContract,
    metadata:
      row.metadata && typeof row.metadata === "object"
        ? (row.metadata as Record<string, unknown>)
        : undefined,
  };
}
