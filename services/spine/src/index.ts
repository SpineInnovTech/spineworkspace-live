/**
 * Spine Service — Hybrid Cloudflare Worker & Neon Serverless Postgres
 *
 * Handles canonical spine persistence, workbench discovery, activities,
 * entity queries, knowledge, memories, and connector registry.
 */

import { workDomainAuthorityRoutes } from "./work-domain-authority";
import { Hono } from "hono";
import { mountNeonWorkbenchRoutes } from "./neon-workbench";

interface Bindings {
  DB?: D1Database;
  SERVICE_SECRET?: string;
  DATABASE_URL?: string;
  HYPERDRIVE?: { connectionString: string };
}

const app = new Hono<{ Bindings: Bindings }>();
app.route("/", workDomainAuthorityRoutes);

app.get("/health", (c) => c.json({ ok: true, service: "spineworkspace-spine" }));

// Connector Registry — serves catalog from D1 spine_connector_catalog
app.get("/api/v1/spine/connector_registry", async (c) => {
  try {
    const tenantId = c.req.header("x-tenant-id") || "test";

    if (!c.env.DB) {
      return c.json(
        {
          success: false,
          error: "spine_database_unavailable",
          message: "D1 database binding not configured",
        },
        503
      );
    }

    const results = await c.env.DB.prepare(
      `
      SELECT 
        connector_id,
        key,
        name,
        category,
        provider,
        auth_type,
        status,
        logo_url,
        description,
        documentation_url,
        supported_entities_jsonb,
        event_types_jsonb,
        capabilities_jsonb,
        sync_config_jsonb,
        fields_jsonb,
        created_at,
        updated_at
      FROM spine_connector_catalog
      WHERE status = 'available'
      ORDER BY category, connector_id
    `
    ).all();

    const rows = results.results || [];

    return c.json({
      success: true,
      data: rows,
      tenant_id: tenantId,
      count: rows.length,
    });
  } catch (error) {
    console.error("[spine] connector_registry failed", error);
    return c.json(
      {
        success: false,
        error: "spine_request_failed",
        message: String(error),
      },
      500
    );
  }
});

// Register canonical Neon Postgres routes for discovery, activities, entities, knowledge, memories, workbench
mountNeonWorkbenchRoutes(app as any);

export default {
  fetch(req: Request, env: Bindings) {
    return app.fetch(req, env);
  },
};
