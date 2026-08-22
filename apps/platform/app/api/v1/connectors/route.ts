import { NextResponse } from "next/server";
import { resolveActor } from "@/lib/server/session";
import { fetchConnectorRegistry } from "@/lib/server/gateway";

export async function GET(request: Request) {
  const actor = await resolveActor(request);
  if (!actor) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const result = await fetchConnectorRegistry(actor);
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }

  return NextResponse.json(result.data);
}
