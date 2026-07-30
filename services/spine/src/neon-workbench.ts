/**
 * Canonical Neon Workbench boundary. The browser reaches this only through the
 * Gateway, which supplies trusted tenant and actor headers.
 */

import { neon } from "@neondatabase/serverless";
import type { Hono } from "hono";
import { z } from "zod";

/** A Secrets Store binding resolves to an object; a plain Worker secret is a string. */
type SecretValue = string | { get(): Promise<string> };

export interface NeonWorkbenchBindings {
  /**
   * Canonical Neon Spine connection string. `FORTRESS_DATABASE_URL` is the name
   * used everywhere else in the platform (gateway, pipeline, and this service's
   * own wrangler.toml), so it is the one the runbook provisions. `DATABASE_URL`
   * is retained as a fallback for deployments that already set it.
   */
  FORTRESS_DATABASE_URL?: SecretValue;
  DATABASE_URL?: SecretValue;
}

/** Resolve either binding shape to the connection string, or undefined. */
export async function resolveDatabaseUrl(env: NeonWorkbenchBindings): Promise<string | undefined> {
  const raw = env.FORTRESS_DATABASE_URL ?? env.DATABASE_URL;
  if (!raw) return undefined;
  return typeof raw === "string" ? raw : await raw.get();
}

interface DiscoveryPrincipal {
  userId: string;
  displayName: string;
  roles: string[];
  permissions: string[];
}

interface DiscoveryWorkspace {
  tenantId: string;
  workspaceId: string;
  spineNetworkId: string;
  name: string;
  environment: "development" | "customer-zero" | "production";
}

interface DiscoveryNavigationItem {
  id: string;
  label: string;
  route: string;
  projectionId?: string;
  visibility: "visible" | "hidden" | "disabled";
  access: "read" | "operate" | "admin";
}

interface DiscoveryNavigationSection {
  id: string;
  label: string;
  items: DiscoveryNavigationItem[];
}

interface DiscoveryConnectorStatus {
  available: number;
  connected: number;
  degraded: number;
  syncRunning: number;
}

interface DiscoveryApprovalSummary {
  pending: number;
  urgent: number;
}

interface DiscoveryContinuityStatus {
  freshness: string;
  lastHydratedAt?: string;
  contextAvailable: boolean;
}

interface DiscoveryActivationStatus {
  complete: boolean;
  blockers: { code: string; message: string }[];
}

interface DiscoveryHealthStatuses {
  gateway: "healthy" | "degraded" | "unavailable";
  spine: "healthy" | "degraded" | "unavailable";
  integrations: "healthy" | "degraded" | "unavailable";
}

interface DiscoveryMarketplaceInstallation {
  installationId: string;
  packageKey: string;
  packageType: string;
  status: string;
  installedAt?: string;
}

interface WorkspaceDiscoveryResponse {
  contractVersion: string;
  traceId: string;
  generatedAt: string;
  state: "ready" | "partial" | "degraded" | "pending";
  principal: DiscoveryPrincipal;
  workspace: DiscoveryWorkspace;
  navigation: DiscoveryNavigationSection[];
  connectors: DiscoveryConnectorStatus;
  capabilities: Array<Record<string, unknown>>;
  approvals: DiscoveryApprovalSummary;
  continuity: DiscoveryContinuityStatus;
  activation: DiscoveryActivationStatus;
  health: DiscoveryHealthStatuses;
  marketplaceInstallations: DiscoveryMarketplaceInstallation[];
}

const CreateActivitySchema = z.object({
  title: z.string().trim().min(1).max(500),
  description: z.string().trim().max(10_000).optional(),
  priority: z.enum(["low", "medium", "high", "critical"]).default("medium"),
  dueAt: z.string().datetime({ offset: true }).optional(),
  relatedCanonicalId: z.string().trim().min(1).max(200).optional(),
  metadata: z.record(z.unknown()).optional(),
});

const UpdateActivitySchema = z
  .object({
    title: z.string().trim().min(1).max(500).optional(),
    description: z.string().trim().max(10_000).nullable().optional(),
    status: z.enum(["todo", "in_progress", "review", "done", "cancelled"]).optional(),
    priority: z.enum(["low", "medium", "high", "critical"]).optional(),
    dueAt: z.string().datetime({ offset: true }).nullable().optional(),
    assignedTo: z.string().trim().min(1).max(200).nullable().optional(),
    relatedCanonicalId: z.string().trim().min(1).max(200).nullable().optional(),
    metadata: z.record(z.unknown()).optional(),
  })
  .refine((patch) => Object.keys(patch).length > 0, "At least one field is required");

function boundedLimit(value: string | undefined, fallback = 25): number {
  const parsed = Number.parseInt(value || "", 10);
  return Number.isFinite(parsed) ? Math.max(1, Math.min(parsed, 100)) : fallback;
}

function serviceError(error: unknown): { status: number; body: Record<string, string> } {
  if (error instanceof Error && error.message === "spine_database_unavailable") {
    return { status: 503, body: { error: "spine_database_unavailable" } };
  }
  if (error instanceof Error && error.message === "tenant_required") {
    return { status: 400, body: { error: "tenant_required" } };
  }
  if (error instanceof Error && error.message === "actor_required") {
    return { status: 401, body: { error: "actor_required" } };
  }
  if (error instanceof Error && error.message.includes("activity not found")) {
    return { status: 404, body: { error: "activity_not_found" } };
  }
  console.error("[spine] Neon workbench request failed", error);
  return { status: 500, body: { error: "spine_request_failed" } };
}

function requireTenant(request: Request): string {
  const tenantId = request.headers.get("x-tenant-id")?.trim();
  if (!tenantId) throw new Error("tenant_required");
  return tenantId;
}

function requireActor(request: Request): string {
  const actorId = request.headers.get("x-user-id")?.trim();
  if (!actorId) throw new Error("actor_required");
  return actorId;
}

async function database(env: NeonWorkbenchBindings) {
  const url = await resolveDatabaseUrl(env);
  if (!url) throw new Error("spine_database_unavailable");
  return neon(url);
}

function activityResponse(row: Record<string, unknown>) {
  return {
    id: row.id,
    type: row.activity_type,
    title: row.title,
    description: row.description,
    status: row.status,
    priority: row.priority,
    dueAt: row.due_at,
    completedAt: row.completed_at,
    assignedTo: row.assigned_to,
    relatedCanonicalId: row.related_canonical_id,
    source: row.source_provider,
    syncState: row.sync_state,
    metadata: row.metadata,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function normalizeWorkspaceEnvironment(value: unknown): DiscoveryWorkspace["environment"] {
  return value === "customer-zero" || value === "production" ? value : "development";
}

/** Mounts canonical Neon Workbench routes inside the Spine worker. */
export function mountNeonWorkbenchRoutes(app: Hono<any>) {
  app.get("/api/v1/spine/workbench", async (c) => {
    try {
      const tenantId = requireTenant(c.req.raw);
      const sql = await database(c.env as NeonWorkbenchBindings);
      const [overview, definitions, activities, signals, knowledge, memories] = await Promise.all([
        sql`SELECT * FROM product.workbench_overview WHERE tenant_id = ${tenantId} LIMIT 1`,
        sql`SELECT workbench_key, role, department, modules, entity_types, capability_keys, kpi_definitions, field_visibility
            FROM product.workbench_definitions
            WHERE tenant_id = ${tenantId} AND status = 'active'
            ORDER BY workbench_key`,
        sql`SELECT id, activity_type, title, description, status, priority, due_at, completed_at,
                   assigned_to, related_canonical_id, source_provider, sync_state, metadata, created_at, updated_at
            FROM spine.activities
            WHERE tenant_id = ${tenantId}
            ORDER BY CASE status WHEN 'done' THEN 1 ELSE 0 END, due_at NULLS LAST, updated_at DESC
            LIMIT 50`,
        sql`SELECT canonical_id, name, domain, data, provenance, valid_from
            FROM spine.current_entities
            WHERE tenant_id = ${tenantId} AND entity_type = 'Signal' AND status = 'active'
            ORDER BY valid_from DESC LIMIT 12`,
        sql`SELECT id, canonical_id, title, document_type, source_provider, mime_type, metadata, updated_at
            FROM knowledge.documents
            WHERE tenant_id = ${tenantId} AND status = 'active'
            ORDER BY updated_at DESC LIMIT 12`,
        sql`SELECT id, canonical_id, memory_type, scope, lifecycle, content, confidence, relevance,
                   related_canonical_ids, evidence_ids, updated_at
            FROM continuity.memories
            WHERE tenant_id = ${tenantId} AND lifecycle IN ('triaged', 'promoted')
            ORDER BY relevance DESC, updated_at DESC LIMIT 12`,
      ]);

      return c.json({
        version: "workbench-projection.v1",
        tenantId,
        overview: overview[0] || null,
        workbenches: definitions,
        activities: activities.map(activityResponse),
        signals,
        knowledge,
        memories,
        provenance: {
          spine: "Neon PostgreSQL",
          readAt: new Date().toISOString(),
          authority: "gateway-authenticated",
        },
      });
    } catch (error) {
      const response = serviceError(error);
      return c.json(response.body, response.status as any);
    }
  });

  app.get("/api/v1/spine/activities", async (c) => {
    try {
      const tenantId = requireTenant(c.req.raw);
      const sql = await database(c.env as NeonWorkbenchBindings);
      const limit = boundedLimit(c.req.query("limit"));
      const status = c.req.query("status");
      const rows = status
        ? await sql`SELECT id, activity_type, title, description, status, priority, due_at, completed_at,
                           assigned_to, related_canonical_id, source_provider, sync_state, metadata, created_at, updated_at
                    FROM spine.activities
                    WHERE tenant_id = ${tenantId} AND status = ${status}
                    ORDER BY due_at NULLS LAST, updated_at DESC LIMIT ${limit}`
        : await sql`SELECT id, activity_type, title, description, status, priority, due_at, completed_at,
                           assigned_to, related_canonical_id, source_provider, sync_state, metadata, created_at, updated_at
                    FROM spine.activities
                    WHERE tenant_id = ${tenantId}
                    ORDER BY CASE status WHEN 'done' THEN 1 ELSE 0 END, due_at NULLS LAST, updated_at DESC LIMIT ${limit}`;
      return c.json({ data: rows.map(activityResponse) });
    } catch (error) {
      const response = serviceError(error);
      return c.json(response.body, response.status as any);
    }
  });

  app.post("/api/v1/spine/activities", async (c) => {
    try {
      const tenantId = requireTenant(c.req.raw);
      const actorId = requireActor(c.req.raw);
      const parsed = CreateActivitySchema.safeParse(await c.req.json());
      if (!parsed.success)
        return c.json({ error: "invalid_activity", details: parsed.error.flatten() }, 400);

      const input = parsed.data;
      const sql = await database(c.env as NeonWorkbenchBindings);
      const [activity] = await sql`
        INSERT INTO spine.activities (
          tenant_id, activity_type, title, description, priority, due_at,
          assigned_to, related_canonical_id, source_provider, metadata
        ) VALUES (
          ${tenantId}, 'task', ${input.title}, ${input.description || null}, ${input.priority},
          ${input.dueAt || null}::timestamptz, ${actorId}, ${input.relatedCanonicalId || null},
          'integratewise', ${JSON.stringify(input.metadata || {})}::jsonb
        )
        RETURNING id, activity_type, title, description, status, priority, due_at, completed_at,
                  assigned_to, related_canonical_id, source_provider, sync_state, metadata, created_at, updated_at
      `;
      await sql`SELECT spine.record_event(
        ${tenantId}, 'activity', ${activity.id}::text, ${input.relatedCanonicalId || null}, 'created',
        'user', ${actorId}, null, ${JSON.stringify({ title: input.title, priority: input.priority })}::jsonb
      )`;
      return c.json({ data: activityResponse(activity) }, 201);
    } catch (error) {
      const response = serviceError(error);
      return c.json(response.body, response.status as any);
    }
  });

  app.patch("/api/v1/spine/activities/:id", async (c) => {
    try {
      const tenantId = requireTenant(c.req.raw);
      const actorId = requireActor(c.req.raw);
      const parsed = UpdateActivitySchema.safeParse(await c.req.json());
      if (!parsed.success)
        return c.json({ error: "invalid_activity_patch", details: parsed.error.flatten() }, 400);

      const input = parsed.data;
      const patch = {
        ...(input.title !== undefined ? { title: input.title } : {}),
        ...(input.description !== undefined ? { description: input.description } : {}),
        ...(input.status !== undefined ? { status: input.status } : {}),
        ...(input.priority !== undefined ? { priority: input.priority } : {}),
        ...(input.dueAt !== undefined ? { due_at: input.dueAt } : {}),
        ...(input.assignedTo !== undefined ? { assigned_to: input.assignedTo } : {}),
        ...(input.relatedCanonicalId !== undefined
          ? { related_canonical_id: input.relatedCanonicalId }
          : {}),
        ...(input.metadata !== undefined ? { metadata: input.metadata } : {}),
      };
      const sql = await database(c.env as NeonWorkbenchBindings);
      const [activity] = await sql`
        SELECT * FROM spine.update_activity(
          ${tenantId}::text,
          ${c.req.param("id")}::uuid,
          ${JSON.stringify(patch)}::jsonb,
          ${actorId}::text
        )
      `;
      return c.json({ data: activityResponse(activity) });
    } catch (error) {
      const response = serviceError(error);
      return c.json(response.body, response.status as any);
    }
  });

  app.get("/api/v1/spine/entities", async (c) => {
    try {
      const tenantId = requireTenant(c.req.raw);
      const sql = await database(c.env as NeonWorkbenchBindings);
      const limit = boundedLimit(c.req.query("limit"));
      const entityType = c.req.query("type");
      const rows = entityType
        ? await sql`SELECT canonical_id, entity_type, name, status, domain, industry, data, metadata, provenance, valid_from
                    FROM spine.current_entities
                    WHERE tenant_id = ${tenantId} AND entity_type = ${entityType}
                    ORDER BY valid_from DESC LIMIT ${limit}`
        : await sql`SELECT canonical_id, entity_type, name, status, domain, industry, data, metadata, provenance, valid_from
                    FROM spine.current_entities
                    WHERE tenant_id = ${tenantId}
                    ORDER BY valid_from DESC LIMIT ${limit}`;
      return c.json({ data: rows });
    } catch (error) {
      const response = serviceError(error);
      return c.json(response.body, response.status as any);
    }
  });

  app.get("/api/v1/spine/knowledge", async (c) => {
    try {
      const tenantId = requireTenant(c.req.raw);
      const sql = await database(c.env as NeonWorkbenchBindings);
      const rows =
        await sql`SELECT id, canonical_id, title, document_type, source_provider, source_reference,
                                    storage_provider, storage_key, mime_type, metadata, updated_at
                             FROM knowledge.documents
                             WHERE tenant_id = ${tenantId} AND status = 'active'
                             ORDER BY updated_at DESC LIMIT ${boundedLimit(c.req.query("limit"), 20)}`;
      return c.json({ data: rows });
    } catch (error) {
      const response = serviceError(error);
      return c.json(response.body, response.status as any);
    }
  });

  app.get("/api/v1/spine/memories", async (c) => {
    try {
      const tenantId = requireTenant(c.req.raw);
      const sql = await database(c.env as NeonWorkbenchBindings);
      const rows =
        await sql`SELECT id, canonical_id, memory_type, scope, lifecycle, content, confidence,
                                    relevance, related_canonical_ids, evidence_ids, metadata, updated_at
                             FROM continuity.memories
                             WHERE tenant_id = ${tenantId} AND lifecycle IN ('triaged', 'promoted')
                             ORDER BY relevance DESC, updated_at DESC LIMIT ${boundedLimit(c.req.query("limit"), 20)}`;
      return c.json({ data: rows });
    } catch (error) {
      const response = serviceError(error);
      return c.json(response.body, response.status as any);
    }
  });

  app.get("/api/v1/spine/discovery", async (c) => {
    try {
      const tenantId = requireTenant(c.req.raw);
      const actorId = c.req.raw.headers.get("x-user-id")?.trim() || "system";
      const sql = await database(c.env as NeonWorkbenchBindings);

      const [
        overview,
        _activities,
        _entities,
        _knowledge,
        memories,
        connectors,
        marketplaceInstalls,
      ] = await Promise.all([
        sql`SELECT tenant_id, workspace_id, spine_network_id, name, environment, owner_id,
                      completed_steps, total_steps, last_progress_at, created_at, updated_at
               FROM product.workbench_overview
               WHERE tenant_id = ${tenantId}
               LIMIT 1`,
        sql`SELECT id, canonical_id, activity_type, title, description, status, priority, due_at,
                      completed_at, assigned_to, related_canonical_id, source_provider, metadata, created_at, updated_at
               FROM spine.activities
               WHERE tenant_id = ${tenantId}
               ORDER BY CASE status WHEN 'done' THEN 1 ELSE 0 END, due_at NULLS LAST, updated_at DESC
               LIMIT 25`,
        sql`SELECT canonical_id, entity_type, name, status, domain, industry, data, metadata,
                      provenance, valid_from
               FROM spine.current_entities
               WHERE tenant_id = ${tenantId} AND status = 'active'
               ORDER BY valid_from DESC
               LIMIT 25`,
        sql`SELECT id, canonical_id, title, document_type, source_provider, mime_type, metadata, updated_at
               FROM knowledge.documents
               WHERE tenant_id = ${tenantId} AND status = 'active'
               ORDER BY updated_at DESC
               LIMIT 25`,
        sql`SELECT id, canonical_id, memory_type, scope, lifecycle, content, confidence, relevance,
                      related_canonical_ids, evidence_ids, metadata, updated_at
               FROM continuity.memories
               WHERE tenant_id = ${tenantId} AND lifecycle IN ('triaged', 'promoted')
               ORDER BY relevance DESC, updated_at DESC
               LIMIT 25`,
        sql`SELECT connector_id, category, auth_type, status, supported_entities_jsonb, created_at, updated_at
               FROM spine_connector_catalog
               WHERE status = 'active'
               ORDER BY category, connector_id`,
        sql`SELECT
                mi.installation_id,
                mi.state,
                mi.created_at,
                mp.key as package_key,
                mp.package_type
              FROM marketplace_installations mi
              JOIN marketplace_package_versions mpv
                ON mi.package_version_id = mpv.package_version_id
              JOIN marketplace_packages mp
                ON mpv.package_id = mp.package_id
              WHERE mi.tenant_id = ${tenantId}
              ORDER BY mi.created_at DESC
              LIMIT 25`,
      ]);

      let availableConnectors = 0;
      let connectedConnectors = 0;
      let degradedConnectors = 0;

      if (connectors.length > 0) {
        const connectorIds = connectors.map((row) => row.connector_id as string);
        const installationRows = await sql`
          SELECT connector_id, state
          FROM spine_connector_installations
          WHERE tenant_id = ${tenantId} AND connector_id = ${connectorIds}
        `;
        const installed = new Set(
          installationRows
            .filter((row) => row.state && row.state !== "pending")
            .map((row) => row.connector_id as string)
        );
        connectedConnectors = installationRows.filter(
          (row) => row.state === "connected" || row.state === "active"
        ).length;
        degradedConnectors = installationRows.filter(
          (row) => row.state === "degraded" || row.state === "error"
        ).length;
        availableConnectors = connectors.length - installed.size;
      }

      const pendingApprovals = await sql`
        SELECT COUNT(*)::text AS count
        FROM governance_proposals
        WHERE tenant_id = ${tenantId} AND status = 'pending'
      `;

      const body: WorkspaceDiscoveryResponse = {
        contractVersion: "2026-07-29.1",
        traceId: c.req.raw.headers.get("x-trace-id") || `spine-discovery-${Date.now()}`,
        generatedAt: new Date().toISOString(),
        state:
          overview.length === 1 && overview[0].completed_steps === overview[0].total_steps
            ? "ready"
            : overview.length === 1
              ? "partial"
              : "pending",
        principal: {
          userId: actorId,
          displayName: actorId,
          roles: [],
          permissions: [],
        },
        workspace: overview[0]
          ? {
              tenantId: overview[0].tenant_id as string,
              workspaceId: overview[0].workspace_id as string,
              spineNetworkId: overview[0].spine_network_id as string,
              name: overview[0].name as string,
              environment: normalizeWorkspaceEnvironment(overview[0].environment),
            }
          : {
              tenantId,
              workspaceId: tenantId,
              spineNetworkId: tenantId,
              name: "Default Workspace",
              environment: "development",
            },
        navigation: [
          {
            id: "operational",
            label: "Operational",
            items: [
              {
                id: "activities",
                label: "Activities",
                route: "/api/v1/spine/activities",
                projectionId: "spine.activities",
                visibility: "visible",
                access: "read",
              },
              {
                id: "entities",
                label: "Entities",
                route: "/api/v1/spine/entities",
                projectionId: "spine.current_entities",
                visibility: "visible",
                access: "read",
              },
              {
                id: "knowledge",
                label: "Knowledge",
                route: "/api/v1/spine/knowledge",
                projectionId: "knowledge.documents",
                visibility: "visible",
                access: "read",
              },
              {
                id: "memories",
                label: "Continuity",
                route: "/api/v1/spine/memories",
                projectionId: "continuity.memories",
                visibility: "visible",
                access: "read",
              },
            ],
          },
        ],
        connectors: {
          available: availableConnectors,
          connected: connectedConnectors,
          degraded: degradedConnectors,
          syncRunning: 0,
        },
        capabilities: [],
        approvals: {
          pending: Number((pendingApprovals[0] as any)?.count || 0),
          urgent: 0,
        },
        continuity: {
          freshness: memories[0]?.updated_at
            ? new Date(memories[0].updated_at as string).toISOString()
            : new Date().toISOString(),
          lastHydratedAt: memories[0]?.updated_at || undefined,
          contextAvailable: memories.length > 0,
        },
        activation: {
          complete:
            overview.length === 1 && overview[0].completed_steps === overview[0].total_steps,
          blockers: [],
        },
        health: {
          gateway: "healthy",
          spine: "healthy",
          integrations: connectedConnectors > 0 ? "healthy" : "degraded",
        },
        marketplaceInstallations: marketplaceInstalls.map((installation) => ({
          installationId: String(installation.installation_id),
          packageKey: String(installation.package_key),
          packageType: String(installation.package_type),
          status: String(installation.state),
          installedAt: installation.created_at
            ? new Date(String(installation.created_at)).toISOString()
            : undefined,
        })),
      };

      return c.json(body);
    } catch (error) {
      const response = serviceError(error);
      return c.json(response.body, response.status as any);
    }
  });
}
