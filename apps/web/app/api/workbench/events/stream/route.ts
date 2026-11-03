/**
 * Workbench SSE Events Stream (E2E-G08)
 *
 * Proxies the Gateway's real-time invalidation stream for work, KPI, and signal updates.
 */

import { NextRequest, NextResponse } from "next/server";
import { bearerFromRequestHeaders } from "@/lib/session";
import { getCorrelationId } from "@/lib/trace";
import { resolveGatewayFetcher } from "@/lib/server/gateway-transport";
import { defaultGatewayOrigin } from "@/lib/gateway/default-origin";

export const dynamic = "force-dynamic";

const GATEWAY_URL =
  process.env.IW_GATEWAY_URL ||
  process.env.GATEWAY_URL ||
  process.env.NEXT_PUBLIC_IW_API_URL || defaultGatewayOrigin();

export async function GET(request: NextRequest) {
  const bearer = bearerFromRequestHeaders(request.headers);
  if (!bearer) {
    return NextResponse.json({ error: "authentication_required" }, { status: 401 });
  }

  try {
    const response = await (await resolveGatewayFetcher())(`${GATEWAY_URL}/api/v1/workbench/events/stream`, {
      method: "GET",
      headers: {
        Authorization: bearer,
        Accept: "text/event-stream",
        "x-correlation-id": request.headers.get("x-correlation-id") || getCorrelationId(),
      },
      cache: "no-store",
      signal: request.signal,
    });

    if (!response.ok || !response.body || !response.headers.get("content-type")?.toLowerCase().startsWith("text/event-stream")) {
      return NextResponse.json(
        { error: "workbench_stream_unavailable" },
        { status: response.ok ? 502 : response.status }
      );
    }

    return new Response(response.body, {
      status: 200,
      headers: {
        "Content-Type": "text/event-stream; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
        Connection: "keep-alive",
      },
    });
  } catch (error) {
    console.error("[Workbench Events Stream Proxy] Error:", error);
    return NextResponse.json(
      { error: "workbench_stream_error" },
      { status: 502 }
    );
  }
}
