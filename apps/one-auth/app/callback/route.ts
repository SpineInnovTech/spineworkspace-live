import { NextResponse } from "next/server";

import { completeSignIn } from "@/lib/complete-sign-in";
import { resolveActor } from "@/lib/gateway";
import { sessionCodec, SESSION_COOKIE } from "@/lib/session";

/**
 * Clerk returns here after sign-in.
 *
 * The credential is read from the provider cookie or the one-time query parameter, exchanged for an actor at the
 * Gateway, and only then turned into an application-scoped session. A refusal returns no cookie and a status that says
 * which refusal it was - never a session that nobody verified.
 */
export const dynamic = "force-dynamic";

export async function GET(request: Request): Promise<NextResponse> {
  const url = new URL(request.url);
  const token =
    request.headers.get("cookie")?.match(/(?:^|;\s*)__session=([^;]+)/)?.[1] ??
    url.searchParams.get("token") ??
    null;

  let codec;
  try {
    codec = sessionCodec();
  } catch {
    return NextResponse.json({ error: "session_unconfigured" }, { status: 500 });
  }

  const outcome = await completeSignIn({
    token,
    requestedDestination: url.searchParams.get("redirect_url"),
    cookieName: SESSION_COOKIE,
    codec,
    resolveActor: (value) => resolveActor(value),
  });

  if (outcome.kind !== "established") {
    return NextResponse.json({ error: outcome.kind, reason: outcome.reason }, { status: outcome.status });
  }

  // The redirect drops the credential from the URL: it stays in the cookie-bound session, never in a location bar.
  const response = NextResponse.redirect(outcome.redirectTo, { status: 302 });
  response.cookies.set(outcome.cookie.name, outcome.cookie.value, outcome.cookie.options as never);
  return response;
}
