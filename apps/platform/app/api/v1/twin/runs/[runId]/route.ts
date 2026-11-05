import { NextResponse } from "next/server";

import { resolveActor } from "@/lib/server/session";
import { getTwinRun } from "@/lib/server/twin-runtime";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const NO_STORE = { "Cache-Control": "private, no-store", Vary: "Cookie" } as const;

/**
 * GET — one run, scoped to the caller's tenant.
 *
 * A run id from another tenant resolves to 404, not to a record.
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
  const { run, durability } = await getTwinRun(actor, runId);
  if (!run) {
    return NextResponse.json({ error: "Run not found" }, { status: 404, headers: NO_STORE });
  }

  return NextResponse.json({ run, durability }, { headers: NO_STORE });
}
