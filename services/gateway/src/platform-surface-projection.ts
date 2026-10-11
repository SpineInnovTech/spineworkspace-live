/**
 * Tenant-scoped platform surface projection.
 *
 * Reads rows the tenant already has (integration registry + spine entities).
 * It does not synthesize a connector catalog, model catalog, or agent catalog.
 * A missing table is unavailable. Zero rows is empty. Another tenant's rows
 * are dropped even if a caller hands them in.
 */

export const PLATFORM_SURFACE_PROJECTION_VERSION = "platform-surface.v1" as const;

export const PLATFORM_SURFACE_SECTIONS = [
  "integration-manager",
  "connector-marketplace",
  "capability-manager",
  "mcp-pool",
  "ai-models",
  "agents",
  "knowledge",
  "memory-continuity",
  "runtime",
  "automation",
  "pipelines",
  "governance",
  "observability",
] as const;

export type PlatformSurfaceSection = (typeof PLATFORM_SURFACE_SECTIONS)[number];

const ENTITY_TYPES: Record<PlatformSurfaceSection, readonly string[]> = {
  "integration-manager": [],
  "connector-marketplace": [],
  "capability-manager": [],
  "mcp-pool": ["mcp_server"],
  "ai-models": ["ai_model", "agent"],
  agents: ["agent"],
  knowledge: ["knowledge"],
  "memory-continuity": ["continuity"],
  runtime: ["runtime"],
  automation: ["automation"],
  pipelines: ["pipeline"],
  governance: ["governance_decision"],
  observability: ["observability_signal"],
};

const INTEGRATION_SECTIONS = new Set<PlatformSurfaceSection>([
  "integration-manager",
  "connector-marketplace",
  "capability-manager",
]);

export interface SurfaceEntityRow {
  tenantId: string;
  id: string;
  entityType: string;
  name: string;
  status: string;
  summary?: string | null;
}

export interface SurfaceIntegrationRow {
  tenantId: string;
  id: string;
  provider: string;
  status: string;
  displayName?: string | null;
}

export interface PlatformSurfaceRow {
  id: string;
  title: string;
  description: string;
  status: string;
  kind: string;
}

export interface PlatformSurfaceProjection {
  version: typeof PLATFORM_SURFACE_PROJECTION_VERSION;
  section: PlatformSurfaceSection;
  tenantId: string;
  status: "ready" | "empty";
  rows: PlatformSurfaceRow[];
}

export function isPlatformSurfaceSection(value: string): value is PlatformSurfaceSection {
  return (PLATFORM_SURFACE_SECTIONS as readonly string[]).includes(value);
}

function connectionStatus(raw: string): string {
  const status = raw.trim().toLowerCase();
  if (status === "active" || status === "connected" || status === "healthy") return "connected";
  if (status === "degraded") return "degraded";
  if (status === "pending" || status === "pending_auth") return "pending_auth";
  return status || "disconnected";
}

export function projectPlatformSurface(input: {
  tenantId: string;
  section: string;
  entities: readonly SurfaceEntityRow[];
  integrations: readonly SurfaceIntegrationRow[];
}): PlatformSurfaceProjection | null {
  if (!isPlatformSurfaceSection(input.section)) return null;
  const section = input.section;
  const types = new Set(ENTITY_TYPES[section]);
  const rows: PlatformSurfaceRow[] = [];

  if (INTEGRATION_SECTIONS.has(section)) {
    for (const integration of input.integrations) {
      if (integration.tenantId !== input.tenantId) continue;
      if (!integration.provider.trim() || !integration.id.trim()) continue;
      const status = connectionStatus(integration.status);
      const title = integration.displayName?.trim() || integration.provider;
      rows.push({
        id: integration.id,
        title,
        description: `${integration.provider} is ${status} for this tenant. Connection secrets are not returned.`,
        status,
        kind: "integration",
      });
    }
  }

  for (const entity of input.entities) {
    if (entity.tenantId !== input.tenantId) continue;
    if (!types.has(entity.entityType)) continue;
    if (!entity.id.trim() || !entity.name.trim()) continue;
    const summary = entity.summary?.trim();
    rows.push({
      id: entity.id,
      title: entity.name,
      description: summary || `${entity.entityType.split("_").join(" ")} · ${entity.status || "recorded"}`,
      status: entity.status || "recorded",
      kind: entity.entityType,
    });
  }

  return {
    version: PLATFORM_SURFACE_PROJECTION_VERSION,
    section,
    tenantId: input.tenantId,
    status: rows.length > 0 ? "ready" : "empty",
    rows,
  };
}

export interface PlatformSurfaceStatement {
  bind(...args: unknown[]): {
    all<T = Record<string, unknown>>(): Promise<{ results?: T[] }>;
  };
}

export interface PlatformSurfaceDb {
  prepare(sql: string): PlatformSurfaceStatement;
}

async function readAll(
  db: PlatformSurfaceDb,
  sql: string,
  tenantId: string
): Promise<Record<string, unknown>[] | null> {
  try {
    const result = await db.prepare(sql).bind(tenantId).all<Record<string, unknown>>();
    return result.results ?? [];
  } catch {
    return null;
  }
}

function text(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function summaryFromPayload(payload: unknown): string | null {
  if (typeof payload !== "string" || !payload.trim()) return null;
  try {
    const parsed = JSON.parse(payload) as { summary?: unknown; description?: unknown };
    if (typeof parsed.summary === "string") return parsed.summary;
    if (typeof parsed.description === "string") return parsed.description;
    return null;
  } catch {
    return null;
  }
}

function displayNameFromMetadata(metadata: unknown): string | null {
  if (typeof metadata !== "string" || !metadata.trim()) return null;
  try {
    const parsed = JSON.parse(metadata) as { displayName?: unknown };
    return typeof parsed.displayName === "string" ? parsed.displayName : null;
  } catch {
    return null;
  }
}

export async function loadPlatformSurfaceProjection(
  db: PlatformSurfaceDb | undefined,
  tenantId: string,
  section: string
): Promise<
  | { ok: true; projection: PlatformSurfaceProjection }
  | { ok: false; status: number; error: string }
> {
  if (!tenantId) return { ok: false, status: 401, error: "tenant_required" };
  if (!isPlatformSurfaceSection(section)) {
    return { ok: false, status: 400, error: "unknown_platform_section" };
  }
  if (!db) return { ok: false, status: 503, error: "platform_surface_unavailable" };

  const integrationsRaw = INTEGRATION_SECTIONS.has(section)
    ? await readAll(
        db,
        `SELECT id, tenant_id, provider_config_key, status, metadata
           FROM tenant_integrations
          WHERE tenant_id = ?`,
        tenantId
      )
    : [];

  let entitiesRaw = await readAll(
    db,
    `SELECT id, tenant_id, entity_type, name, status, data AS payload
       FROM spine_entities
      WHERE tenant_id = ?`,
    tenantId
  );
  if (entitiesRaw === null) {
    entitiesRaw = await readAll(
      db,
      `SELECT id, tenant_id, entity_type, name, status, metadata AS payload
         FROM spine_entities
        WHERE tenant_id = ?`,
      tenantId
    );
  }

  const needsEntities = ENTITY_TYPES[section].length > 0;
  const needsIntegrations = INTEGRATION_SECTIONS.has(section);
  if ((needsEntities && entitiesRaw === null) || (needsIntegrations && integrationsRaw === null)) {
    return { ok: false, status: 503, error: "platform_surface_unavailable" };
  }

  const projection = projectPlatformSurface({
    tenantId,
    section,
    integrations: (integrationsRaw ?? []).map((row) => ({
      tenantId: text(row.tenant_id) || tenantId,
      id: text(row.id),
      provider: text(row.provider_config_key),
      status: text(row.status),
      displayName: displayNameFromMetadata(row.metadata),
    })),
    entities: (entitiesRaw ?? []).map((row) => ({
      tenantId: text(row.tenant_id) || tenantId,
      id: text(row.id),
      entityType: text(row.entity_type),
      name: text(row.name),
      status: text(row.status),
      summary: summaryFromPayload(row.payload),
    })),
  });

  if (!projection) return { ok: false, status: 400, error: "unknown_platform_section" };
  return { ok: true, projection };
}

export async function routePlatformSurfaceRequest(
  request: Request,
  db: PlatformSurfaceDb | undefined,
  tenantId: string
): Promise<Response | null> {
  const url = new URL(request.url);
  if (url.pathname !== "/api/v1/workbench/platform-surface") return null;
  if (request.method !== "GET") {
    return Response.json({ error: "method_not_allowed" }, { status: 405 });
  }
  const section = url.searchParams.get("section") ?? "";
  const loaded = await loadPlatformSurfaceProjection(db, tenantId, section);
  if (!loaded.ok) return Response.json({ error: loaded.error }, { status: loaded.status });
  return Response.json(loaded.projection);
}
