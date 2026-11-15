/**
 * One Access Capabilities API
 *
 * Client-facing: simplified capability overview.
 * Full capability matrix is under one-access-console.
 */

import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  // Redirect to console for full capability matrix
  const url = new URL(request.url);
  url.pathname = "/capabilities";
  return NextResponse.redirect(url);
}
