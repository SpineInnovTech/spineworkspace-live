/**
 * Memory read BFF — proxies the governed `memory.read` tool with the session
 * bearer so browser surfaces never call the MCP pool directly (canon: tools
 * resolve through the gateway/pool, never raw credentials in the browser).
 */

import { NextRequest, NextResponse } from "next/server";
import { bearerFromRequestHeaders } from "@/lib/session";
import { getCorrelationId } from "@/lib/trace";

export const dynamic = "force-dynamic";

const MCP_POOL_URL =
  process.env.MCP_POOL_URL ||
  process.env.NEXT_PUBLIC_MCP_POOL_URL ||
  "https://mcp.spineworkspace.com";

export async function POST(request: NextRequest) {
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
    const response = await fetch(`${MCP_POOL_URL}/tool/memory.read`, {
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
    console.error("[Memory Read BFF] Error:", error);
    return NextResponse.json({ error: "memory_read_unavailable" }, { status: 502 });
  }
}
