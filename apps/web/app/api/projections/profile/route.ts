import { selectedTenantHint } from "@/lib/auth/tenant-selection";
/**
 * Projection profile BFF — GET /api/projections/profile
 *
 * AGENTS.md §12: the browser never calls the Gateway directly for data. The
 * Gateway authenticates with `Authorization` only (it reads no cookies), and
 * the Descope `DS` / platform `iw_session` cookies are host-only on the web
 * origin, so a direct browser call can never carry the principal. This route
 * promotes the session cookie to a Bearer and forwards the request verbatim.
 *
 * Forwarded: the query string (view / projection / domain), the proxy-set
 * `x-spine-domain` annotation (spoofed copies are stripped in proxy.ts), and
 * the correlation id. The Gateway's status and body pass through unchanged —
 * including 403 DOMAIN_NOT_PERMITTED, which the shell maps to Base Work.
 */

import { NextRequest, NextResponse } from "next/server";
import { DOMAIN_REQUEST_HEADER } from "@spineworkspace/workbench-config";

import { bearerFromRequestHeaders } from "@/lib/session";

export const dynamic = "force-dynamic";

function gatewayOrigin(): string | null {
  const configured =
    process.env.IW_GATEWAY_URL || process.env.GATEWAY_URL || process.env.NEXT_PUBLIC_GATEWAY_URL || "";
  try {
    const url = new URL(configured);
    if (url.username || url.password) return null;
    if (url.protocol !== "https:" && url.hostname !== "localhost" && url.hostname !== "127.0.0.1") {
      return null;
    }
    return url.origin;
  } catch {
    return null;
  }
}

export async function GET(request: NextRequest) {
  const origin = gatewayOrigin();
  if (!origin) {
    return NextResponse.json({ error: "GATEWAY_NOT_CONFIGURED" }, { status: 503 });
  }
  const bearer = bearerFromRequestHeaders(request.headers);
  if (!bearer) {
    return NextResponse.json({ error: "UNAUTHENTICATED" }, { status: 401 });
  }

  const target = new URL("/api/v1/projections/profile", origin);
  target.search = request.nextUrl.search;

  const headers = new Headers({ authorization: bearer, accept: "application/json" });
  const selectedTenant = await selectedTenantHint(request.headers, bearer);
  if (selectedTenant) headers.set("x-tenant-id", selectedTenant);
  const correlation = request.headers.get("x-correlation-id");
  if (correlation) headers.set("x-correlation-id", correlation);
  const requestedDomain = request.headers.get(DOMAIN_REQUEST_HEADER);
  if (requestedDomain) headers.set(DOMAIN_REQUEST_HEADER, requestedDomain);

  let upstream: Response;
  try {
    upstream = await fetch(target, { headers, cache: "no-store" });
  } catch {
    return NextResponse.json({ error: "GATEWAY_UNAVAILABLE" }, { status: 502 });
  }
  const body = await upstream.text();
  return new NextResponse(body, {
    status: upstream.status,
    headers: {
      "content-type": upstream.headers.get("content-type") ?? "application/json",
      "cache-control": "no-store",
    },
  });
}
