/**
 * Retired Clerk profile webhook. Neon Auth is the product identity authority;
 * legacy Clerk events must not create a second user profile in Supabase.
 */
import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function POST(_request: Request) {
  return NextResponse.json(
    { ok: false, error: "retired_webhook" },
    { status: 410, headers: { "Cache-Control": "no-store" } },
  );
}
