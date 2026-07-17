/**
 * Spine — Worker Entry Point.
 *
 * Canonical entity CRUD service. Every MCP and service reads/writes
 * through the Spine. This is the platform's single source of truth.
 *
 * ── Routes ──
 *
 * Connections:
 *   POST   /api/v1/connections              — Create
 *   GET    /api/v1/connections              — List
 *   GET    /api/v1/connections/:id          — Get
 *   PATCH  /api/v1/connections/:id          — Update
 *   DELETE /api/v1/connections/:id          — Delete
 *
 * Connectors:
 *   POST   /api/v1/connectors              — Create
 *   GET    /api/v1/connectors              — List
 *   GET    /api/v1/connectors/:id          — Get
 *   PATCH  /api/v1/connectors/:id          — Update
 *   DELETE /api/v1/connectors/:id          — Delete
 *
 * Sync Jobs:
 *   POST   /api/v1/sync-jobs               — Create
 *   GET    /api/v1/sync-jobs               — List
 *   GET    /api/v1/sync-jobs/:id           — Get
 *   PATCH  /api/v1/sync-jobs/:id           — Update
 *
 * Webhooks:
 *   POST   /api/v1/webhooks                — Create
 *   GET    /api/v1/webhooks                — List
 *   GET    /api/v1/webhooks/:id            — Get
 *   PATCH  /api/v1/webhooks/:id            — Update
 *   DELETE /api/v1/webhooks/:id            — Delete
 *
 * Schemas:
 *   POST   /api/v1/schemas                 — Create
 *   GET    /api/v1/schemas                 — List
 *   GET    /api/v1/schemas/:id             — Get
 *
 * Timeline:
 *   POST   /api/v1/timeline                — Create event
 *   GET    /api/v1/timeline                — List events
 *
 * Health:
 *   GET    /health                         — Health check
 */

import { Hono } from "hono";
import { EntityStore } from "./entity-store";
import type {
  Connection,
  Connector,
  SyncJob,
  Webhook,
  Schema,
  Capability,
  TimelineEvent,
} from "@integratewise/spine-entities";

// ── Bindings ──
export interface Bindings {
  DB?: D1Database;
  ENVIRONMENT?: string;
}

// ── Stores ──
const connections = new EntityStore<Connection>({ entityType: "Connection" });
const connectors = new EntityStore<Connector>({ entityType: "Connector" });
const syncJobs = new EntityStore<SyncJob>({ entityType: "SyncJob" });
const webhooks = new EntityStore<Webhook>({ entityType: "Webhook" });
const schemas = new EntityStore<Schema>({ entityType: "Schema" });
const capabilities = new EntityStore<Capability>({ entityType: "Capability" });
const timeline = new EntityStore<TimelineEvent>({ entityType: "TimelineEvent" });

// ── Store map for dynamic routing ──
const stores = {
  connections,
  connectors,
  "sync-jobs": syncJobs,
  webhooks,
  schemas,
  capabilities,
  timeline,
} as const;

type EntityName = keyof typeof stores;

// ── App ──
function buildApp(_env: Bindings) {
  const app = new Hono<{ Bindings: Bindings }>();

  // Health
  app.get("/health", (c) => c.json({ ok: true, service: "integratewise-spine" }));

  // ── CRUD factory ──
  function entityRoutes(entityName: EntityName) {
    const store = stores[entityName];
    const basePath = `/api/v1/${entityName}`;

    // List
    app.get(basePath, (c) => {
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
      return c.json({ success: true, data: result.items, meta: { total: result.total, limit: result.limit, offset: result.offset } });
    });

    // Get by ID
    app.get(`${basePath}/:id`, (c) => {
      const entity = store.get(c.req.param("id"));
      if (!entity) {
        return c.json({ success: false, error: `${entityName} not found` }, 404);
      }
      return c.json({ success: true, data: entity });
    });

    // Create
    app.post(basePath, async (c) => {
      const body = await c.req.json();
      const entity = store.upsert(body);
      // Record timeline event
      timeline.upsert({
        id: `evt_${Date.now()}`,
        category: entityName === "timeline" ? "system" : entityName.replace("-", "_") as any,
        action: `${entityName}.created`,
        entityId: entity.id,
        entityType: entityName,
        payload: entity as unknown as Record<string, unknown>,
        tenantId: (entity as any).tenantId || "",
        userId: null,
        timestamp: new Date().toISOString(),
      });
      return c.json({ success: true, data: entity }, 201);
    });

    // Update
    app.patch(`${basePath}/:id`, async (c) => {
      const body = await c.req.json();
      try {
        const entity = store.update(c.req.param("id"), body);
        return c.json({ success: true, data: entity });
      } catch (e: any) {
        return c.json({ success: false, error: e.message }, 404);
      }
    });

    // Delete (where applicable)
    if (entityName !== "timeline" && entityName !== "sync-jobs") {
      app.delete(`${basePath}/:id`, (c) => {
        const removed = store.delete(c.req.param("id"));
        if (!removed) {
          return c.json({ success: false, error: `${entityName} not found` }, 404);
        }
        return c.json({ success: true });
      });
    }
  }

  // Register routes for each entity
  entityRoutes("connections");
  entityRoutes("connectors");
  entityRoutes("sync-jobs");
  entityRoutes("webhooks");
  entityRoutes("schemas");
  entityRoutes("capabilities");
  entityRoutes("timeline");

  // ── Stats endpoint ──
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

// ── Export ──
export default {
  fetch(req: Request, env: Bindings) {
    return buildApp(env).fetch(req);
  },
};
