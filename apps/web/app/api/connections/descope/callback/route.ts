/** Retired Descope MCP OAuth callback. Old authorization codes are not exchanged. */
import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function GET(_request: Request) {
  return NextResponse.json(
    { ok: false, error: "retired_connection" },
    { status: 410, headers: { "Cache-Control": "no-store" } },
  );
}
