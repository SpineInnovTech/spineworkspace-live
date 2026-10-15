/**
 * MCP Pool read evidence — proxies Gateway workbench/mcp-pool (session bearer).
 */

import { NextRequest, NextResponse } from "next/server";
import { bearerFromRequestHeaders } from "@/lib/session";
import { getCorrelationId } from "@/lib/trace";
import { resolveGatewayFetcher } from "@/lib/server/gateway-transport";

export const dynamic = "force-dynamic";

const GATEWAY_URL =
  process.env.IW_GATEWAY_URL ||
  process.env.GATEWAY_URL ||
  process.env.NEXT_PUBLIC_IW_API_URL ||
  "https://gateway.spineworkspace.com";

export async function GET(request: NextRequest) {
  const bearer = bearerFromRequestHeaders(request.headers);
  if (!bearer) {
    return NextResponse.json({ error: "authentication_required" }, { status: 401 });
  }

  try {
    const response = await (await resolveGatewayFetcher())(`${GATEWAY_URL}/api/v1/workbench/mcp-pool`, {
      method: "GET",
      headers: {
        Authorization: bearer,
        "Content-Type": "application/json",
        "x-correlation-id": request.headers.get("x-correlation-id") || getCorrelationId(),
      },
      cache: "no-store",
    });
    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error("[Workbench MCP Pool Proxy] Error:", error);
    return NextResponse.json({ error: "workbench_mcp_pool_unavailable" }, { status: 502 });
  }
}
