/**
 * Spine MCP Gateway — Capability Router
 *
 * Every advertised tool resolves to a real backing-service contract through
 * the dispatch table (`../tools/dispatch`). There is no second routing layer.
 *
 * The earlier layered router (Spine-native account/work/KPI tools, connector
 * `/api/v1/connector/invoke`, A2A `/api/v1/hermes/dispatch`, governance
 * `/api/v1/govern/proposals/:decision`) targeted routes that no backing
 * service implements. Every call 404'd while the tools were advertised as
 * available. They were removed on 2026-09-26: a discoverable but dead
 * capability is worse than an absent one.
 *
 * Governance decisions (approve / reject) are not a host capability. Hosts
 * propose through `prepare_action`. Humans decide through the Workbench.
 */

import type { SpineRequestContext } from "./request-context";
import type { SpineGatewayEnv } from "./server";
import { DISPATCHED_TOOLS, dispatchTool } from "../tools/dispatch";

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
 * Route a tool call to its dispatched backing-service contract.
 * Unknown or retired tool names fail closed.
 */
export async function routeCapability(
  toolName: string,
  args: Record<string, unknown>,
  context: SpineRequestContext,
  env: SpineGatewayEnv
): Promise<CapabilityResult> {
  const startTime = Date.now();

  if (!DISPATCHED_TOOLS.has(toolName)) {
    return {
      success: false,
      error: `Unknown capability: ${toolName}`,
      metadata: { source: "router", duration_ms: Date.now() - startTime, cached: false },
    };
  }

  const result = await dispatchTool(toolName, args, context, env);
  return {
    success: !result.error,
    data: result,
    error: typeof result.error === "string" ? result.error : undefined,
    metadata: { source: "tools", duration_ms: Date.now() - startTime, cached: false },
  };
}
