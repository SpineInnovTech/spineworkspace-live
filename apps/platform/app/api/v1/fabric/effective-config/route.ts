/**
 * GET /api/v1/fabric/effective-config
 *
 * Read-only projection of the compiled EffectiveConfig for one lane.
 *
 * The artifact is produced by `pnpm fabric:compile` from the same
 * `compileEffectiveConfig()` output the Gateway boots from, so this route
 * reports runtime provenance rather than recomputing it. Deployment variable
 * values are never included — only their names.
 *
 * Query params:
 *   lane  "test" | "prod" | …  (default: the lane this deployment runs in)
 *
 * Auth: session cookie OR Bearer API key (same as other /api/v1 routes).
 */

import { NextResponse } from "next/server";

import { loadFabricReadModel } from "@/lib/server/fabric";
import { resolveActor } from "@/lib/server/session";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const actor = await resolveActor(request);
  if (!actor) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (actor.profile === "guest") {
    return NextResponse.json(
      { error: "Your profile cannot read configuration provenance" },
      { status: 403 }
    );
  }

  const lane = new URL(request.url).searchParams.get("lane");
  const model = loadFabricReadModel(lane);

  if (model.state === "unavailable") {
    return NextResponse.json(
      { state: "unavailable", notice: model.notice, availableLanes: model.availableLanes },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }

  return NextResponse.json(
    {
      state: "ready",
      lane: model.lane,
      availableLanes: model.availableLanes,
      artifact: model.artifact,
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
