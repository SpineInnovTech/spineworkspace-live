/**
 * Spine — Worker Entry Point.
 *
 * Canonical entity CRUD service. Every MCP and service reads/writes
 * through the Spine. This is the platform's single source of truth.
 */

import { Hono } from "hono";
import { EntityStore } from "./entity-store";
import {
  mountNeonWorkbenchRoutes,
  resolveDatabaseUrl,
  type NeonWorkbenchBindings,
} from "./neon-workbench";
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

export interface Bindings extends NeonWorkbenchBindings {
  DB: D1Database;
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
    const url = await resolveDatabaseUrl(env);
    if (!url) throw new Error("spine_database_unavailable");
    const { neon } = await import("@neondatabase/serverless");
    return neon(url);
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
   * Returns marketplace apps from the canonical marketplace package registry,
   * plus connector-backed entries exposed through the connector catalog.
   */
  app.get("/api/v1/spine/marketplace_apps", async (c) => {
    try {
      const sql = await neon();
      const packageRows = await sql`
        SELECT
          mp.key as id,
          COALESCE(mpv.manifest_jsonb->>'name', mp.key) as name,
          COALESCE(mpv.manifest_jsonb->>'description', mp.key) as description,
          COALESCE(mpv.manifest_jsonb->>'category', mp.package_type) as category,
          COALESCE(
            mpv.manifest_jsonb->>'logo_url',
            'https://integratewise.ai/logos/' || mp.key || '.svg'
          ) as logo_url,
          NULL::text as connector_id,
          CASE
            WHEN mp.status = 'active' THEN 'available'
            WHEN mp.status = 'deprecated' THEN 'deprecated'
            ELSE 'preview'
          END as status,
          COALESCE(mpv.manifest_jsonb->'requiredScopes', '[]'::jsonb) as required_scopes,
          COALESCE(mpv.manifest_jsonb, '{}'::jsonb) as config_schema,
          mp.created_at,
          COALESCE(mpv.created_at, mp.updated_at, mp.created_at) as updated_at
        FROM marketplace_packages mp
        LEFT JOIN LATERAL (
          SELECT package_version_id, manifest_jsonb, created_at
          FROM marketplace_package_versions
          WHERE package_id = mp.package_id
          ORDER BY created_at DESC
          LIMIT 1
        ) mpv ON TRUE
        WHERE mp.tenant_id IN ('global', 'iw-customer-zero')
          AND mp.visibility = 'public'
        ORDER BY mp.created_at DESC
      `;

      const connectorRows = await sql`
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
      const packageIds = new Set(packageRows.map((row) => String(row.id)));
      const platformApp = {
        id: "iw-spine-network",
        name: "IntegrateWise Spine Network",
        description:
          "Activate the governed continuity network and begin workspace onboarding from one install.",
        category: "continuity",
        logo_url: "https://integratewise.ai/logos/spine-network.svg",
        connector_id: null,
        status: "available",
        required_scopes: [],
        config_schema: {
          publisher: "IntegrateWise",
          categories: ["continuity", "activation"],
          governance: { requiresApproval: false, auditActions: true },
        },
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      const data = [
        ...(packageIds.has("iw-spine-network") ? [] : [platformApp]),
        ...packageRows,
        ...connectorRows,
      ];

      return c.json({ success: true, data });
    } catch (error) {
      console.error("[spine] marketplace_apps failed", error);
      return c.json({ success: false, error: "spine_request_failed" }, 500);
    }
  });

  app.get("/api/v1/spine/marketplace_apps/:id", async (c) => {
    try {
      const id = c.req.param("id");
      const sql = await neon();
      const [packageRow] = await sql`
        SELECT
          mp.key as id,
          COALESCE(mpv.manifest_jsonb->>'name', mp.key) as name,
          COALESCE(mpv.manifest_jsonb->>'description', mp.key) as description,
          COALESCE(mpv.manifest_jsonb->>'category', mp.package_type) as category,
          COALESCE(
            mpv.manifest_jsonb->>'logo_url',
            'https://integratewise.ai/logos/' || mp.key || '.svg'
          ) as logo_url,
          NULL::text as connector_id,
          CASE
            WHEN mp.status = 'active' THEN 'available'
            WHEN mp.status = 'deprecated' THEN 'deprecated'
            ELSE 'preview'
          END as status,
          COALESCE(mpv.manifest_jsonb->'requiredScopes', '[]'::jsonb) as required_scopes,
          COALESCE(mpv.manifest_jsonb, '{}'::jsonb) as config_schema,
          mp.created_at,
          COALESCE(mpv.created_at, mp.updated_at, mp.created_at) as updated_at
        FROM marketplace_packages mp
        LEFT JOIN LATERAL (
          SELECT package_version_id, manifest_jsonb, created_at
          FROM marketplace_package_versions
          WHERE package_id = mp.package_id
          ORDER BY created_at DESC
          LIMIT 1
        ) mpv ON TRUE
        WHERE mp.key = ${id}
          AND mp.tenant_id IN ('global', 'iw-customer-zero')
          AND mp.visibility = 'public'
        LIMIT 1
      `;

      if (packageRow) {
        return c.json({ success: true, data: packageRow });
      }

      const [connectorRow] = await sql`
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
        WHERE cc.connector_id = ${id}
          AND cc.status = 'active'
        LIMIT 1
      `;

      if (connectorRow) {
        return c.json({ success: true, data: connectorRow });
      }

      if (id === "iw-spine-network") {
        return c.json({
          success: true,
          data: {
            id: "iw-spine-network",
            name: "IntegrateWise Spine Network",
            description:
              "Activate the governed continuity network and begin workspace onboarding from one install.",
            category: "continuity",
            logo_url: "https://integratewise.ai/logos/spine-network.svg",
            connector_id: null,
            status: "available",
            required_scopes: [],
            config_schema: {
              publisher: "IntegrateWise",
              categories: ["continuity", "activation"],
              governance: { requiresApproval: false, auditActions: true },
            },
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          },
        });
      }

      return c.json({ success: false, error: "not_found" }, 404);
    } catch (error) {
      console.error("[spine] marketplace_app failed", error);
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
          CASE
            WHEN ci.state IN ('active', 'connected') THEN 'healthy'
            WHEN ci.state IN ('degraded', 'error') THEN 'degraded'
            ELSE 'unhealthy'
          END as health_status,
          NULL::timestamptz as last_sync_at,
          NULL::text as error_message,
          '{}'::jsonb as metadata,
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

  app.get("/api/v1/spine/connections/:id", async (c) => {
    try {
      const tenantId = c.req.query("tenant_id");
      const installationId = c.req.param("id");
      if (!tenantId) return c.json({ success: false, error: "tenant_id required" }, 400);

      const sql = await neon();
      const [row] = await sql`
        SELECT
          ci.installation_id as id,
          ci.tenant_id,
          cc.connector_id,
          cc.connector_id as display_name,
          ci.config_jsonb as config,
          ci.state as status,
          CASE
            WHEN ci.state IN ('active', 'connected') THEN 'healthy'
            WHEN ci.state IN ('degraded', 'error') THEN 'degraded'
            ELSE 'unhealthy'
          END as health_status,
          NULL::timestamptz as last_sync_at,
          NULL::text as error_message,
          '{}'::jsonb as metadata,
          ci.created_at,
          ci.updated_at
        FROM spine_connector_installations ci
        JOIN spine_connector_catalog cc ON ci.connector_id = cc.connector_id
        WHERE ci.tenant_id = ${tenantId}
          AND ci.installation_id = ${installationId}
        LIMIT 1
      `;

      if (!row) {
        return c.json({ success: false, error: "not_found" }, 404);
      }

      return c.json({ success: true, data: row });
    } catch (error) {
      console.error("[spine] connection failed", error);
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
          state, config_jsonb, installed_by
        ) VALUES (
          ${installationId}, ${connector_id}, ${tenant_id}, ${tenant_id},
          'pending', ${JSON.stringify(config || {})}, ${body.installed_by || null}
        )
      `;
      return c.json(
        {
          success: true,
          data: {
            id: installationId,
            tenant_id,
            connector_id,
            display_name,
            config,
            status: "pending",
            health_status: "unhealthy",
            last_sync_at: null,
            error_message: null,
            metadata: metadata || {},
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          },
        },
        201
      );
    } catch (error) {
      console.error("[spine] create connection failed", error);
      return c.json({ success: false, error: "spine_request_failed" }, 500);
    }
  });

  /**
   * GET /api/v1/spine/app_installs
   * Returns app installations for a tenant from the canonical marketplace
   * installation tables.
   */
  app.get("/api/v1/spine/app_installs", async (c) => {
    try {
      const tenantId = c.req.query("tenant_id");
      if (!tenantId) return c.json({ success: false, error: "tenant_id required" }, 400);

      const sql = await neon();
      const rows = await sql`
        SELECT
          mi.installation_id as id,
          mi.tenant_id,
          mp.key as marketplace_app_id,
          NULL::text as connection_id,
          CASE
            WHEN mi.state IN ('installed', 'active') THEN 'installed'
            WHEN mi.state IN ('pending', 'initiated', 'identity_required', 'workspace_required', 'consent_required', 'binding', 'hydrating') THEN 'pending'
            WHEN mi.state IN ('revoked', 'removed', 'uninstalled') THEN 'removed'
            ELSE 'failed'
          END as status,
          mi.config_jsonb as config,
          mi.installed_by,
          mi.created_at,
          mi.updated_at
        FROM marketplace_installations mi
        JOIN marketplace_package_versions mpv ON mi.package_version_id = mpv.package_version_id
        JOIN marketplace_packages mp ON mpv.package_id = mp.package_id
        WHERE mi.tenant_id = ${tenantId}
        ORDER BY mi.created_at DESC
      `;
      return c.json({ success: true, data: rows });
    } catch (error) {
      console.error("[spine] app_installs failed", error);
      return c.json({ success: false, error: "spine_request_failed" }, 500);
    }
  });

  app.get("/api/v1/spine/app_installs/:id", async (c) => {
    try {
      const tenantId = c.req.query("tenant_id");
      const installationId = c.req.param("id");
      if (!tenantId) return c.json({ success: false, error: "tenant_id required" }, 400);

      const sql = await neon();
      const [row] = await sql`
        SELECT
          mi.installation_id as id,
          mi.tenant_id,
          mp.key as marketplace_app_id,
          NULL::text as connection_id,
          CASE
            WHEN mi.state IN ('installed', 'active') THEN 'installed'
            WHEN mi.state IN ('pending', 'initiated', 'identity_required', 'workspace_required', 'consent_required', 'binding', 'hydrating') THEN 'pending'
            WHEN mi.state IN ('revoked', 'removed', 'uninstalled') THEN 'removed'
            ELSE 'failed'
          END as status,
          mi.config_jsonb as config,
          mi.installed_by,
          mi.created_at,
          mi.updated_at
        FROM marketplace_installations mi
        JOIN marketplace_package_versions mpv ON mi.package_version_id = mpv.package_version_id
        JOIN marketplace_packages mp ON mpv.package_id = mp.package_id
        WHERE mi.tenant_id = ${tenantId}
          AND mi.installation_id = ${installationId}
        LIMIT 1
      `;

      if (!row) {
        return c.json({ success: false, error: "not_found" }, 404);
      }

      return c.json({ success: true, data: row });
    } catch (error) {
      console.error("[spine] app_install failed", error);
      return c.json({ success: false, error: "spine_request_failed" }, 500);
    }
  });

  /**
   * POST /api/v1/spine/app_installs
   * Complete onboarding - creates a canonical marketplace installation and,
   * when applicable, the connector installation bound to it.
   */
  app.post("/api/v1/spine/app_installs", async (c) => {
    try {
      const body = await c.req.json();
      const {
        tenant_id,
        marketplace_app_id,
        connector_id,
        connection_config,
        connection_display_name,
        app_config,
      } = body;
      if (!tenant_id || !marketplace_app_id) {
        return c.json({ success: false, error: "tenant_id and marketplace_app_id required" }, 400);
      }

      const sql = await neon();
      const [packageVersion] = await sql`
        SELECT mpv.package_version_id
        FROM marketplace_packages mp
        JOIN marketplace_package_versions mpv ON mp.package_id = mpv.package_id
        WHERE mp.key = ${marketplace_app_id}
          AND mp.status = 'active'
        ORDER BY mpv.created_at DESC
        LIMIT 1
      `;

      if (!packageVersion?.package_version_id) {
        return c.json({ success: false, error: "marketplace_package_not_registered" }, 404);
      }

      const installationId = `mpinst_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
      await sql`
        INSERT INTO marketplace_installations (
          installation_id, package_version_id, tenant_id, workspace_id,
          state, config_jsonb, installed_by
        ) VALUES (
          ${installationId}, ${packageVersion.package_version_id}, ${tenant_id}, ${tenant_id},
          'installed', ${JSON.stringify(app_config || {})},
          ${body.installed_by || null}
        )
      `;

      let connection: Record<string, unknown> | null = null;
      let connectorInstallationId: string | null = null;

      if (connector_id) {
        connectorInstallationId = `inst_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
        await sql`
          INSERT INTO spine_connector_installations (
            installation_id, connector_id, tenant_id, workspace_id,
            state, config_jsonb, installed_by
          ) VALUES (
            ${connectorInstallationId}, ${connector_id}, ${tenant_id}, ${tenant_id},
            'active', ${JSON.stringify(connection_config || {})},
            ${body.installed_by || null}
          )
        `;

        connection = {
          id: connectorInstallationId,
          tenant_id,
          connector_id,
          display_name: connection_display_name || connector_id,
          config: connection_config || {},
          status: "connected",
          health_status: "healthy",
          metadata: { app_config: app_config || {} },
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        };
      }

      return c.json({
        success: true,
        data: {
          install: {
            id: installationId,
            tenant_id,
            marketplace_app_id,
            connection_id: connectorInstallationId,
            status: "installed",
            config: app_config || {},
            installed_by: body.installed_by || null,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          },
          connection,
        },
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
