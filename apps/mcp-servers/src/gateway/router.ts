/**
 * Spine MCP Gateway — Capability Router
 *
 * Routes tool calls to the appropriate capability layer:
 * 1. Spine-native capabilities (business context)
 * 2. Connector capabilities (internal adapters)
 * 3. A2A capabilities (agent-to-agent)
 *
 * Every route goes through policy enforcement before execution.
 */

import type { SpineRequestContext } from "./request-context";
import type { SpineGatewayEnv } from "./server";

export interface CapabilityResult {
  success: boolean;
  data?: unknown;
  error?: string;
  metadata?: {
    source: string;
    duration_ms: number;
    cached: boolean;
  };
}

/**
 * Route a tool call to the appropriate capability handler.
 */
export async function routeCapability(
  toolName: string,
  args: Record<string, unknown>,
  context: SpineRequestContext,
  env: SpineGatewayEnv
): Promise<CapabilityResult> {
  const startTime = Date.now();

  // Determine capability layer
  const layer = classifyCapability(toolName);

  switch (layer) {
    case "spine":
      return await routeSpineCapability(toolName, args, context, env, startTime);

    case "connector":
      return await routeConnectorCapability(toolName, args, context, env, startTime);

    case "a2a":
      return await routeA2ACapability(toolName, args, context, env, startTime);

    default:
      return {
        success: false,
        error: `Unknown capability: ${toolName}`,
      };
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Capability classification
// ─────────────────────────────────────────────────────────────────────────────

type CapabilityLayer = "spine" | "connector" | "a2a";

/**
 * Classify a tool name into its capability layer.
 */
function classifyCapability(toolName: string): CapabilityLayer {
  // Spine-native capabilities (business context)
  const spineCapabilities = [
    "get_account_context",
    "get_work_context",
    "get_entity_360",
    "get_activity",
    "get_decisions",
    "get_kpis",
    "get_signals",
    "get_pending_approvals",
    "get_relationships",
    "get_risks",
    "search_context",
    "propose_action",
    "get_health_summary",
    "get_renewal_status",
    "get_expansion_opportunities",
  ];

  if (spineCapabilities.includes(toolName)) {
    return "spine";
  }

  // A2A capabilities
  const a2aCapabilities = [
    "delegate_to_agent",
    "request_agent_action",
    "get_agent_status",
    "list_agents",
  ];

  if (a2aCapabilities.includes(toolName)) {
    return "a2a";
  }

  // Everything else routes to connector capabilities
  return "connector";
}

// ─────────────────────────────────────────────────────────────────────────────
// Spine-native capabilities
// ─────────────────────────────────────────────────────────────────────────────

async function routeSpineCapability(
  toolName: string,
  args: Record<string, unknown>,
  context: SpineRequestContext,
  env: SpineGatewayEnv,
  startTime: number
): Promise<CapabilityResult> {
  if (!env.SPINE) {
    return {
      success: false,
      error: "Spine service not deployed yet. Deploy integratewise-spine Worker first.",
      metadata: { source: "spine", duration_ms: Date.now() - startTime, cached: false },
    };
  }

  // Build Spine service request
  const spineUrl = buildSpineUrl(toolName, args, env);
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    "x-tenant-id": context.tenantId,
    "x-user-id": context.userId,
    "x-request-id": context.requestId,
  };

  if (context.accountId) {
    headers["x-account-id"] = context.accountId;
  }

  try {
    const response = await env.SPINE.fetch(new Request(spineUrl, {
      method: "GET",
      headers,
    }));

    if (!response.ok) {
      const errorBody = await response.text();
      return {
        success: false,
        error: `Spine returned ${response.status}: ${errorBody}`,
        metadata: {
          source: "spine",
          duration_ms: Date.now() - startTime,
          cached: false,
        },
      };
    }

    const data = await response.json();
    return {
      success: true,
      data,
      metadata: {
        source: "spine",
        duration_ms: Date.now() - startTime,
        cached: false,
      },
    };
  } catch (err) {
    return {
      success: false,
      error: `Spine request failed: ${err}`,
      metadata: {
        source: "spine",
        duration_ms: Date.now() - startTime,
        cached: false,
      },
    };
  }
}

function buildSpineUrl(
  toolName: string,
  args: Record<string, unknown>,
  env: SpineGatewayEnv
): string {
  const baseUrl = env.SPINE_URL ?? "http://spine";

  switch (toolName) {
    case "get_account_context":
      return `${baseUrl}/api/v1/spine/accounts/${args.account_id ?? "current"}/context`;
    case "get_work_context":
      return `${baseUrl}/api/v1/spine/work/${args.work_id ?? "current"}/context`;
    case "get_entity_360":
      return `${baseUrl}/api/v1/spine/entities/${args.entity_id}/360`;
    case "get_activity":
      return `${baseUrl}/api/v1/spine/accounts/${args.account_id ?? "current"}/activity?limit=${args.limit ?? 20}`;
    case "get_decisions":
      return `${baseUrl}/api/v1/spine/accounts/${args.account_id ?? "current"}/decisions`;
    case "get_kpis":
      return `${baseUrl}/api/v1/spine/accounts/${args.account_id ?? "current"}/kpis`;
    case "get_signals":
      return `${baseUrl}/api/v1/spine/accounts/${args.account_id ?? "current"}/signals`;
    case "get_pending_approvals":
      return `${baseUrl}/api/v1/spine/approvals/pending`;
    case "get_relationships":
      return `${baseUrl}/api/v1/spine/entities/${args.entity_id}/relationships`;
    case "get_risks":
      return `${baseUrl}/api/v1/spine/accounts/${args.account_id ?? "current"}/risks`;
    case "search_context":
      return `${baseUrl}/api/v1/spine/search?q=${encodeURIComponent(String(args.query ?? ""))}`;
    case "get_health_summary":
      return `${baseUrl}/api/v1/spine/accounts/${args.account_id ?? "current"}/health`;
    case "get_renewal_status":
      return `${baseUrl}/api/v1/spine/accounts/${args.account_id ?? "current"}/renewals`;
    case "get_expansion_opportunities":
      return `${baseUrl}/api/v1/spine/accounts/${args.account_id ?? "current"}/expansion`;
    default:
      return `${baseUrl}/api/v1/spine/tools/${toolName}`;
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Connector capabilities
// ─────────────────────────────────────────────────────────────────────────────

async function routeConnectorCapability(
  toolName: string,
  args: Record<string, unknown>,
  context: SpineRequestContext,
  env: SpineGatewayEnv,
  startTime: number
): Promise<CapabilityResult> {
  // Check if connector is connected
  const connectorId = extractConnectorFromTool(toolName);
  if (connectorId && !context.connectedConnectors.includes(connectorId)) {
    return {
      success: false,
      error: `Connector ${connectorId} is not connected. Connect through Spine first.`,
      metadata: {
        source: "gateway",
        duration_ms: Date.now() - startTime,
        cached: false,
      },
    };
  }

  // Forward to connector service
  if (!env.CONNECTOR) {
    return {
      success: false,
      error: "Connector service not deployed yet. Deploy integratewise-connector Worker first.",
      metadata: { source: "connector", duration_ms: Date.now() - startTime, cached: false },
    };
  }

  try {
    const connectorUrl = `${env.SPINE_URL ?? "http://spine"}/api/v1/connector/invoke`;
    const response = await env.CONNECTOR.fetch(new Request(connectorUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-tenant-id": context.tenantId,
        "x-user-id": context.userId,
        "x-request-id": context.requestId,
      },
      body: JSON.stringify({
        tool: toolName,
        arguments: args,
        account_id: context.accountId,
      }),
    }));

    if (!response.ok) {
      const errorBody = await response.text();
      return {
        success: false,
        error: `Connector returned ${response.status}: ${errorBody}`,
        metadata: {
          source: "connector",
          duration_ms: Date.now() - startTime,
          cached: false,
        },
      };
    }

    const data = await response.json();
    return {
      success: true,
      data,
      metadata: {
        source: "connector",
        duration_ms: Date.now() - startTime,
        cached: false,
      },
    };
  } catch (err) {
    return {
      success: false,
      error: `Connector request failed: ${err}`,
      metadata: {
        source: "connector",
        duration_ms: Date.now() - startTime,
        cached: false,
      },
    };
  }
}

function extractConnectorFromTool(toolName: string): string | null {
  // Tool names like "salesforce_get_account" → "salesforce"
  const parts = toolName.split("_");
  if (parts.length >= 2) {
    return parts[0];
  }
  return null;
}

// ─────────────────────────────────────────────────────────────────────────────
// A2A capabilities
// ─────────────────────────────────────────────────────────────────────────────

async function routeA2ACapability(
  toolName: string,
  args: Record<string, unknown>,
  context: SpineRequestContext,
  env: SpineGatewayEnv,
  startTime: number
): Promise<CapabilityResult> {
  // Route through Hermes for agent-to-agent communication
  if (!env.HERMES) {
    return {
      success: false,
      error: "Hermes service not deployed yet. Deploy integratewise-hermes Worker first.",
      metadata: { source: "hermes", duration_ms: Date.now() - startTime, cached: false },
    };
  }

  try {
    const hermesUrl = `${env.SPINE_URL ?? "http://spine"}/api/v1/hermes/dispatch`;
    const response = await env.HERMES.fetch(new Request(hermesUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-tenant-id": context.tenantId,
        "x-user-id": context.userId,
        "x-request-id": context.requestId,
      },
      body: JSON.stringify({
        action: toolName,
        arguments: args,
        account_id: context.accountId,
        work_id: context.workId,
      }),
    }));

    if (!response.ok) {
      const errorBody = await response.text();
      return {
        success: false,
        error: `Hermes returned ${response.status}: ${errorBody}`,
        metadata: {
          source: "hermes",
          duration_ms: Date.now() - startTime,
          cached: false,
        },
      };
    }

    const data = await response.json();
    return {
      success: true,
      data,
      metadata: {
        source: "hermes",
        duration_ms: Date.now() - startTime,
        cached: false,
      },
    };
  } catch (err) {
    return {
      success: false,
      error: `Hermes request failed: ${err}`,
      metadata: {
        source: "hermes",
        duration_ms: Date.now() - startTime,
        cached: false,
      },
    };
  }
}
