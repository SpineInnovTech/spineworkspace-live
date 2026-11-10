import { NextResponse } from "next/server";

import { resolveActor } from "@/lib/server/session";
import { listConnections } from "@/lib/server/store";

/**
 * Legacy in-process registry. Kept read-only for old model-provider clients.
 * SaaS connection authority is Nango plus the Gateway's owner projections.
 */

export async function GET(request: Request) {
  const actor = await resolveActor(request);
  if (!actor) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  return NextResponse.json({ connections: listConnections(actor.tenantId) });
}

export async function POST(request: Request) {
  const actor = await resolveActor(request);
  if (!actor) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json(
    { error: "This route cannot authorize a provider. Use Integration Manager.", manageConnections: "/integrate" },
    { status: 410 }
  );
}
