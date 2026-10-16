import { NextRequest, NextResponse } from "next/server";

/**
 * GET /api/spine/timeline
 *
 * This route is not bound to a Spine timeline read. It returns an empty
 * page rather than invented events. Query filters do not synthesize rows.
 */
export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const limit = Math.min(Number.parseInt(searchParams.get("limit") || "50", 10) || 50, 500);
  const offset = Number.parseInt(searchParams.get("offset") || "0", 10) || 0;

  return NextResponse.json({
    data: [],
    total: 0,
    limit,
    offset,
    hasMore: false,
    source: "unbound",
  });
}

/**
 * POST /api/spine/timeline
 *
 * Timeline writes belong on the governed Spine path. This route does not
 * persist a row or return a fabricated id.
 */
export async function POST() {
  return NextResponse.json(
    { error: "Timeline writes are not bound to Spine." },
    { status: 501 }
  );
}
