/**
 * One Access Connected Tools API
 *
 * Redirect to console for connected tool matrix.
 */

import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  url.pathname = "/connected-tool-matrix";
  return NextResponse.redirect(url);
}
