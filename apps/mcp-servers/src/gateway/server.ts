/**
 * Spine MCP Gateway — The Single Public MCP Endpoint
 *
 * This is the canonical MCP trust boundary for the entire SpineWorkspace ecosystem.
 * One URL: https://mcp.spineworkspace.com/mcp
 *
 * Architecture:
 *   Spine MCP Gateway
 *     ├── Spine-native capabilities (business context)
 *     ├── Connector capabilities (internal adapters)
 *     └── A2A capabilities (agent-to-agent)
 *
 * Every request flows through:
 *   1. Authentication (One Auth / OAuth 2.1)
 *   2. Tenant resolution
 *   3. Account context
 *   4. Policy enforcement
 *   5. Capability routing
 *   6. Audit logging
 */

import type { SpineRequestContext } from "./request-context";
import { resolveRequestContext } from "./request-context";
import { routeCapability } from "./router";
import { discoverCapabilities } from "./discovery";

export interface SpineGatewayEnv {
  // Auth (optional — not required for health/initialize)
  AUTH_SECRET?: string;
  OAUTH_CLIENT_ID?: string;
  OAUTH_CLIENT_SECRET?: string;

  // Spine
  DATABASE_URL?: string;           // Neon Postgres
  EDGE_DB?: D1Database;            // D1 edge cache
  SPINE_URL?: string;              // Spine service URL

  // Storage (optional)
  FILES?: R2Bucket;
  MCP_CACHE?: KVNamespace;

  // Queues (optional)
  MCP_QUEUE?: Queue;
  PIPELINE_QUEUE?: Queue;

  // Service bindings (optional — deploy incrementally)
  SPINE?: { fetch: (req: Request) => Promise<Response> };
  CONNECTOR?: { fetch: (req: Request) => Promise<Response> };
  GATEWAY?: { fetch: (req: Request) => Promise<Response> };
  HERMES?: { fetch: (req: Request) => Promise<Response> };
  GOVERN?: { fetch: (req: Request) => Promise<Response> };

  // Environment
  ENVIRONMENT?: "production" | "staging" | "development";
}

/**
 * The canonical MCP endpoint handler.
 * All external MCP requests enter here.
 */
export async function handleMCPRequest(
  request: Request,
  env: SpineGatewayEnv
): Promise<Response> {
  const startTime = Date.now();

  // 1. Resolve request context (identity, org, account, work, permissions)
  let context: SpineRequestContext;
  try {
    context = await resolveRequestContext(request, env);
  } catch (err) {
    return mcpError(401, "authentication_failed", String(err));
  }

  // 2. Parse MCP request
  const url = new URL(request.url);
  const pathname = url.pathname;

  // 3. Route to appropriate handler
  try {
    // MCP protocol endpoints
    if (pathname === "/mcp" || pathname === "/mcp/") {
      return await handleMCPProtocol(request, env, context);
    }

    // Discovery endpoint
    if (pathname === "/mcp/discover" || pathname === "/mcp/tools") {
      return await handleDiscovery(request, env, context);
    }

    // Health check
    if (pathname === "/health") {
      return jsonResponse({
        status: "healthy",
        service: "spine-mcp-gateway",
        version: "2.0.0",
        timestamp: new Date().toISOString(),
      });
    }

    // Legacy routes (backward compatibility during migration)
    if (pathname.startsWith("/mcp/connector/")) {
      return await handleConnectorRoute(request, env, context);
    }

    return mcpError(404, "not_found", `Unknown endpoint: ${pathname}`);
  } catch (err) {
    const duration = Date.now() - startTime;
    console.error(`[MCP Gateway] Error: ${err} (${duration}ms)`);
    return mcpError(500, "internal_error", String(err));
  }
}

/**
 * Handle MCP protocol requests (tools/list, tools/call, etc.)
 */
async function handleMCPProtocol(
  request: Request,
  env: SpineGatewayEnv,
  context: SpineRequestContext
): Promise<Response> {
  if (request.method !== "POST") {
    return mcpError(405, "method_not_allowed", "MCP requires POST");
  }

  const body = await request.json() as {
    jsonrpc: "2.0";
    method: string;
    params?: Record<string, unknown>;
    id?: string | number;
  };

  // Validate JSON-RPC envelope
  if (body.jsonrpc !== "2.0") {
    return mcpError(400, "invalid_request", "Expected JSON-RPC 2.0");
  }

  const { method, params, id } = body;

  switch (method) {
    case "initialize":
      return mcpResponse(id, {
        protocolVersion: "2025-03-26",
        capabilities: {
          tools: { listChanged: true },
          resources: { subscribe: true },
        },
        serverInfo: {
          name: "spine-mcp-gateway",
          version: "2.0.0",
          bindingsAvailable: {
            d1: !!env.EDGE_DB,
            spine: !!env.SPINE,
            connector: !!env.CONNECTOR,
            hermes: !!env.HERMES,
            govern: !!env.GOVERN,
            kv: !!env.MCP_CACHE,
            r2: !!env.FILES,
          },
        },
      });

    case "tools/list":
      return mcpResponse(id, {
        tools: await discoverCapabilities(context, env),
      });

    case "tools/call":
      return await handleToolCall(params, context, env, id);

    case "resources/list":
      return mcpResponse(id, {
        resources: await listResources(context, env),
      });

    case "resources/read":
      return await handleResourceRead(params, context, env, id);

    default:
      return mcpError(400, "method_not_found", `Unknown method: ${method}`);
  }
}

/**
 * Handle tool execution — the core of the gateway.
 * Routes to Spine-native, connector, or A2A capabilities.
 */
async function handleToolCall(
  params: Record<string, unknown> | undefined,
  context: SpineRequestContext,
  env: SpineGatewayEnv,
  id: string | number | undefined
): Promise<Response> {
  const toolName = params?.name as string;
  const toolArgs = (params?.arguments ?? {}) as Record<string, unknown>;

  if (!toolName) {
    return mcpError(400, "invalid_request", "Missing tool name");
  }

  // Route the tool call through the capability router
  const result = await routeCapability(toolName, toolArgs, context, env);

  if (!result.success) {
    return mcpError(500, "tool_execution_failed", result.error ?? "Unknown error");
  }

  return mcpResponse(id, {
    content: [
      {
        type: "text",
        text: JSON.stringify(result.data, null, 2),
      },
    ],
  });
}

/**
 * List available resources for this principal.
 */
async function listResources(
  context: SpineRequestContext,
  _env: SpineGatewayEnv
): Promise<Array<{ uri: string; name: string; mimeType: string }>> {
  const resources: Array<{ uri: string; name: string; mimeType: string }> = [];

  // Spine-native resources
  resources.push({
    uri: `spine://accounts/${context.accountId ?? "default"}`,
    name: "Account Context",
    mimeType: "application/json",
  });

  if (context.workId) {
    resources.push({
      uri: `spine://work/${context.workId}`,
      name: "Work Context",
      mimeType: "application/json",
    });
  }

  // Connected connector resources
  for (const connector of context.connectedConnectors) {
    resources.push({
      uri: `spine://connectors/${connector}`,
      name: `${connector} Data`,
      mimeType: "application/json",
    });
  }

  return resources;
}

/**
 * Handle resource read requests.
 */
async function handleResourceRead(
  params: Record<string, unknown> | undefined,
  context: SpineRequestContext,
  env: SpineGatewayEnv,
  id: string | number | undefined
): Promise<Response> {
  const uri = params?.uri as string;

  if (!uri) {
    return mcpError(400, "invalid_request", "Missing resource URI");
  }

  if (!env.SPINE) {
    return mcpResponse(id, {
      contents: [{ uri, mimeType: "application/json", text: JSON.stringify({ error: "Spine service not available" }) }],
    });
  }

  // Route through Spine service
  const spineUrl = `${env.SPINE_URL ?? "http://spine"}/api/v1/spine/resource?uri=${encodeURIComponent(uri)}`;
  const response = await env.SPINE.fetch(new Request(spineUrl, {
    headers: {
      "x-tenant-id": context.tenantId,
      "x-user-id": context.userId,
      "x-account-id": context.accountId ?? "",
    },
  }));

  const data = await response.json();
  return mcpResponse(id, {
    contents: [
      {
        uri,
        mimeType: "application/json",
        text: JSON.stringify(data, null, 2),
      },
    ],
  });
}

/**
 * Handle legacy connector routes during migration.
 */
async function handleConnectorRoute(
  request: Request,
  env: SpineGatewayEnv,
  context: SpineRequestContext
): Promise<Response> {
  const url = new URL(request.url);
  const connectorPath = url.pathname.replace("/mcp/connector/", "");

  if (!env.CONNECTOR) {
    return mcpError(503, "service_unavailable", "Connector service not deployed yet");
  }

  // Forward to connector service
  const connectorUrl = `${env.SPINE_URL ?? "http://spine"}/api/v1/connector/${connectorPath}`;
  return env.CONNECTOR.fetch(new Request(connectorUrl, {
    method: request.method,
    headers: request.headers,
    body: request.body,
  }));
}

/**
 * Handle discovery endpoint.
 */
async function handleDiscovery(
  _request: Request,
  env: SpineGatewayEnv,
  context: SpineRequestContext
): Promise<Response> {
  const capabilities = await discoverCapabilities(context, env);
  return jsonResponse({
    capabilities,
    principal: {
      userId: context.userId,
      tenantId: context.tenantId,
      accountId: context.accountId,
    },
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────

function mcpResponse(id: string | number | undefined, result: unknown): Response {
  return new Response(
    JSON.stringify({
      jsonrpc: "2.0",
      result,
      id: id ?? null,
    }),
    {
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
      },
    }
  );
}

function mcpError(code: number, type: string, message: string): Response {
  return new Response(
    JSON.stringify({
      jsonrpc: "2.0",
      error: { code, type, message },
      id: null,
    }),
    {
      status: code >= 100 && code < 600 ? code : 500,
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
      },
    }
  );
}

function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data, null, 2), {
    status,
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
    },
  });
}
