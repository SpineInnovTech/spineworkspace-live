import { NextResponse } from "next/server";

import { resolveActor } from "@/lib/server/session";
import { getTwinRun } from "@/lib/server/twin-runtime";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const NO_STORE = { "Cache-Control": "private, no-store", Vary: "Cookie, Authorization" } as const;
const RUN_ID = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;

/**
 * GET — one run in the caller's verified principal and workspace scope.
 *
 * A run outside that scope resolves to 404.
 */
export async function GET(
  request: Request,
  context: { params: Promise<{ runId: string }> }
) {
  const actor = await resolveActor(request);
  if (!actor) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401, headers: NO_STORE });
  }

  const { runId } = await context.params;
  if (!RUN_ID.test(runId)) {
    return NextResponse.json({ error: "Run not found" }, { status: 404, headers: NO_STORE });
  }

  try {
    const { run, durability } = await getTwinRun(actor, runId.toLowerCase());
    if (!run) {
      return NextResponse.json({ error: "Run not found" }, { status: 404, headers: NO_STORE });
    }
    return NextResponse.json({ run, durability }, { headers: NO_STORE });
  } catch {
    return NextResponse.json({ error: "Run history unavailable" }, { status: 503, headers: NO_STORE });
  }
}
