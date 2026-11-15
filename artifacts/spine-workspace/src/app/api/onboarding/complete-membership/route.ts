/**
 * Retired membership shortcut. Only the authenticated Gateway workspace flow
 * may create membership; a browser-supplied tenant or role is never authority.
 */
import { NextRequest, NextResponse } from "next/server";
import { bearerFromRequestHeaders } from "@/lib/session";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  if (!bearerFromRequestHeaders(request.headers)) {
    return NextResponse.json(
      { error: "authentication_required" },
      { status: 401, headers: { "cache-control": "no-store" } }
    );
  }
  return NextResponse.json(
    {
      error: "membership_endpoint_retired",
      message: "Continue through workspace onboarding to resolve your membership.",
      next: "/onboarding",
    },
    { status: 410, headers: { "cache-control": "no-store" } }
  );
}
