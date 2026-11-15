import { NextResponse } from "next/server";

/**
 * Legacy brainstorm execute path — QUARANTINED (P0.5 G19).
 * Brainstorming may stage candidates; it may not authorize operational writes.
 */
export async function POST() {
  return NextResponse.json(
    {
      error: "BRAINSTORM_EXECUTE_QUARANTINED",
      message:
        "Direct operational execution from brainstorm analysis is disabled. Create a governed proposal and obtain canonical approval before execution.",
      required_path:
        "candidate → triage → governance → approval/delegation → capability → Hermes",
    },
    { status: 403 }
  );
}
