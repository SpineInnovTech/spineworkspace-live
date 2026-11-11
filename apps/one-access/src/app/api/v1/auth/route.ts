import { NextResponse } from "next/server";

/** Legacy mock identity endpoint. Only the workspace identity owner can sign users in. */
function retiredIdentityResponse() {
  return NextResponse.json(
    {
      error: "legacy_auth_retired",
      message: "Use the workspace sign-in or account creation page.",
      authenticated: false,
    },
    { status: 410, headers: { "Cache-Control": "no-store, max-age=0" } },
  );
}

export function GET(_request: Request) {
  return retiredIdentityResponse();
}

export function POST(_request: Request) {
  return retiredIdentityResponse();
}
