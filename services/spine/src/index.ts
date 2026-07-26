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

  return app;
}

export default {
  fetch(req: Request, env: Bindings) {
    return buildApp(env).fetch(req);
  },
};
