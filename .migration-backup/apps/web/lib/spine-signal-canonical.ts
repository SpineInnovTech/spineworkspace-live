/** Build Pipeline `CanonicalSignalRecord` from a spine signal read row. */

export interface SpineSignalReadRow {
  signal_id?: string;
  id?: string;
  tenant_id?: string;
  workspace_id?: string;
  signal_type?: string;
  domain?: string;
  entity_type?: string;
  entity_id?: string;
  severity?: string;
  priority?: string;
  direction?: string;
  status?: string;
  metadata?: Record<string, unknown>;
  [key: string]: unknown;
}

export interface CanonicalSignalPayload {
  signal_id: string;
  tenant_id: string;
  workspace_id?: string;
  signal_type: string;
  domain: string;
  entity_type?: string;
  entity_id?: string;
  severity: string;
  priority?: string;
  direction?: string;
  status: string;
  metadata?: Record<string, unknown>;
}

function str(value: unknown): string | undefined {
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

export function buildCanonicalSignalFromSpineRow(
  row: SpineSignalReadRow,
  tenantId: string,
  statusOverride: string
): CanonicalSignalPayload | null {
  const signalId = str(row.signal_id) ?? str(row.id);
  const signalType = str(row.signal_type);
  const severity = str(row.severity);
  const domain = str(row.domain) ?? "Executive";
  if (!signalId || !signalType || !severity) return null;

  return {
    signal_id: signalId,
    tenant_id: tenantId,
    workspace_id: str(row.workspace_id),
    signal_type: signalType,
    domain,
    entity_type: str(row.entity_type),
    entity_id: str(row.entity_id),
    severity,
    priority: str(row.priority) ?? "medium",
    direction: str(row.direction),
    status: statusOverride,
    metadata:
      row.metadata && typeof row.metadata === "object"
        ? (row.metadata as Record<string, unknown>)
        : undefined,
  };
}
