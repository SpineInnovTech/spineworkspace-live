/**
 * Retired Descope connection endpoint.
 *
 * The old implementation accepted a management key but only probed an MCP
 * endpoint; it did not persist a connection or establish identity. Keep a
 * deterministic response so old clients cannot mistake it for activation.
 */
import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function POST(_request: Request) {
  return NextResponse.json(
    { ok: false, error: "retired_connection" },
    { status: 410, headers: { "Cache-Control": "no-store" } },
  );
}
