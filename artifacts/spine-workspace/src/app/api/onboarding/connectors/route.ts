import { NextRequest, NextResponse } from "next/server";

import { ONBOARDING_COOKIE, decodeOnboardingState } from "@/lib/onboarding/server-state";
import { traceHeaders } from "@/lib/trace";
import { resolveGatewayFetcher } from "@/lib/server/gateway-transport";

export const runtime = "nodejs";

function gatewayOrigin(): string {
  return (
    process.env.IW_GATEWAY_URL ||
    process.env.GATEWAY_URL ||
    process.env.NEXT_PUBLIC_IW_API_URL ||
    "http://localhost:8786"
  );
}

/**
 * Onboarding connector surfaces — purpose-scoped proxy (D6).
 *
 * The tenant id always comes from the signed onboarding cookie, never from a
 * client-supplied header. Two governed paths:
 *  - GET  → gateway `/api/v1/connectors/catalog` (onboarding discovery catalog)
 *  - POST { connectorId } → gateway `/api/v1/workspace/connectors/nango-session`
 *    (Nango Connect session token for the OAuth widget). The browser never
 *    talks to Nango or the connector service directly.
 */
export async function GET(request: NextRequest) {
  const state = await decodeOnboardingState(request.cookies.get(ONBOARDING_COOKIE)?.value);
  const tenantId = state?.tenantId;
  if (!tenantId) {
    return NextResponse.json(
      { error: "Connect reality after your organization is set up." },
      { status: 409 }
    );
  }

  try {
    const res = await (await resolveGatewayFetcher())(`${gatewayOrigin()}/api/v1/connectors/catalog`, {
      method: "GET",
      headers: {
        "content-type": "application/json",
        "x-tenant-id": tenantId,
        ...traceHeaders("GET"),
      },
    });
    const payload = await res.json().catch(() => ({}));
    return NextResponse.json(payload, { status: res.status });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Catalog unavailable" },
      { status: 502 }
    );
  }
}

interface ConnectSessionBody {
  connectorId?: string;
}

export async function POST(request: NextRequest) {
  const state = await decodeOnboardingState(request.cookies.get(ONBOARDING_COOKIE)?.value);
  const tenantId = state?.tenantId;
  if (!tenantId) {
    return NextResponse.json(
      { error: "Connect reality after your organization is set up." },
      { status: 409 }
    );
  }

  const body: ConnectSessionBody = await request.json().catch(() => ({}) as ConnectSessionBody);
  const connectorId = body.connectorId;
  if (!connectorId || !/^[a-z0-9_-]{1,64}$/i.test(connectorId)) {
    return NextResponse.json({ error: "connectorId is required" }, { status: 400 });
  }

  try {
    const res = await (await resolveGatewayFetcher())(`${gatewayOrigin()}/api/v1/workspace/connectors/nango-session`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-tenant-id": tenantId,
        ...traceHeaders("POST"),
      },
      body: JSON.stringify({ connector_id: connectorId }),
    });
    const payload: {
      token?: string;
      session_token?: string;
      integration_id?: string;
      expires_at?: string;
      error?: string;
    } = await res.json().catch(() => ({}) as { error?: string });
    if (!res.ok) {
      return NextResponse.json(
        { error: payload?.error || "Connect session unavailable" },
        { status: res.status }
      );
    }
    const token = payload.token ?? payload.session_token;
    if (!token) {
      return NextResponse.json(
        { error: "Connect session unavailable — missing token" },
        { status: 502 }
      );
    }
    return NextResponse.json({
      token,
      integration_id: payload.integration_id,
      expires_at: payload.expires_at,
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Connect session unavailable" },
      { status: 502 }
    );
  }
}
