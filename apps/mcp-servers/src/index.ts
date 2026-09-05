/**
 * Spine MCP Gateway — Main Entry Point
 *
 * Single public endpoint: https://mcp.spineworkspace.com/mcp
 *
 * Architecture:
 *   Spine MCP Gateway
 *     ├── Spine-native capabilities (business context)
 *     ├── Connector capabilities (internal adapters)
 *     └── A2A capabilities (agent-to-agent)
 *
 * Migration: Existing handlers are preserved as connector adapters.
 * They are NOT exposed directly. The gateway routes to them.
 */

import { handleMCPRequest } from "./gateway/server";
import type { SpineGatewayEnv } from "./gateway/server";

export default {
  async fetch(request: Request, env: SpineGatewayEnv, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);
    const pathname = url.pathname;

    // ─── Health check (always available) ───
    if (pathname === "/health" || pathname === "/") {
      return new Response(
        JSON.stringify({
          status: "healthy",
          service: "spine-mcp-gateway",
          version: "2.0.0",
          endpoint: "https://mcp.spineworkspace.com/mcp",
          capabilities: {
            spine: "Business context, KPIs, signals, decisions, relationships",
            connectors: "Connected source systems",
            a2a: "Agent-to-agent delegation",
            governance: "Proposal approval/rejection",
          },
          timestamp: new Date().toISOString(),
        }),
        {
          headers: { "Content-Type": "application/json" },
        }
      );
    }

    // ─── MCP protocol endpoint ───
    if (pathname === "/mcp" || pathname.startsWith("/mcp/")) {
      return await handleMCPRequest(request, env);
    }

    // ─── Legacy routes (backward compatibility during migration) ───
    // These will be deprecated once all clients migrate to /mcp
    if (pathname.startsWith("/claude/") ||
        pathname.startsWith("/openai/") ||
        pathname.startsWith("/github/") ||
        pathname.startsWith("/slack/") ||
        pathname.startsWith("/postgres/") ||
        pathname.startsWith("/brave-search/") ||
        pathname.startsWith("/playwright/") ||
        pathname.startsWith("/sentry/") ||
        pathname.startsWith("/grafana/") ||
        pathname === "/registry") {

      console.warn(`[MCP Gateway] Legacy route accessed: ${pathname}. Migrate to /mcp`);

      // Forward to the gateway with legacy path context
      const mcpRequest = new Request(`${url.origin}/mcp${pathname}`, {
        method: request.method,
        headers: request.headers,
        body: request.body,
      });

      return await handleMCPRequest(mcpRequest, env);
    }

    // ─── 404 ───
    return new Response(
      JSON.stringify({
        error: "not_found",
        message: "Use https://mcp.spineworkspace.com/mcp for MCP protocol",
        documentation: "https://docs.spineworkspace.com/mcp",
      }),
      {
        status: 404,
        headers: { "Content-Type": "application/json" },
      }
    );
  },

  /**
   * Queue handler for async MCP processing.
   */
  async queue(batch: MessageBatch<{ id: string; type: string; payload: unknown }>, env: SpineGatewayEnv): Promise<void> {
    for (const message of batch.messages) {
      console.log(`[MCP Gateway] Processing queue message: ${message.body.id}`);
      // Process async MCP requests (e.g., long-running tool calls)
    }
  },
};
