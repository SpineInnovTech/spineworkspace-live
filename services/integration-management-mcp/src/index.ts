/**
 * Integration Management MCP — control plane for connector/discovery lifecycle.
 *
 * Durable capability metadata is owned here and stored in Neon platform.*.
 * Provider credentials/tokens remain outside this service.
 */

import { neon } from "@neondatabase/serverless";
import type {
  CapabilityRouteDescriptor,
  SemanticCapability,
  ToolCapability,
} from "@integratewise/capability";
import { Hono } from "hono";
import { ConnectorManager } from "./connector-manager";
import { SyncJobManager } from "./sync-manager";
import { WebhookManager } from "./webhook-manager";
import { SchemaManager } from "./schema-manager";
import {
  NeonCapabilityRegistryStore,
  type CapabilityToolRegistration,
} from "./capability-registry-store";

// ── Bindings ──
export interface Bindings {
  ENVIRONMENT?: string;
  /** Neon canonical control-plane metadata store. Infrastructure secret only. */
  DATABASE_URL?: string;
}

// ── Managers ──
const connectorManager = new ConnectorManager();
const syncManager = new SyncJobManager(connectorManager);
const webhookManager = new WebhookManager();
const schemaManager = new SchemaManager();

function capabilityRegistry(env: Bindings): NeonCapabilityRegistryStore | null {
  if (!env.DATABASE_URL) return null;
  return new NeonCapabilityRegistryStore(neon(env.DATABASE_URL));
}

// ── Tool dispatch ──
type ToolHandler = (args: unknown) => unknown | Promise<unknown>;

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

  // Legacy host discovery cache. This remains compatibility-only; canonical
  // Capability Fabric metadata is persisted through /api/v1/capability-registry/*.
  "discovery.register": (args) => {
    const a = args as any;
    const tenantId = a.tenantId || "default";
    return connectorManager.registerDiscoveredTool({
      tenantId,
      toolId: a.toolId,
      platform: a.platform,
      config: a.config,
    });
  },
  "discovery.list": (args) => {
    const a = args as any;
    const tenantId = a.tenantId || "default";
    return connectorManager.listDiscoveredTools(tenantId, a.platform);
  },
  "discovery.get": (args) => {
    const a = args as any;
    return connectorManager.getDiscoveredTool(a.id);
  },
  "discovery.connect": (args) => {
    const a = args as any;
    return connectorManager.updateDiscoveredToolStatus(a.id, true);
  },
};

// ── Build app ──
function buildApp(_env: Bindings) {
  const app = new Hono<{ Bindings: Bindings }>();

  app.get("/health", (c) =>
    c.json({
      ok: true,
      capability_registry: c.env.DATABASE_URL ? "durable" : "unavailable",
      environment: c.env.ENVIRONMENT ?? "production",
    })
  );

  // ── Durable Capability Fabric metadata authority ──────────────────────────

  app.get("/api/v1/capability-registry/semantic/:id", async (c) => {
    const registry = capabilityRegistry(c.env);
    if (!registry) return c.json({ error: "capability_registry_unavailable" }, 503);
    const capability = await registry.getSemantic(c.req.param("id"));
    if (!capability) return c.json({ found: false, capability: null }, 404);
    return c.json({ found: true, capability });
  });

  app.get("/api/v1/capability-registry/tools", async (c) => {
    const registry = capabilityRegistry(c.env);
    if (!registry) return c.json({ error: "capability_registry_unavailable" }, 503);
    const tools = await registry.listTools(c.req.query("capability_id") || undefined);
    return c.json({ tools });
  });

  app.get("/api/v1/capability-registry/routes", async (c) => {
    const registry = capabilityRegistry(c.env);
    if (!registry) return c.json({ error: "capability_registry_unavailable" }, 503);
    const tenantId = c.req.header("x-tenant-id");
    const workspaceId = c.req.header("x-workspace-id");
    const capabilityId = c.req.query("capability_id");
    if (!tenantId || !workspaceId || !capabilityId) {
      return c.json({ error: "tenant_workspace_capability_required" }, 400);
    }
    const routes = await registry.listRoutes({ tenantId, workspaceId, capabilityId });
    return c.json({ routes });
  });

  app.post("/api/v1/capability-registry/semantic", async (c) => {
    const registry = capabilityRegistry(c.env);
    if (!registry) return c.json({ error: "capability_registry_unavailable" }, 503);
    const body = (await c.req.json().catch(() => null)) as
      | { capability?: SemanticCapability; version?: string }
      | null;
    if (!body?.capability || !isSemanticCapability(body.capability)) {
      return c.json({ error: "invalid_semantic_capability" }, 400);
    }
    await registry.upsertSemantic(body.capability, body.version);
    return c.json({ persisted: true, capability_id: body.capability.id }, 201);
  });

  app.post("/api/v1/capability-registry/tool", async (c) => {
    const registry = capabilityRegistry(c.env);
    if (!registry) return c.json({ error: "capability_registry_unavailable" }, 503);
    const body = (await c.req.json().catch(() => null)) as
      | { tool?: ToolCapability; registration?: CapabilityToolRegistration }
      | null;
    if (!body?.tool || !body.registration || !isToolCapability(body.tool)) {
      return c.json({ error: "invalid_tool_capability" }, 400);
    }
    await registry.upsertTool(body.tool, body.registration);
    return c.json({ persisted: true, tool_capability_id: body.tool.id }, 201);
  });

  app.post("/api/v1/capability-registry/route", async (c) => {
    const registry = capabilityRegistry(c.env);
    if (!registry) return c.json({ error: "capability_registry_unavailable" }, 503);
    const tenantId = c.req.header("x-tenant-id");
    const workspaceId = c.req.header("x-workspace-id");
    const body = (await c.req.json().catch(() => null)) as
      | { route?: CapabilityRouteDescriptor }
      | null;
    if (!tenantId || !workspaceId || !body?.route || !isCapabilityRoute(body.route)) {
      return c.json({ error: "invalid_capability_route" }, 400);
    }
    await registry.upsertRoute(body.route, tenantId, workspaceId);
    return c.json({ persisted: true, route_id: body.route.routeId }, 201);
  });

  // ── Legacy Cascade Discovery compatibility ────────────────────────────────
  // These process-local records are explicitly non-authoritative. Callers that
  // want runtime resolution must normalize/register through the durable registry
  // endpoints above (and create the canonical ConnectionBinding through Spine).
  app.post("/api/v1/integrations/discover", async (c) => {
    const body = await c.req.json<{
      toolId: string;
      platform: string;
      config: Record<string, unknown>;
      tenantId?: string;
    }>();

    const tenantId = c.req.header("x-tenant-id") || body.tenantId;
    if (!tenantId) {
      return c.json({ success: false, error: "Missing tenantId" }, 400);
    }

    const entry = connectorManager.registerDiscoveredTool({
      tenantId,
      toolId: body.toolId,
      platform: body.platform as any,
      config: body.config,
    });

    return c.json({
      success: true,
      authoritative: false,
      persistence: "process_memory",
      connectorId: entry.integrationManagerId,
      tool: entry,
      next: "normalize and register SemanticCapability/ToolCapability/Route in capability registry",
    });
  });

  app.get("/api/v1/integrations/tools", (c) => {
    const tenantId = c.req.header("x-tenant-id") || c.req.query("tenantId");
    const platform = c.req.query("platform");
    if (!tenantId) return c.json({ success: false, error: "Missing tenantId" }, 400);

    const tools = connectorManager.listDiscoveredTools(tenantId, platform as any);
    return c.json({
      success: true,
      authoritative: false,
      persistence: "process_memory",
      tools,
      total: tools.length,
    });
  });

  app.get("/api/v1/integrations/tools/:id", (c) => {
    const tool = connectorManager.getDiscoveredTool(c.req.param("id"));
    if (!tool) return c.json({ success: false, error: "Tool not found" }, 404);
    return c.json({ success: true, authoritative: false, tool });
  });

  app.post("/api/v1/integrations/tools/:id/connect", (c) => {
    const tool = connectorManager.updateDiscoveredToolStatus(c.req.param("id"), true);
    if (!tool) return c.json({ success: false, error: "Tool not found" }, 404);
    return c.json({ success: true, authoritative: false, tool });
  });

  app.get("/api/v1/integrations/tools/:id/health", (c) => {
    const tool = connectorManager.getDiscoveredTool(c.req.param("id"));
    if (!tool) return c.json({ success: false, error: "Tool not found" }, 404);
    return c.json({
      success: true,
      authoritative: false,
      healthy: tool.isConnected,
      lastChecked: new Date().toISOString(),
      toolId: tool.id,
    });
  });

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
      if (!handler) return c.json({ error: `Unknown tool: ${toolName}` }, 400);
      try {
        const result = await handler(params?.arguments);
        return c.json({ result });
      } catch (e: any) {
        return c.json({ error: e.message }, 400);
      }
    }

    if (method === "resources/list") return c.json({ resources: [] });
    return c.json({ error: "Method not found" }, 404);
  });

  // MCP Pool invoke endpoint
  app.post("/invoke", async (c) => {
    const body = await c.req.json<{
      capability: string;
      args: Record<string, unknown>;
    }>();
    const { capability, args } = body;

    if (!capability) return c.json({ error: "Missing 'capability'" }, 400);
    const handler = toolMap[capability];
    if (!handler) return c.json({ error: `Unknown capability: ${capability}` }, 400);

    try {
      const result = await handler(args);
      return c.json({ result });
    } catch (e: any) {
      return c.json({ error: e.message }, 400);
    }
  });

  return app;
}

function isSemanticCapability(value: unknown): value is SemanticCapability {
  if (!value || typeof value !== "object") return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.id === "string" &&
    typeof v.domain === "string" &&
    typeof v.name === "string" &&
    typeof v.description === "string" &&
    Boolean(v.inputSchema) &&
    typeof v.inputSchema === "object"
  );
}

function isToolCapability(value: unknown): value is ToolCapability {
  if (!value || typeof value !== "object") return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.id === "string" &&
    typeof v.capabilityId === "string" &&
    typeof v.provider === "string" &&
    typeof v.version === "string" &&
    typeof v.connectionType === "string" &&
    typeof v.operation === "string" &&
    typeof v.riskClass === "string" &&
    typeof v.reversibility === "string" &&
    Array.isArray(v.scopes) &&
    typeof v.enabled === "boolean"
  );
}

function isCapabilityRoute(value: unknown): value is CapabilityRouteDescriptor {
  if (!value || typeof value !== "object") return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.routeId === "string" &&
    typeof v.capabilityId === "string" &&
    typeof v.connectionBindingId === "string" &&
    typeof v.toolOrActionName === "string" &&
    typeof v.transport === "string" &&
    typeof v.riskClass === "string" &&
    typeof v.requiresApproval === "boolean" &&
    Array.isArray(v.allowedRoles) &&
    Array.isArray(v.allowedTaskTypes)
  );
}

export default {
  fetch(req: Request, env: Bindings) {
    return buildApp(env).fetch(req);
  },
};
