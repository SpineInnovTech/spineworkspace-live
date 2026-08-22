import { NextResponse } from "next/server";
import { resolveActor } from "@/lib/server/session";
import { fetchWorkbench } from "@/lib/server/gateway";

export async function GET(request: Request) {
  const actor = await resolveActor(request);
  if (!actor) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const result = await fetchWorkbench(actor);
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }

  const workbench = result.data;
  const proposals = (workbench as Record<string, unknown>).proposals ?? [];

  return NextResponse.json({ data: proposals });
}
