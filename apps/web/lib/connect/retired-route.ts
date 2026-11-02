import { NextResponse } from "next/server";

/**
 * Retired v0 connection endpoints do not translate legacy connector UIDs or
 * callbacks into authority. Start a new flow using the canonical provider key.
 */
export function retiredConnectRoute(replacement: string, message: string) {
  return NextResponse.json({
    error: "legacy_connection_route_retired",
    message,
    replacement,
    manageConnections: "/platform/connector-marketplace",
  }, { status: 410, headers: { "cache-control": "no-store", "referrer-policy": "no-referrer" } });
}
