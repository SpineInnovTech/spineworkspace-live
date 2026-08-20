/**
 * One Access Connector Authorization API
 *
 * Redirect to console for full connector authorization.
 */

import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  url.pathname = "/connectors/:connectorId/authorization";
  return NextResponse.redirect(url);
}
