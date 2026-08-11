/**
 * Minimal Spine Worker — Connector Registry via D1
 * Focuses on the connector_registry endpoint for Connector Tray
 * Uses D1 (Cloudflare) which works at runtime
 */

import { Hono } from "hono";

interface Bindings {
  DB: D1Database;
}

const app = new Hono<{ Bindings: Bindings }>();

app.get("/health", (c) => c.json({ ok: true, service: "integratewise-spine" }));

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

// Workbench endpoint (stub)
app.get("/api/v1/spine/workbench", async (c) => {
  return c.json({
    version: "workbench-projection.v1",
    tenantId: c.req.header("x-tenant-id") || "test",
    overview: null,
    workbenches: [],
    activities: [],
    signals: [],
    knowledge: [],
    memories: [],
    provenance: {
      spine: "Cloudflare D1",
      readAt: new Date().toISOString(),
      authority: "gateway-authenticated",
    },
  });
});

// Activities endpoint (stub)
app.get("/api/v1/spine/activities", async (c) => {
  return c.json({ data: [] });
});

// Entities endpoint (stub)
app.get("/api/v1/spine/entities", async (c) => {
  return c.json({ data: [] });
});

// Knowledge endpoint (stub)
app.get("/api/v1/spine/knowledge", async (c) => {
  return c.json({ data: [] });
});

// Memories endpoint (stub)
app.get("/api/v1/spine/memories", async (c) => {
  return c.json({ data: [] });
});

// Discovery endpoint (stub)
app.get("/api/v1/spine/discovery", async (c) => {
  return c.json({
    contractVersion: "2026-07-29.1",
    traceId: `spine-discovery-${Date.now()}`,
    generatedAt: new Date().toISOString(),
    state: "pending",
    principal: { userId: "system", displayName: "system", roles: [], permissions: [] },
    workspace: {
      tenantId: "test",
      workspaceId: "test",
      spineNetworkId: "test",
      name: "Test",
      environment: "development",
    },
    navigation: [],
    connectors: { available: 0, connected: 0, degraded: 0, syncRunning: 0 },
    capabilities: [],
    approvals: { pending: 0, urgent: 0 },
    continuity: { freshness: "never", contextAvailable: false },
    activation: { complete: false, blockers: [] },
    health: { gateway: "unavailable", spine: "unavailable", integrations: "unavailable" },
    marketplaceInstallations: [],
  });
});

export default {
  fetch(req: Request, env: Bindings) {
    return app.fetch(req, env);
  },
};
