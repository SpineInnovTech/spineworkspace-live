/**
 * Session-BFF tool proxy — forwards an allowlisted set of governed MCP-pool
 * tool calls with the session bearer, so browser surfaces never hold pool
 * credentials or call `mcp.spineworkspace.com/tool/*` directly (the client's
 * browser guard). Governance stays inside the pool tool itself.
 */

import { NextRequest, NextResponse } from "next/server";
import { bearerFromRequestHeaders } from "@/lib/session";
import { getCorrelationId } from "@/lib/trace";

export const dynamic = "force-dynamic";

const MCP_POOL_URL =
  process.env.MCP_POOL_URL ||
  process.env.NEXT_PUBLIC_MCP_POOL_URL ||
  "https://mcp.spineworkspace.com";

const ALLOWED_TOOLS = new Set([
  "memory.read",
  "memory.propose",
  "inbox.list",
]);

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ tool: string }> }
) {
  const { tool } = await params;
  if (!ALLOWED_TOOLS.has(tool)) {
    return NextResponse.json({ error: "tool_not_allowed" }, { status: 403 });
  }

  const bearer = bearerFromRequestHeaders(request.headers);
  if (!bearer) {
    return NextResponse.json({ error: "authentication_required" }, { status: 401 });
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }

  try {
    const response = await fetch(`${MCP_POOL_URL}/tool/${tool}`, {
      method: "POST",
      headers: {
        Authorization: bearer,
        "Content-Type": "application/json",
        "x-correlation-id": request.headers.get("x-correlation-id") || getCorrelationId(),
      },
      body: JSON.stringify(payload),
      cache: "no-store",
    });
    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error("[Workbench Tool BFF] Error:", error);
    return NextResponse.json({ error: "tool_call_unavailable" }, { status: 502 });
  }
}
