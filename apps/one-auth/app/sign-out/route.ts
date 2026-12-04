import { NextResponse } from "next/server";

import { resolveDestination } from "@/lib/destinations";
import { SESSION_COOKIE } from "@/lib/config";

/**
 * Sign out of this application.
 *
 * It clears this application's cookie only. Ending the Clerk session itself is a separate call that requires the
 * secret key; until that is wired, a person who signs out here stays signed in at Clerk and will be signed straight
 * back in. That is stated rather than hidden.
 */
export function GET(request: Request): NextResponse {
  const destination = resolveDestination(new URL(request.url).searchParams.get("redirect_url"));
  const response = NextResponse.redirect(destination, { status: 302 });
  response.cookies.set(SESSION_COOKIE, "", { path: "/", maxAge: 0, httpOnly: true, sameSite: "strict", secure: true });
  return response;
}
