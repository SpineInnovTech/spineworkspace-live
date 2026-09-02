/**
 * One Access Spine API
 *
 * Spine semantic model is under one-access-console and the Gateway.
 * Clients use the gateway spine endpoint.
 */

import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  url.pathname = "/api/v1/workspace/discovery";
  return NextResponse.redirect(url);
}
