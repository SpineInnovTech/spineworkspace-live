/**
 * Handoff — thin browser-facing proxy over the Gateway's governed handoff
 * surface (/api/v1/handoff/*).
 *
 * Deliberately narrow: the Workbench may only
 *   POST  /api/handoff/prepare          — submit a Twin-returned prepare_body
 *   POST  /api/handoff/{id}/approve     — approve/reject a write-class package
 *   GET   /api/handoff/pending          — list pending packages
 *   GET   /api/handoff/{id}/state       — follow the handoff state machine
 *
 * Host-actor endpoints (claim, outcome) are NOT exposed to the browser —
 * they belong to the host execution plane, not the human surface.
 *
 * Auth: the caller's session credential (iw_session/DS cookie or explicit
 * Authorization) is forwarded as Bearer. Tenant identity is resolved by the
 * Gateway — never supplied by the browser.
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

const UUID_SEGMENT = /^[0-9a-f-]{36}$/;

function allowedPath(method: string, segments: string[]): string | null {
  const joined = segments.join("/");
  if (method === "POST" && joined === "prepare") return "/prepare";
  if (method === "GET" && joined === "pending") return "/pending";
  if (
    segments.length === 2 &&
    UUID_SEGMENT.test(segments[0]) &&
    ((method === "GET" && segments[1] === "state") ||
      (method === "POST" && segments[1] === "approve"))
  ) {
    return `/${joined}`;
  }
  return null;
}

async function proxy(request: NextRequest, segments: string[]): Promise<NextResponse> {
  const bearer = bearerFromRequestHeaders(request.headers);
  if (!bearer) {
    return NextResponse.json({ error: "authentication_required" }, { status: 401 });
  }
  const path = allowedPath(request.method, segments);
  if (path === null) {
    return NextResponse.json({ error: "unknown handoff endpoint" }, { status: 404 });
  }

  try {
    const response = await (await resolveGatewayFetcher())(`${GATEWAY_URL}/api/v1/handoff${path}`, {
      method: request.method,
      headers: {
        Authorization: bearer,
        "Content-Type": "application/json",
        "x-correlation-id": request.headers.get("x-correlation-id") || getCorrelationId(),
      },
      ...(request.method === "POST" ? { body: await request.text() } : {}),
      cache: "no-store",
    });
    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error("[Handoff Proxy] Error:", error);
    return NextResponse.json({ error: "handoff_unavailable" }, { status: 502 });
  }
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  const { path } = await params;
  return proxy(request, path);
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  const { path } = await params;
  return proxy(request, path);
}
