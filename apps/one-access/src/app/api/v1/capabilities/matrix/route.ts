/**
 * One Access Capability Matrix API
 *
 * Redirect to console for full matrix.
 */

import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  url.pathname = "/capability-matrix";
  return NextResponse.redirect(url);
}
