/**
 * Connected Ecosystem — proxies the Gateway's read-only ecosystem evidence
 * (connected providers, host bindings, capability routes) for the
 * authenticated tenant.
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

export async function GET(request: NextRequest) {
  const bearer = bearerFromRequestHeaders(request.headers);
  if (!bearer) {
    return NextResponse.json({ error: "authentication_required" }, { status: 401 });
  }

  try {
    const response = await (await resolveGatewayFetcher())(`${GATEWAY_URL}/api/v1/workbench/connected-ecosystem`, {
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
    console.error("[Connected Ecosystem Proxy] Error:", error);
    return NextResponse.json(
      { error: "connected_ecosystem_unavailable" },
      { status: 502 }
    );
  }
}
