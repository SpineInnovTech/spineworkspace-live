/**
 * One Access Connector Detail API
 *
 * Redirect to console for full connector detail.
 */

import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  url.pathname = "/connectors/:connectorId";
  return NextResponse.redirect(url);
}
