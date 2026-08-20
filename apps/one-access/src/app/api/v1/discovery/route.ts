/**
 * One Access Discovery API
 *
 * Discovery is owned by the Gateway (`/api/v1/workspace/discovery`),
 * which is the sole projection authority under Architecture §16.7.
 * This endpoint permanently serves fabricated data and is now gone.
 * Clients redirect to the gateway discovery endpoint.
 */

import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  url.pathname = "/workspace/discovery";
  return NextResponse.redirect(url);
}
