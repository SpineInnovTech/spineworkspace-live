/**
 * Projection Compose Engine
 *
 * Implements projectionEngine.compose(input) from the V1 spec.
 * Input shape: { sources, layout_version, tenant, entity_type, entity_id? }
 * Output shape: { sources, tiles, composedActions, cacheKey, fingerprint }
 *
 * Cache key: proj:{fingerprint}:{entity_type}:{layout_version}
 */

export interface ComposeSource {
  type: string;
  id: string;
  label: string;
  connected: boolean;
  sync_status?: "ok" | "syncing" | "error" | "unknown";
  entity_count?: number;
}

export interface ComposeTile {
  id: string;
  type: "summary" | "list" | "chart" | "action" | "signal";
  title: string;
  priority: number;
  entityType?: string;
  actions?: string[];
  data?: unknown;
}

export interface ComposeAction {
  id: string;
  capability: string;
  label: string;
  requiresApproval?: boolean;
}

export interface ComposeInput {
  sources: ComposeSource[];
  tenant: string;
  entity_type: string;
  entity_id?: string;
  layout_version: string;
  role: string;
  department: string;
}

export interface ComposeOutput {
  sources: ComposeSource[];
  tiles: ComposeTile[];
  composedActions: ComposeAction[];
  cacheKey: string;
  fingerprint: string;
}

async function sha256(input: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(input);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function buildFingerprint(input: ComposeInput): string {
  const payload = JSON.stringify({
    sources: input.sources
      .filter((s) => s.connected)
      .map((s) => s.type)
      .sort(),
    tenant: input.tenant,
    entity_type: input.entity_type,
    entity_id: input.entity_id,
    layout_version: input.layout_version,
    role: input.role,
    department: input.department,
  });
  return payload;
}

export function buildCacheKey(
  fingerprint: string,
  entityType: string,
  layoutVersion: string
): string {
  return `proj:${fingerprint}:${entityType}:${layoutVersion}`;
}

export async function compose(input: ComposeInput): Promise<ComposeOutput> {
  const fingerprint = await sha256(buildFingerprint(input));
  const cacheKey = buildCacheKey(fingerprint, input.entity_type, input.layout_version);

  const activeSources = input.sources.filter((s) => s.connected);

  // 1. Summary tile
  const summaryTile: ComposeTile = {
    id: `summary_${input.entity_type}`,
    type: "summary",
    title: `${input.entity_type.replace(/_/g, " ")} summary`,
    priority: 1,
    entityType: input.entity_type,
    data: {
      sources_connected: activeSources.length,
      sources_total: input.sources.length,
      tenant: input.tenant,
    },
  };

  // 2. Source list tile
  const sourceTile: ComposeTile = {
    id: `sources_${input.entity_type}`,
    type: "list",
    title: "Connected sources",
    priority: 2,
    entityType: input.entity_type,
    data: activeSources,
  };

  // 3. Signal tile when any source is syncing or errored
  const degraded = input.sources.some(
    (s) => s.sync_status === "syncing" || s.sync_status === "error"
  );
  const signalTile: ComposeTile | null = degraded
    ? {
        id: `signal_${input.entity_type}`,
        type: "signal",
        title: "Data health",
        priority: 0,
        entityType: input.entity_type,
        data: {
          degraded_sources: input.sources.filter(
            (s) => s.sync_status === "syncing" || s.sync_status === "error"
          ),
        },
      }
    : null;

  // 4. Composed actions (stable capabilities tied to entity type)
  const composedActions: ComposeAction[] = [
    { id: `view_${input.entity_type}`, capability: "spine.entity.read", label: "View details" },
    {
      id: `edit_${input.entity_type}`,
      capability: "spine.entity.write",
      label: "Edit",
      requiresApproval: true,
    },
    { id: `ask_twin_${input.entity_type}`, capability: "cap_twin_query", label: "Ask your Twin" },
    {
      id: `assign_twin_${input.entity_type}`,
      capability: "cap_twin_delegate",
      label: "Assign your Twin",
    },
    {
      id: `check_twin_${input.entity_type}`,
      capability: "cap_twin_review",
      label: "Check with Twin",
    },
  ];

  const actionTile: ComposeTile = {
    id: `actions_${input.entity_type}`,
    type: "action",
    title: "Actions",
    priority: 3,
    entityType: input.entity_type,
    actions: composedActions.map((a) => a.id),
    data: composedActions,
  };

  const tiles: ComposeTile[] = [summaryTile, sourceTile, actionTile];
  if (signalTile) tiles.unshift(signalTile);

  return {
    sources: input.sources,
    tiles,
    composedActions,
    cacheKey,
    fingerprint,
  };
}

export const projectionEngine = {
  compose,
  buildCacheKey,
};
