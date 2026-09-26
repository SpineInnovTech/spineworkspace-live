/**
 * Spine MCP Gateway — Capability Discovery
 *
 * Implements progressive capability discovery.
 * External interface is deliberately small.
 * Internal ecosystem can be enormous.
 */

import type { SpineRequestContext } from "./request-context";
import type { SpineGatewayEnv } from "./server";
import { TOOL_CATALOG } from "../tools/dispatch";

export interface MCPTool {
  name: string;
  description: string;
  inputSchema: {
    type: "object";
    properties: Record<string, unknown>;
    required?: string[];
  };
  annotations?: {
    category?: string;
    requiresApproval?: boolean;
    riskLevel?: "low" | "medium" | "high" | "critical";
    [key: string]: unknown;
  };
}

/**
 * Discover available capabilities for this principal.
 *
 * The catalog is the dispatch table: every advertised tool is backed by a
 * real service contract. Tools are never advertised speculatively.
 */
export async function discoverCapabilities(
  _context: SpineRequestContext,
  _env: SpineGatewayEnv
): Promise<MCPTool[]> {
  return [...(TOOL_CATALOG as unknown as MCPTool[])];
}
