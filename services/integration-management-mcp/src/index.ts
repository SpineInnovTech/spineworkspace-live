/**
 * Integration Management MCP — main entry.
 *
 * Internal MCP server for managing connector lifecycle, sync orchestration,
 * webhook management, and schema intelligence.
 *
 * Not exposed to external AI; used by Hermes and the operational control plane.
 *
 * Capabilities:
 *   connectors.*  — install, configure, enable, disable, remove, list
 *   sync.*        — start, cancel, retry, list, stats
 *   webhooks.*    — register, pause, resume, remove, list, verify
 *   schemas.*     — register, normalize, list, diff
 */

import { Hono } from "hono";
import { ConnectorManager } from "./connector-manager";
import { SyncJobManager } from "./sync-manager";
import { WebhookManager } from "./webhook-manager";
import { SchemaManager } from "./schema-manager";

// ── Bindings ──
export interface Bindings {
  ENVIRONMENT?: string;
}

// ── Managers ──
const connectorManager = new ConnectorManager();
const syncManager = new SyncJobManager(connectorManager);
const webhookManager = new WebhookManager();
const schemaManager = new SchemaManager();

// ── Tool dispatch ──
type ToolHandler = (args: unknown) => unknown;

const toolMap: Record<string, ToolHandler> = {
  // Connector lifecycle
  "connectors.install": (args) => {
    const a = args as any;
    return connectorManager.install(a.provider, a.name, a.tenantId, a.config, a.capabilities);
  },
  "connectors.configure": (args) => {
    const a = args as any;
    return connectorManager.configure(a.connectorId, a.config);
  },
  "connectors.enable": (args) => {
    const a = args as any;
    return connectorManager.enable(a.connectorId);
  },
  "connectors.disable": (args) => {
    const a = args as any;
    return connectorManager.disable(a.connectorId);
  },
  "connectors.remove": (args) => {
    const a = args as any;
    return connectorManager.remove(a.connectorId);
  },
  "connectors.get": (args) => {
    const a = args as any;
    return connectorManager.get(a.connectorId);
  },
  "connectors.list": (args) => {
    const a = args as any;
    return connectorManager.list(a.tenantId, a.status, a.provider);
  },
  "connectors.providers": () => connectorManager.listProviders(),
  "connectors.stats": (args) => {
    const a = args as any;
    return connectorManager.stats(a.tenantId);
  },

  // Sync operations
  "sync.start": (args) => {
    const a = args as any;
    return syncManager.start(a.connectorId, a.type, a.tenantId);
  },
  "sync.complete": (args) => {
    const a = args as any;
    return syncManager.complete(a.syncJobId, a.recordsProcessed, a.recordsChanged, a.success);
  },
  "sync.cancel": (args) => {
    const a = args as any;
    return syncManager.cancel(a.syncJobId);
  },
  "sync.retry": (args) => {
    const a = args as any;
    return syncManager.retry(a.syncJobId);
  },
  "sync.list": (args) => {
    const a = args as any;
    return syncManager.list(a.tenantId, a.connectorId, a.status, a.limit);
  },
  "sync.latest": (args) => {
    const a = args as any;
    return syncManager.latest(a.connectorId);
  },
  "sync.stats": (args) => {
    const a = args as any;
    return syncManager.stats(a.connectorId);
  },

  // Webhook management
  "webhooks.register": (args) => {
    const a = args as any;
    return webhookManager.register(
      a.connectorId,
      a.provider,
      a.eventType,
      a.url,
      a.tenantId,
      a.secret
    );
  },
  "webhooks.pause": (args) => {
    const a = args as any;
    return webhookManager.pause(a.webhookId);
  },
  "webhooks.resume": (args) => {
    const a = args as any;
    return webhookManager.resume(a.webhookId);
  },
  "webhooks.remove": (args) => {
    const a = args as any;
    return webhookManager.remove(a.webhookId);
  },
  "webhooks.list": (args) => {
    const a = args as any;
    return webhookManager.list(a.tenantId, a.connectorId, a.provider, a.eventType);
  },
  "webhooks.findByEvent": (args) => {
    const a = args as any;
    return webhookManager.findByEvent(a.provider, a.eventType, a.tenantId);
  },
  "webhooks.stats": (args) => {
    const a = args as any;
    return webhookManager.stats(a.connectorId);
  },

  // Schema intelligence
  "schemas.register": (args) => {
    const a = args as any;
    return schemaManager.register(a.connectorId, a.entityType, a.rawSchema, a.tenantId);
  },
  "schemas.normalize": (args) => {
    const a = args as any;
    return schemaManager.normalize(a.schemaId);
  },
  "schemas.list": (args) => {
    const a = args as any;
    return schemaManager.list(a.tenantId, a.connectorId, a.entityType);
  },
  "schemas.latest": (args) => {
    const a = args as any;
    return schemaManager.latest(a.connectorId, a.entityType);
  },
  "schemas.entityTypes": (args) => {
    const a = args as any;
    return schemaManager.entityTypes(a.tenantId);
  },
  "schemas.diff": (args) => {
    const a = args as any;
    return schemaManager.diff(a.oldSchemaId, a.newSchemaId);
  },
};

// ── Build app ──
export function buildApp(_env: Bindings) {
  const app = new Hono<{ Bindings: Bindings }>();

  // Health
  app.get("/health", (c) => c.json({ ok: true }));

  // Streamable HTTP MCP transport
  app.post("/mcp", async (c) => {
    const body = await c.req.json<{
      method: string;
      params?: { name: string; arguments?: unknown };
    }>();
    const { method, params } = body;

    if (method === "tools/list") {
      return c.json({
        tools: Object.keys(toolMap).map((name) => {
          const parts = name.split(".");
          return {
            name,
            description: `${parts[0]} management: ${parts[1]}`,
            inputSchema: { type: "object" },
          };
        }),
      });
    }

    if (method === "tools/call") {
      const toolName = params?.name ?? "";
      const handler = toolMap[toolName];
      if (!handler) {
        return c.json({ error: `Unknown tool: ${toolName}` }, 400);
      }
      try {
        const result = handler(params?.arguments);
        return c.json({ result });
      } catch (e: any) {
        return c.json({ error: e.message }, 400);
      }
    }

    if (method === "resources/list") {
      return c.json({ resources: [] });
    }

    return c.json({ error: "Method not found" }, 404);
  });

  // MCP Pool invoke endpoint.
  //
  // Every handler below scopes its work by `args.tenantId`, but `args` is
  // caller-supplied. The Pool authorizes the invocation against
  // `context.tenantId` and forwards BOTH fields, so trusting `args.tenantId`
  // would let a caller authorized for tenant A read and mutate tenant B by
  // sending `{ context: { tenantId: "A" }, args: { tenantId: "B" } }`.
  //
  // The governed context is the only tenant authority: it overrides whatever
  // the caller put in `args`, and an invocation without one is rejected.
  app.post("/invoke", async (c) => {
    const body = await c.req.json<{
      capability: string;
      args: Record<string, unknown>;
      context?: { tenantId?: string };
    }>();
    const { capability, args, context } = body;

    if (!capability) {
      return c.json({ error: "Missing 'capability'" }, 400);
    }

    const tenantId = context?.tenantId;
    if (!tenantId) {
      return c.json({ error: "Missing 'context.tenantId'" }, 400);
    }

    const handler = toolMap[capability];
    if (!handler) {
      return c.json({ error: `Unknown capability: ${capability}` }, 400);
    }

    const scopedArgs = { ...(args ?? {}), tenantId };

    try {
      const result = handler(scopedArgs);
      return c.json({ result });
    } catch (e: any) {
      return c.json({ error: e.message }, 400);
    }
  });

  return app;
}

// ── Export ──
export default {
  fetch(req: Request, env: Bindings) {
    return buildApp(env).fetch(req);
  },
};
