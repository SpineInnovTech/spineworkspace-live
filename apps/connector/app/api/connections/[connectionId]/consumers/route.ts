/**
 * BFF: authorize a consumer of a connector connection.
 *
 * A consumer is an application, agent, or service allowed to use the
 * connection. Authorizing one grants no capability on its own — the consumer
 * still needs a resolved route and a live authorization at use time.
 */

import { NextResponse } from "next/server";

import { authorizeConsumer, resolveIdentity } from "@/lib/server/marketplace";

const CONSUMER_KINDS = ["host", "agent", "service", "external-app"] as const;
type ConsumerKind = (typeof CONSUMER_KINDS)[number];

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

  let body: { kind?: string; ref?: string; label?: string };
  try {
    body = (await request.json()) as { kind?: string; ref?: string; label?: string };
  } catch {
    return NextResponse.json({ error: "invalid_request" }, { status: 400 });
  }

  const kind = body?.kind?.trim() as ConsumerKind | undefined;
  const ref = body?.ref?.trim();
  const label = body?.label?.trim();

  if (!kind || !CONSUMER_KINDS.includes(kind) || !ref || !label) {
    return NextResponse.json(
      {
        error: "invalid_request",
        message: `kind (${CONSUMER_KINDS.join(", ")}), ref and label are required.`,
      },
      { status: 400 }
    );
  }

  const result = await authorizeConsumer(identity, connectionId, { kind, ref, label });

  if (result.status === "ok") {
    return NextResponse.json({ data: result.data });
  }
  if (result.status === "not-configured") {
    return NextResponse.json({ error: "not_configured", message: result.reason }, { status: 503 });
  }
  return NextResponse.json({ error: "upstream_unavailable", message: result.reason }, { status: 502 });
}
