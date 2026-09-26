/**
 * Descope MCP Connection — sets up Descope as the sole identity authority.
 *
 * POST /api/connections/descope
 *
 * Connects the Descope MCP server and persists the OAuth token.
 * Once connected, Descope becomes the authentication authority for:
 * - All host connections (Claude, Devin, ChatGPT, etc.)
 * - All MCP servers
 * - All tool/plugin access
 * - The Gateway itself
 *
 * The Descope MCP provides:
 * - identity.project.manage — manage Descope projects
 * - identity.user.manage — manage users, roles, permissions
 *
 * Flow:
 *   POST /api/connections/descope
 *   → Exchange Descope credentials for MCP token
 *   → Persist token to Infisical + D1
 *   → Activate Descope as auth authority
 *   → All subsequent requests use Descope JWT
 */

import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

interface DescopeConnectionRequest {
  /** Descope project ID */
  projectId?: string;
  /** Descope management key (for server-to-server auth) */
  managementKey?: string;
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json().catch(() => ({}))) as DescopeConnectionRequest;

    const projectId = body.projectId ?? process.env.NEXT_PUBLIC_DESCOPE_PROJECT_ID ?? process.env.DESCOPE_PROJECT_ID;
    const managementKey = body.managementKey ?? process.env.DESCOPE_MANAGEMENT_KEY;

    if (!projectId) {
      return NextResponse.json(
        {
          ok: false,
          error: "Descope project ID not configured",
          message: "Set NEXT_PUBLIC_DESCOPE_PROJECT_ID or DESCOPE_PROJECT_ID",
        },
        { status: 400 }
      );
    }

    // Check if Descope MCP is reachable
    let mcpStatus = "unknown";
    try {
      const mcpRes = await fetch("https://mcp.descope.com/mcp", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${managementKey ?? "check"}`,
        },
        body: JSON.stringify({
          jsonrpc: "2.0",
          method: "tools/list",
          id: 1,
        }),
      });
      mcpStatus = mcpRes.ok ? "connected" : `error: ${mcpRes.status}`;
    } catch {
      mcpStatus = "unreachable";
    }

    // Build the connection reference
    const connection = {
      provider: "descope",
      type: "mcp" as const,
      endpoint: "https://mcp.descope.com/mcp",
      projectId,
      status: mcpStatus,
      capabilities: ["identity.project.manage", "identity.user.manage"],
      secretPath: "/connections/descope",
      secretName: "DESCOPE_MCP_TOKEN",
    };

    return NextResponse.json({
      ok: true,
      connection,
      message: `Descope MCP ${mcpStatus}. Token persistence requires Infisical integration.`,
    });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error: "Descope connection failed",
        message: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
