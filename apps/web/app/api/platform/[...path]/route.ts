/**
 * Platform API Proxy
 * Forwards requests to the SpineWorkspace Gateway with the caller's session
 * credential. The browser never supplies tenant identity — the Gateway
 * resolves principal + tenant from the bearer (Descope session JWT via
 * iw_session/DS cookie, or an explicit Authorization header).
 */

import { NextRequest, NextResponse } from "next/server";
import { bearerFromRequestHeaders } from "@/lib/session";
import { resolveGatewayFetcher } from "@/lib/server/gateway-transport";
import { defaultGatewayOrigin } from "@/lib/gateway/default-origin";

const GATEWAY_URL =
  process.env.IW_GATEWAY_URL ||
  process.env.GATEWAY_URL ||
  process.env.NEXT_PUBLIC_IW_API_URL ||
  process.env.NEXT_PUBLIC_GATEWAY_URL || defaultGatewayOrigin();

function gatewayUrl(request: NextRequest, path: string[] | undefined): string {
  const url = new URL("/" + (path || []).join("/"), GATEWAY_URL);
  url.search = request.nextUrl.search;
  return url.toString();
}

function forwardedHeaders(request: NextRequest): Headers | null {
  const bearer = bearerFromRequestHeaders(request.headers);
  if (!bearer) return null;
  const headers = new Headers({
    Authorization: bearer,
    "Content-Type": "application/json",
  });
  const correlationId = request.headers.get("x-correlation-id");
  if (correlationId) headers.set("x-correlation-id", correlationId);
  return headers;
}

const UNAUTHENTICATED = NextResponse.json(
  { error: "authentication_required" },
  { status: 401 }
);

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  const headers = forwardedHeaders(request);
  if (!headers) return UNAUTHENTICATED;
  try {
    const { path } = await params;
    const response = await (await resolveGatewayFetcher())(gatewayUrl(request, path), { method: "GET", headers });
    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error("[Platform Proxy GET] Error:", error);
    return NextResponse.json({ error: "Platform request failed" }, { status: 500 });
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  const headers = forwardedHeaders(request);
  if (!headers) return UNAUTHENTICATED;
  try {
    const { path } = await params;
    const body = await request.json().catch(() => ({}));
    const response = await (await resolveGatewayFetcher())(gatewayUrl(request, path), {
      method: "POST",
      headers,
      body: JSON.stringify(body),
    });
    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error("[Platform Proxy POST] Error:", error);
    return NextResponse.json({ error: "Platform request failed" }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  const headers = forwardedHeaders(request);
  if (!headers) return UNAUTHENTICATED;
  try {
    const { path } = await params;
    const response = await (await resolveGatewayFetcher())(gatewayUrl(request, path), { method: "DELETE", headers });
    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error("[Platform Proxy DELETE] Error:", error);
    return NextResponse.json({ error: "Platform request failed" }, { status: 500 });
  }
}
