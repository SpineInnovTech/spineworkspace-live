import { type NextRequest, NextResponse } from "next/server";

/**
 * Retired with ../connect/route.ts: no Spine-owned OAuth token exchange.
 * The web app holds no provider client secrets (FI-02 / INV-38-7).
 */
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ provider: string }> }
) {
  const { provider } = await params;
  return NextResponse.json(
    {
      error: "own_connections_retired",
      provider,
      detail:
        "SpineWorkspace does not exchange OAuth codes for its own tool tokens. Use a host-delegated or managed connection.",
    },
    { status: 410 }
  );
}
