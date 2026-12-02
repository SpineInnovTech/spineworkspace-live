import { NextResponse } from "next/server";

/**
 * Clerk returns here after sign-in.
 *
 * Deliberately not implemented as a session mint. Minting a session means verifying the Clerk token against the
 * instance JWKS and then issuing an application-scoped cookie through `@spineworkspace/session`; until that
 * verification runs here, accepting the callback would create a session nobody checked. The route refuses instead of
 * setting a cookie it cannot justify.
 */
export function GET(request: Request): NextResponse {
  const url = new URL(request.url);
  return NextResponse.json(
    {
      error: "not_implemented",
      detail:
        "Clerk token verification and session minting are not wired here. No cookie was set. See docs/one-auth.md.",
      receivedAt: new Date().toISOString(),
      hasToken: url.searchParams.has("__clerk_ticket") || url.searchParams.has("token"),
    },
    { status: 501 },
  );
}
