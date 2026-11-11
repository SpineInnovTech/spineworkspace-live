import { NextResponse } from "next/server";

/** Process memory cannot prove provider authorization or revocation. */
export function retiredConnections() {
  return NextResponse.json(
    { error: "legacy_connection_registry_retired", message: "Review current connection evidence in Integration Manager.", manageConnections: "/integrate" },
    { status: 410, headers: { "cache-control": "private, no-store" } }
  );
}
