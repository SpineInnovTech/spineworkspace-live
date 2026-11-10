/**
 * BFF: revoke a connector connection.
 *
 * Revocation is a real state change in the marketplace service: the
 * authorization is withdrawn, grants are revoked, capability routes are
 * disabled, consumers are revoked, and a projection invalidation is queued.
 * This route only forwards the request — it does not simulate the outcome.
 */

import { NextResponse } from "next/server";

import { resolveIdentity, revokeConnection } from "@/lib/server/marketplace";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ connectionId: string }> }
) {
  const identity = resolveIdentity(request.headers);
  if (!identity) {
    return NextResponse.json(
      { error: "unauthenticated", message: "A verified tenant and actor are required." },
      { status: 401 }
    );
  }

  const { connectionId } = await params;
  if (!connectionId) {
    return NextResponse.json({ error: "connection_id_required" }, { status: 400 });
  }

  let reason = "";
  try {
    const body = (await request.json()) as { reason?: string };
    reason = body?.reason?.trim() ?? "";
  } catch {
    reason = "";
  }
  if (!reason) {
    return NextResponse.json(
      { error: "invalid_request", message: "A revocation reason is required." },
      { status: 400 }
    );
  }

  const result = await revokeConnection(identity, connectionId, reason);

  if (result.status === "ok") {
    return NextResponse.json({
      data: result.data.connection,
      idempotent: result.data.idempotent,
    });
  }
  if (result.status === "not-configured") {
    return NextResponse.json({ error: "not_configured", message: result.reason }, { status: 503 });
  }
  return NextResponse.json({ error: "upstream_unavailable", message: result.reason }, { status: 502 });
}
