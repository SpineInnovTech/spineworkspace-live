/**
 * Canvas Realtime SSE Stream
 *
 * Provides a low-latency, firewall-friendly Server-Sent Events stream
 * for live telemetry, signal ingestion, connector sync updates, and Twin proposals.
 */

import { NextRequest } from "next/server";
import { GatewayError, getTenantId } from "@/lib/gateway/proxy";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  let tenantId = "";
  try {
    tenantId = await getTenantId();
  } catch (e) {
    const status = e instanceof GatewayError ? e.status : 403;
    return new Response(
      JSON.stringify({
        error: e instanceof GatewayError ? e.message : "No tenant context",
        code: status === 401 ? "UNAUTHENTICATED" : "TENANT_REQUIRED",
      }),
      { status, headers: { "Content-Type": "application/json" } }
    );
  }
  const domain = request.nextUrl.searchParams.get("domain") || "general";

  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    start(controller) {
      // 1. Send initial connection confirmation
      const initPayload = JSON.stringify({
        status: "connected",
        tenantId,
        domain,
        timestamp: new Date().toISOString(),
        streamProtocol: "SSE/v1",
      });
      controller.enqueue(encoder.encode(`event: init\ndata: ${initPayload}\n\n`));

      // 2. Periodic heartbeat ping (every 15s)
      const heartbeatInterval = setInterval(() => {
        try {
          const pingPayload = JSON.stringify({
            ts: Date.now(),
            healthy: true,
          });
          controller.enqueue(encoder.encode(`event: ping\ndata: ${pingPayload}\n\n`));
        } catch {
          clearInterval(heartbeatInterval);
        }
      }, 15000);

      // 3. Clean up on client disconnect
      request.signal.addEventListener("abort", () => {
        clearInterval(heartbeatInterval);
        try {
          controller.close();
        } catch { /* noop */ }
      });
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no", // Disable buffering in NGINX / Cloudflare
    },
  });
}
