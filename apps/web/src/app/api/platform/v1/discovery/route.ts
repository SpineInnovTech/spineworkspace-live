/**
 * REMOVED — this endpoint exposed tenant configuration without authentication.
 *
 * It read `tenant_id` from a query parameter, called `getTenantConfig(tenantId)`
 * and returned that tenant's connectors, tools and agents. There was no session
 * check, no membership check, and no verified principal — any caller could
 * enumerate any tenant by guessing or iterating an ID.
 *
 * Stop-ship conditions:
 *
 *  - #3  — client-provided `tenant_id` trusted without verified server-side
 *    mapping.
 *  - #12 — cross-tenant isolation failure: tenant configuration was readable
 *    across tenant boundaries.
 *
 * It was also a fourth discovery implementation. Discovery is owned by the
 * Gateway (`/api/v1/workspace/discovery`), the sole projection authority under
 * Architecture §16.7, which derives tenant and actor from trusted headers set
 * after session verification — never from the request URL.
 *
 * Retained as a tombstone so the route fails closed. Delete once no client
 * calls it.
 */

import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export function GET() {
  return NextResponse.json(
    {
      error: "endpoint_removed",
      detail:
        "This endpoint accepted an unauthenticated tenant_id query parameter and " +
        "has been removed. Discovery is served by the Gateway at " +
        "/api/v1/workspace/discovery, which resolves tenant and actor from a " +
        "verified session.",
      replacement: "/api/v1/workspace/discovery",
    },
    { status: 410, headers: { "cache-control": "no-store" } }
  );
}
