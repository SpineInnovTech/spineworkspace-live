/**
 * One Access Connectors API
 *
 * Redirect to console for full connector management.
 */

import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  url.pathname = "/connectors";
  return NextResponse.redirect(url);
}
