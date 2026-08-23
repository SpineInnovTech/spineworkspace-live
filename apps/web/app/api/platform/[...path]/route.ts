/**
 * Platform API proxy.
 *
 * Forwards `/api/platform/*` to the Gateway under the caller's *verified* session.
 *
 * Authority rules (AGENTS.md §12):
 *  - Tenant is never read from a request header. A browser cannot name its own
 *    tenant; the Gateway derives it from the verified token.
 *  - There is no fallback service token and no default tenant. An unauthenticated
 *    request fails closed with 401 rather than borrowing an ambient identity.
 */

import { NextRequest, NextResponse } from "next/server";

import { gatewayFetch, GatewayError } from "@/lib/gateway/proxy";

type Method = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

/** Headers a caller must not be able to set on a Gateway-bound request. */
const FORBIDDEN_FORWARD_HEADERS = ["x-tenant-id", "x-user-id", "x-actor-id", "authorization"];

function buildPath(segments: string[] | undefined, search: string): string {
  const pathname = "/" + (segments ?? []).join("/");
  return search ? `${pathname}${search}` : pathname;
}

async function proxy(
  request: NextRequest,
  params: Promise<{ path: string[] }>,
  method: Method
): Promise<NextResponse> {
  const { path } = await params;

  // Reject rather than silently strip: a caller sending these is either probing
  // or relying on behaviour that no longer exists.
  for (const header of FORBIDDEN_FORWARD_HEADERS) {
    if (request.headers.has(header)) {
      return NextResponse.json(
        { error: "Client-supplied identity headers are not accepted", header },
        { status: 400 }
      );
    }
  }

  const body: Record<string, unknown> | undefined =
    method === "GET" || method === "DELETE"
      ? undefined
      : ((await request.json().catch(() => ({}))) as Record<string, unknown>);

  try {
    const data = await gatewayFetch(buildPath(path, request.nextUrl.search), {
      method,
      ...(body === undefined ? {} : { body }),
    });
    return NextResponse.json(data);
  } catch (error) {
    if (error instanceof GatewayError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    console.error("[platform-proxy]", method, error);
    return NextResponse.json({ error: "Platform request failed" }, { status: 502 });
  }
}

export async function GET(request: NextRequest, ctx: { params: Promise<{ path: string[] }> }) {
  return proxy(request, ctx.params, "GET");
}

export async function POST(request: NextRequest, ctx: { params: Promise<{ path: string[] }> }) {
  return proxy(request, ctx.params, "POST");
}

export async function DELETE(request: NextRequest, ctx: { params: Promise<{ path: string[] }> }) {
  return proxy(request, ctx.params, "DELETE");
}
