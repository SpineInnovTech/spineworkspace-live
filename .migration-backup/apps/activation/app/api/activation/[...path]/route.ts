import { NextRequest, NextResponse } from "next/server";
import { gatewayFetch } from "../../../../lib/gateway";

/**
 * Thin forwarder for activation run operations.
 *
 * This route holds no business logic and no state: it promotes the caller's
 * session to a Bearer token and forwards to the Gateway, which owns the run
 * state machine, the tenant scope and the authorization decision. The path
 * allowlist below is the complete set of operations the activation surface
 * exposes — anything else is refused here rather than forwarded.
 */

export const dynamic = "force-dynamic";

function isAllowed(method: string, segments: string[]): boolean {
  if (segments[0] !== "runs") return false;
  if (segments.length === 1) return method === "GET" || method === "POST";
  if (segments.length === 2) return method === "GET";
  if (segments.length === 3) {
    return method === "POST" && (segments[2] === "resume" || segments[2] === "rollback");
  }
  if (segments.length === 4) return method === "POST" && segments[2] === "steps";
  return false;
}

async function forward(request: NextRequest, segments: string[]) {
  if (!isAllowed(request.method, segments)) {
    return NextResponse.json({ error: "activation_route_not_allowed" }, { status: 405 });
  }

  const body =
    request.method === "POST" ? await request.json().catch(() => ({})) : undefined;

  const result = await gatewayFetch<Record<string, unknown>>(
    `/api/v1/activation/${segments.map(encodeURIComponent).join("/")}`,
    { method: request.method, body, incoming: request.headers }
  );

  if (!result.ok) {
    return NextResponse.json(
      { error: result.error, retryable: result.retryable },
      { status: result.status }
    );
  }
  return NextResponse.json(result.data, { status: result.status });
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  const { path } = await params;
  return forward(request, path ?? []);
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  const { path } = await params;
  return forward(request, path ?? []);
}
