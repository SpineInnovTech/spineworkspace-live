/**
 * Canonical Neon Workbench boundary. The browser reaches this only through the
 * Gateway, which supplies trusted tenant and actor headers.
 */

import { neon } from "@neondatabase/serverless";
import type { Hono } from "hono";
import { z } from "zod";

export interface NeonWorkbenchBindings {
  DATABASE_URL?: string;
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

function database(env: NeonWorkbenchBindings) {
  if (!env.DATABASE_URL) throw new Error("spine_database_unavailable");
  return neon(env.DATABASE_URL);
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

/** Mounts canonical Neon Workbench routes inside the Spine worker. */
export function mountNeonWorkbenchRoutes(app: Hono<any>) {
  app.get("/api/v1/spine/workbench", async (c) => {
    try {
      const tenantId = requireTenant(c.req.raw);
      const sql = database(c.env as NeonWorkbenchBindings);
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
      const sql = database(c.env as NeonWorkbenchBindings);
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
      const sql = database(c.env as NeonWorkbenchBindings);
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
      const sql = database(c.env as NeonWorkbenchBindings);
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
      const sql = database(c.env as NeonWorkbenchBindings);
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
      const sql = database(c.env as NeonWorkbenchBindings);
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
      const sql = database(c.env as NeonWorkbenchBindings);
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

  // ─── Lifecycle projection routes ─────────────────────────────────────────

  app.get("/api/v1/spine/lifecycle/overview", async (c) => {
    try {
      const tenantId = requireTenant(c.req.raw);
      const sql = database(c.env as NeonWorkbenchBindings);
      const [overview] =
        await sql`SELECT * FROM product.tenant_lifecycle_overview WHERE tenant_id = ${tenantId} LIMIT 1`;
      return c.json({ data: overview || null });
    } catch (error) {
      const response = serviceError(error);
      return c.json(response.body, response.status as any);
    }
  });

  app.get("/api/v1/spine/lifecycle/users", async (c) => {
    try {
      const tenantId = requireTenant(c.req.raw);
      const sql = database(c.env as NeonWorkbenchBindings);
      const limit = boundedLimit(c.req.query("limit"));
      const state = c.req.query("state");
      const rows = state
        ? await sql`SELECT * FROM product.user_lifecycle_summary
                    WHERE tenant_id = ${tenantId} AND lifecycle_state = ${state}
                    ORDER BY last_active_at DESC NULLS LAST LIMIT ${limit}`
        : await sql`SELECT * FROM product.user_lifecycle_summary
                    WHERE tenant_id = ${tenantId}
                    ORDER BY last_active_at DESC NULLS LAST LIMIT ${limit}`;
      return c.json({ data: rows });
    } catch (error) {
      const response = serviceError(error);
      return c.json(response.body, response.status as any);
    }
  });

  app.get("/api/v1/spine/lifecycle/domains", async (c) => {
    try {
      const tenantId = requireTenant(c.req.raw);
      const sql = database(c.env as NeonWorkbenchBindings);
      const rows = await sql`SELECT * FROM product.domain_entity_summary
                             WHERE tenant_id = ${tenantId}
                             ORDER BY domain_name, entity_type`;
      return c.json({ data: rows });
    } catch (error) {
      const response = serviceError(error);
      return c.json(response.body, response.status as any);
    }
  });

  app.get("/api/v1/spine/lifecycle/categories", async (c) => {
    try {
      const tenantId = requireTenant(c.req.raw);
      const sql = database(c.env as NeonWorkbenchBindings);
      const rows = await sql`SELECT * FROM product.app_category_summary
                             WHERE tenant_id = ${tenantId}
                             ORDER BY domain_name, category_name`;
      return c.json({ data: rows });
    } catch (error) {
      const response = serviceError(error);
      return c.json(response.body, response.status as any);
    }
  });

  app.get("/api/v1/spine/lifecycle/access", async (c) => {
    try {
      const tenantId = requireTenant(c.req.raw);
      const actorId = requireActor(c.req.raw);
      const sql = database(c.env as NeonWorkbenchBindings);
      const rows = await sql`SELECT uda.business_domain_id, bd.name AS domain_name, bd.sensitivity,
                                    uda.access_level, uda.field_restrictions, r.name AS source_role_name
                             FROM platform.user_domain_access uda
                             JOIN platform.business_domains bd ON bd.id = uda.business_domain_id
                             JOIN platform.org_roles r ON r.id = uda.source_role_id
                             WHERE uda.tenant_id = ${tenantId}
                               AND uda.user_id = (
                                 SELECT id FROM platform.tenant_users
                                 WHERE tenant_id = ${tenantId} AND external_user_id = ${actorId}
                                 LIMIT 1
                               )
                             ORDER BY bd.sort_order`;
      return c.json({ data: rows });
    } catch (error) {
      const response = serviceError(error);
      return c.json(response.body, response.status as any);
    }
  });
}
