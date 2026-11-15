/**
 * One Access Marketplace API
 *
 * Redirect to console for full marketplace.
 */

import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  url.pathname = "/marketplace";
  return NextResponse.redirect(url);
}
