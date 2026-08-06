/**
 * REMOVED — this endpoint served fabricated data and is now permanently gone.
 *
 * It previously returned a hardcoded object: fake hosts, two fake connections
 * (`conn_hubspot_001`, `conn_slack_001`) both reported `"connected"`, fake
 * schemas with invented object counts, and a tool list that did not match the
 * certified 19-tool contract (`search_knowledge`, `propose_action` and
 * `signal_list` are not public tools).
 *
 * Three separate stop-ship conditions applied:
 *
 *  - #11 — mock/simulated success reachable in production. Every field was
 *    invented, and a caller could not tell.
 *  - #3  — `tenant_id` was read from a query parameter and defaulted to
 *    `"integratewise-dev"`. Tenant was client-supplied and unverified.
 *  - #8  — it advertised tools outside the certified public contract.
 *
 * Discovery is owned by the Gateway (`/api/v1/workspace/discovery`), which is
 * the sole projection authority under Architecture §16.7. There is no second
 * implementation, and this app does not get one.
 *
 * This file is retained only as a tombstone so the route fails closed rather
 * than 404-ing into an ambiguous "maybe it moved". Delete it once no client
 * calls it.
 */

import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export function GET() {
  return NextResponse.json(
    {
      error: "endpoint_removed",
      detail:
        "This endpoint returned fabricated discovery data and has been removed. " +
        "Discovery is served by the Gateway at /api/v1/workspace/discovery, which " +
        "resolves tenant and actor from a verified session.",
      replacement: "/api/v1/workspace/discovery",
    },
    { status: 410, headers: { "cache-control": "no-store" } }
  );
}
