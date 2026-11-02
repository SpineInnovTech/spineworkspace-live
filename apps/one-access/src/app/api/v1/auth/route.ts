import { NextResponse, type NextRequest } from "next/server";

function unavailable() {
  return NextResponse.json(
    {
      error: "legacy_auth_unavailable",
      message: "Use the main SpineWorkspace sign-in.",
    },
    { status: 503, headers: { "Cache-Control": "no-store" } },
  );
}

export async function GET(_request: NextRequest) {
  return unavailable();
}

export async function POST(_request: NextRequest) {
  return unavailable();
}
