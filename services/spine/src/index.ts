
/**
 * Spine — Worker Entry Point.
 *
 * Canonical entity CRUD service. Every MCP and service reads/writes
 * through the Spine. This is the platform's single source of truth.
 */

import { Hono } from "hono";
import { EntityStore } from "./entity-store";
import { mountNeonWorkbenchRoutes } from "./neon-workbench";
import { ensureSchema } from "./schema.sql.ts";
import type {
  Connection,
  Connector,
  SyncJob,
  Webhook,
  Schema,
  Capability,
  TimelineEvent,
  TimelineEventCategory,
} from "@integratewise/spine-entities";

const PREFIX_TO_CATEGORY: Record<string, TimelineEventCategory> = {
  connections: "connection",
  connectors: "connector",
  "sync-jobs": "sync",
  webhooks: "webhook",
  schemas: "schema",
  capabilities: "capability",
};

function mapPrefixToCategory(prefix: string): TimelineEventCategory {
  return PREFIX_TO_CATEGORY[prefix] ?? "system";
}

export interface Bindings {
  DB: D1Database;
  /** Canonical PostgreSQL Spine. Stored as a Worker secret, never browser-visible. */
  DATABASE_URL?: string;
  ENVIRONMENT?: string;
}

export function buildApp(env: Bindings) {
  const app = new Hono<{ Bindings: Bindings }>();

  app.get("/health", (c) => c.json({ ok: true, service: "integratewise-spine" }));

  // Use env from closure (passed to buildApp) since c.env may not be available in middleware
  app.use("*", async (_c, next) => {
    await ensureSchema(env.DB);
    await next();
  });

  // Existing D1 registry endpoints remain below for connection/capability
  // metadata. The Workbench's operational truth now uses the canonical Neon
  // schema introduced in migration 081.
  mountNeonWorkbenchRoutes(app);

  const connections = new EntityStore<Connection>({ entityType: "connections", db: env.DB });
  const connectors = new EntityStore<Connector>({ entityType: "connectors", db: env.DB });
  const syncJobs = new EntityStore<SyncJob>({ entityType: "sync-jobs", db: env.DB });
  const webhooks = new EntityStore<Webhook>({ entityType: "webhooks", db: env.DB });
  const schemas = new EntityStore<Schema>({ entityType: "schemas", db: env.DB });
  const capabilities = new EntityStore<Capability>({ entityType: "capabilities", db: env.DB });
  const timeline = new EntityStore<TimelineEvent>({ entityType: "timeline-events", db: env.DB });

  // ── Helpers ────────────────────────────────────────────────────────────────

  const neon = async () => {
    if (!env.DATABASE_URL) throw new Error("spine_database_unavailable");
    const { neon } = await import("@neondatabase/serverless");
    return neon(env.DATABASE_URL);
  };

  const list = (store: EntityStore<any>) => (c: any) => {
    const tenantId = c.req.query("tenantId");
    const status = c.req.query("status");
    const provider = c.req.query("provider");
    const limit = c.req.query("limit") ? parseInt(c.req.query("limit")!) : undefined;
    const offset = c.req.query("offset") ? parseInt(c.req.query("offset")!) : undefined;

    const filter: Record<string, unknown> = {};
    if (tenantId) filter.tenantId = tenantId;
    if (status) filter.status = status;
    if (provider) filter.provider = provider;

    const result = store.list(filter, { limit, offset });
    return c.json({
      success: true,
      data: result.items,
      meta: { total: result.total, limit: result.limit, offset: result.offset },
    });
  };

  const get = (store: EntityStore<any>) => (c: any) => {
    const entity = store.get(c.req.param("id"));
    if (!entity) return c.json({ success: false, error: "not found" }, 404);
    return c.json({ success: true, data: entity });
  };

  const post = (store: EntityStore<any>, name: string) => async (c: any) => {
    const body = await c.req.json();
    const entity = store.upsert(body);
    if (name !== "timeline-events") {
      const category = mapPrefixToCategory(name);
      timeline.upsert({
        id: `evt_${Date.now()}`,
        category,
        action: `${name}.created`,
        entityType: name,
        entityId: entity.id,
        payload: entity as unknown as Record<string, unknown>,
        tenantId: entity.tenantId || "",
        userId: null,
        timestamp: new Date().toISOString(),
      });
    }
    return c.json({ success: true, data: entity }, 201);
  };

  const patch = (store: EntityStore<any>) => async (c: any) => {
    const body = await c.req.json();
    try {
      const entity = store.update(c.req.param("id"), body);
      return c.json({ success: true, data: entity });
    } catch (e: any) {
      return c.json({ success: false, error: e.message }, 404);
    }
  };

  const del = (store: EntityStore<any>) => (c: any) => {
    const removed = store.delete(c.req.param("id"));
    if (!removed) return c.json({ success: false, error: "not found" }, 404);
    return c.json({ success: true });
  };

  // ── Existing D1 routes ────────────────────────────────────────────────────

  const routes = [
    { prefix: "connections", store: connections as any },
    { prefix: "connectors", store: connectors as any },
    { prefix: "sync-jobs", store: syncJobs as any },
    { prefix: "webhooks", store: webhooks as any },
    { prefix: "schemas", store: schemas as any },
    { prefix: "capabilities", store: capabilities as any },
    { prefix: "timeline-events", store: timeline as any },
  ];

  for (const route of routes) {
    app.get(`/api/v1/${route.prefix}`, list(route.store));
    app.get(`/api/v1/${route.prefix}/:id`, get(route.store));
    app.post(`/api/v1/${route.prefix}`, post(route.store, route.prefix));
    app.patch(`/api/v1/${route.prefix}/:id`, patch(route.store));
    if (route.prefix !== "timeline-events" && route.prefix !== "sync-jobs") {
      app.delete(`/api/v1/${route.prefix}/:id`, del(route.store));
    }
  }

  app.get("/api/v1/stats", (c) => {
    const tenantId = c.req.query("tenantId");
    const filter = tenantId ? { tenantId } : {};
    return c.json({
      success: true,
      data: {
        connections: connections.count(filter),
        connectors: connectors.count(filter),
        syncJobs: syncJobs.count(filter),
        webhooks: webhooks.count(filter),
        schemas: schemas.count(filter),
        capabilities: capabilities.count(filter),
        timelineEvents: timeline.count(filter),
      },
    });
  });

  // ── MARKETPLACE ROUTES (Neon-backed) ──────────────────────────────────────

  /**
   * GET /api/v1/spine/connector_registry
   * Returns the master connector catalog from spine_connector_catalog
   */
  app.get("/api/v1/spine/connector_registry", async (c) => {
    try {
      const sql = await neon();
      const rows = await sql`
        SELECT
          connector_id as id,
          connector_id as name,
          connector_id as display_name,
          category,
          'integratewise' as provider,
          auth_type,
          'https://integratewise.ai/logos/' || connector_id || '.svg' as logo_url,
          'Connect ' || connector_id || ' to the Spine' as description,
          supported_entities_jsonb as capabilities,
          status,
          '{}'::jsonb as config_schema,
          created_at,
          updated_at
        FROM spine_connector_catalog
        WHERE status = 'active'
        ORDER BY category, connector_id
      `;
      return c.json({ success: true, data: rows });
    } catch (error) {
      console.error("[spine] connector_registry failed", error);
      return c.json({ success: false, error: "spine_request_failed" }, 500);
    }
  });

  /**
   * GET /api/v1/spine/marketplace_apps
   * Returns marketplace apps - platform apps + connector-based apps
   */
  app.get("/api/v1/spine/marketplace_apps", async (c) => {
    try {
      const sql = await neon();
      const rows = await sql`
        SELECT
          cc.connector_id as id,
          cc.connector_id as name,
          cc.connector_id as description,
          cc.category,
          'https://integratewise.ai/logos/' || cc.connector_id || '.svg' as logo_url,
          cc.connector_id as connector_id,
          cc.status,
          '[]'::jsonb as required_scopes,
          '{}'::jsonb as config_schema,
          cc.created_at,
          cc.updated_at
        FROM spine_connector_catalog cc
        WHERE cc.status = 'active'
        ORDER BY cc.category, cc.connector_id
      `;
      // Add the platform Spine Network app
      const platformApp = {
        id: "iw-spine-network",
        name: "IntegrateWise Spine Network",
        description: "Activate the governed continuity network and begin workspace onboarding from one install.",
        category: "continuity",
        logo_url: "https://integratewise.ai/logos/spine-network.svg",
        connector_id: null,
        status: "available",
        required_scopes: [],
        config_schema: {
          publisher: "IntegrateWise",
          categories: ["continuity", "activation"],
          governance: { requiresApproval: false, auditActions: true }
        },
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      return c.json({ success: true, data: [platformApp, ...rows] });
    } catch (error) {
      console.error("[spine] marketplace_apps failed", error);
      return c.json({ success: false, error: "spine_request_failed" }, 500);
    }
  });

  /**
   * GET /api/v1/spine/connections
   * Returns connections for a tenant
   */
  app.get("/api/v1/spine/connections", async (c) => {
    try {
      const tenantId = c.req.query("tenant_id");
      if (!tenantId) return c.json({ success: false, error: "tenant_id required" }, 400);

      const sql = await neon();
      const rows = await sql`
        SELECT
          ci.installation_id as id,
          ci.tenant_id,
          cc.connector_id,
          cc.connector_id as display_name,
          ci.config_jsonb as config,
          ci.state as status,
          'healthy' as health_status,
          ci.last_sync_at,
          ci.error_message,
          ci.metadata_jsonb as metadata,
          ci.created_at,
          ci.updated_at
        FROM spine_connector_installations ci
        JOIN spine_connector_catalog cc ON ci.connector_id = cc.connector_id
        WHERE ci.tenant_id = ${tenantId}
        ORDER BY ci.created_at DESC
      `;
      return c.json({ success: true, data: rows });
    } catch (error) {
      console.error("[spine] connections failed", error);
      return c.json({ success: false, error: "spine_request_failed" }, 500);
    }
  });

  /**
   * POST /api/v1/spine/connections
   * Create a new connection (starts OAuth flow or API key setup)
   */
  app.post("/api/v1/spine/connections", async (c) => {
    try {
      const body = await c.req.json();
      const { tenant_id, connector_id, display_name, config, metadata } = body;
      if (!tenant_id || !connector_id) {
        return c.json({ success: false, error: "tenant_id and connector_id required" }, 400);
      }

      const sql = await neon();
      const installationId = `inst_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
      await sql`
        INSERT INTO spine_connector_installations (
          installation_id, connector_id, tenant_id, workspace_id,
          state, config_jsonb, metadata_jsonb, installed_by
        ) VALUES (
          ${installationId}, ${connector_id}, ${tenant_id}, ${tenant_id},
          'pending', ${JSON.stringify(config || {})}, ${JSON.stringify(metadata || {})}, ${body.installed_by || null}
        )
      `;
      return c.json({ success: true, data: { id: installationId, tenant_id, connector_id, display_name, config, status: "pending" } }, 201);
    } catch (error) {
      console.error("[spine] create connection failed", error);
      return c.json({ success: false, error: "spine_request_failed" }, 500);
    }
  });

  /**
   * GET /api/v1/spine/app_installs
   * Returns app installations for a tenant (alias for connector_installations)
   */
  app.get("/api/v1/spine/app_installs", async (c) => {
    try {
      const tenantId = c.req.query("tenant_id");
      if (!tenantId) return c.json({ success: false, error: "tenant_id required" }, 400);

      const sql = await neon();
      const rows = await sql`
        SELECT
          ci.installation_id as id,
          ci.tenant_id,
          cc.connector_id as marketplace_app_id,
          ci.installation_id as connection_id,
          ci.state as status,
          ci.config_jsonb as config,
          ci.installed_by,
          ci.created_at,
          ci.updated_at
        FROM spine_connector_installations ci
        JOIN spine_connector_catalog cc ON ci.connector_id = cc.connector_id
        WHERE ci.tenant_id = ${tenantId}
        ORDER BY ci.created_at DESC
      `;
      return c.json({ success: true, data: rows });
    } catch (error) {
      console.error("[spine] app_installs failed", error);
      return c.json({ success: false, error: "spine_request_failed" }, 500);
    }
  });

  /**
   * POST /api/v1/spine/app_installs
   * Complete onboarding - creates installation + connection
   */
  app.post("/api/v1/spine/app_installs", async (c) => {
    try {
      const body = await c.req.json();
      const { tenant_id, marketplace_app_id, connector_id, connection_config, connection_display_name, app_config } = body;
      if (!tenant_id || !marketplace_app_id || !connector_id) {
        return c.json({ success: false, error: "tenant_id, marketplace_app_id, connector_id required" }, 400);
      }

      const sql = await neon();
      const installationId = `inst_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
      await sql`
        INSERT INTO spine_connector_installations (
          installation_id, connector_id, tenant_id, workspace_id,
          state, config_jsonb, metadata_jsonb, installed_by
        ) VALUES (
          ${installationId}, ${connector_id}, ${tenant_id}, ${tenant_id},
          'active', ${JSON.stringify(connection_config || {})},
          ${JSON.stringify({ app_config, display_name: connection_display_name })},
          ${body.installed_by || null}
        )
      `;

      // Also create connection record
      const connectionId = `conn_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
      await sql`
        INSERT INTO spine_connections (
          id, tenant_id, connector_id, display_name,
          config, status, health_status, metadata, connected_by
        ) VALUES (
          ${connectionId}, ${tenant_id}, ${connector_id}, ${connection_display_name},
          ${JSON.stringify(connection_config || {})}, 'connected', 'healthy',
          ${JSON.stringify({ app_config })}, ${body.installed_by || null}
        )
      `;

      return c.json({
        success: true,
        data: {
          install: {
            id: installationId,
            tenant_id,
            marketplace_app_id,
            connection_id: connectionId,
            status: "active",
            config: app_config || {},
            installed_by: body.installed_by || null,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          },
          connection: {
            id: connectionId,
            tenant_id,
            connector_id,
            display_name: connection_display_name,
            config: connection_config || {},
            status: "connected",
            health_status: "healthy",
            metadata: { app_config },
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          }
        }
      });
    } catch (error) {
      console.error("[spine] complete onboarding failed", error);
      return c.json({ success: false, error: "spine_request_failed" }, 500);
    }
  });

  return app;
}

export default {
  fetch(req: Request, env: Bindings) {
    return buildApp(env).fetch(req);
  },
};