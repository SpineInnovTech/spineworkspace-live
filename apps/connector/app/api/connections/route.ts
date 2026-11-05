/**
 * BFF: connector connections.
 *
 * Forwards the platform shell's verified identity to the marketplace service.
 * It never mints a session, never defaults a tenant, and never fabricates a
 * connection — an unauthenticated caller gets 401, not sample data.
 */

import { NextResponse } from "next/server";

import {
  connectConnection,
  fetchConnections,
  resolveIdentity,
  type ConnectPayload,
} from "@/lib/server/marketplace";

export async function GET(request: Request) {
  const identity = resolveIdentity(request.headers);
  if (!identity) {
    return NextResponse.json(
      { error: "unauthenticated", message: "A verified tenant and actor are required." },
      { status: 401 }
    );
  }

  const includeRevoked = new URL(request.url).searchParams.get("includeRevoked") === "true";
  const result = await fetchConnections(identity, { includeRevoked });

  if (result.status === "ok") {
    return NextResponse.json({ data: result.data, total: result.data.length });
  }
  if (result.status === "not-configured") {
    return NextResponse.json({ error: "not_configured", message: result.reason }, { status: 503 });
  }
  return NextResponse.json({ error: "upstream_unavailable", message: result.reason }, { status: 502 });
}

export async function POST(request: Request) {
  const identity = resolveIdentity(request.headers);
  if (!identity) {
    return NextResponse.json(
      { error: "unauthenticated", message: "A verified tenant and actor are required." },
      { status: 401 }
    );
  }

  let payload: ConnectPayload;
  try {
    payload = (await request.json()) as ConnectPayload;
  } catch {
    return NextResponse.json({ error: "invalid_request" }, { status: 400 });
  }

  if (!payload?.provider || !payload?.displayName || !payload?.workspaceId || !payload?.transport) {
    return NextResponse.json(
      { error: "invalid_request", message: "provider, displayName, workspaceId and transport are required." },
      { status: 400 }
    );
  }

  const result = await connectConnection(identity, payload);

  if (result.status === "ok") {
    return NextResponse.json(
      { data: result.data.connection, idempotent: result.data.idempotent },
      { status: result.data.idempotent ? 200 : 201 }
    );
  }
  if (result.status === "not-configured") {
    return NextResponse.json({ error: "not_configured", message: result.reason }, { status: 503 });
  }
  return NextResponse.json({ error: "upstream_unavailable", message: result.reason }, { status: 502 });
}
