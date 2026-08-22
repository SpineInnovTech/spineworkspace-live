import { NextResponse } from "next/server";
import { resolveActor } from "@/lib/server/session";
import { fetchActivities } from "@/lib/server/gateway";

export async function GET() {
  const actor = await resolveActor();
  if (!actor) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const result = await fetchActivities(actor, { limit: 20 });
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }

  return NextResponse.json(result.data);
}
