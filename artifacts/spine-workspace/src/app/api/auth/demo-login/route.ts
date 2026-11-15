/**
 * Demo Login — DECOMMISSIONED.
 *
 * Descope is the sole identity authority for SpineWorkspace.
 * Demo and mock authentication endpoints have been decommissioned and fail closed unconditionally.
 */

import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST() {
  return NextResponse.json(
    {
      error: "mock_auth_decommissioned",
      message: "Demo login is decommissioned. Real Descope authentication is required.",
    },
    { status: 403 }
  );
}

export async function GET() {
  return NextResponse.json(
    {
      error: "mock_auth_decommissioned",
      message: "Demo login is decommissioned. Real Descope authentication is required.",
    },
    { status: 403 }
  );
}
