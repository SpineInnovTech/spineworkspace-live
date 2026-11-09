import { NextResponse } from "next/server";

import { gatewayBase } from "@/lib/server/board/upstream";
import { isSameOriginMutation } from "@/lib/server/request-origin";
import { getGatewaySessionCredential, resolveActor } from "@/lib/server/session";

export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "private, no-store", Vary: "Cookie, Authorization" };

/** A short-lived Connect session. Tenant and user are verified again by Gateway. */
export async function POST(request: Request) {
  if (!isSameOriginMutation(request)) {
    return NextResponse.json({ error: "Request origin was rejected." }, { status: 403, headers: NO_STORE });
  }
  const actor = await resolveActor(request);
  if (!actor) return NextResponse.json({ error: "Sign in to connect a provider." }, { status: 401, headers: NO_STORE });
  if (actor.profile === "guest" || actor.via !== "session" || !actor.workspaceId) {
    return NextResponse.json({ error: "Your role cannot connect providers." }, { status: 403, headers: NO_STORE });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400, headers: NO_STORE });
  }
  const connectorId = body && typeof body === "object" && "connectorId" in body
    ? body.connectorId : null;
  if (typeof connectorId !== "string" || !/^[a-z0-9_-]{1,64}$/i.test(connectorId)) {
    return NextResponse.json({ error: "Choose a valid provider." }, { status: 400, headers: NO_STORE });
  }

  if (/^hubspot(?:-marketing)?$/i.test(connectorId)) {
    return NextResponse.json({ error: "Connect HubSpot through your personal connection." }, { status: 409, headers: NO_STORE });
  }

  const base = gatewayBase();
  if (!base) {
    return NextResponse.json({ error: "Gateway is not configured for this deployment." }, { status: 503, headers: NO_STORE });
  }

  const headers = new Headers({ "content-type": "application/json", accept: "application/json" });
  const sessionCredential = await getGatewaySessionCredential();
  const authorization = sessionCredential
    ? `Bearer ${sessionCredential}`
    : request.headers.get("authorization");
  if (!authorization?.startsWith("Bearer ")) {
    return NextResponse.json({ error: "Sign in again to continue." }, { status: 401, headers: NO_STORE });
  }
  headers.set("authorization", authorization);
  // This hint comes from the verified actor. Gateway checks membership again.
  headers.set("x-tenant-id", actor.tenantId);

  try {
    const response = await fetch(`${base}/api/v1/workspace/connectors/nango-session`, {
      method: "POST",
      headers,
      body: JSON.stringify({ connector_id: connectorId }),
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) {
      return NextResponse.json(
        { error: response.status === 401 || response.status === 403
          ? "Gateway did not authorize this connection request."
          : "The provider connection service is unavailable." },
        { status: response.status === 401 || response.status === 403 ? response.status : 502, headers: NO_STORE }
      );
    }
    const payload = await response.json() as { session_token?: unknown; integration_id?: unknown; expires_at?: unknown };
    if (typeof payload.session_token !== "string" || payload.session_token.length === 0) {
      return NextResponse.json({ error: "The provider connection service returned no session." }, { status: 502, headers: NO_STORE });
    }
    return NextResponse.json({
      token: payload.session_token,
      integrationId: typeof payload.integration_id === "string" ? payload.integration_id : connectorId,
      expiresAt: typeof payload.expires_at === "string" ? payload.expires_at : null,
    }, { headers: NO_STORE });
  } catch {
    return NextResponse.json({ error: "The provider connection service could not be reached." }, { status: 502, headers: NO_STORE });
  }
}
