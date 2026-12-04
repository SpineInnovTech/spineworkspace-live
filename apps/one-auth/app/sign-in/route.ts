import { NextResponse } from "next/server";

import { clerkSignInUrl, resolveDestination } from "@/lib/destinations";
import { signInIssuer } from "@/lib/config";

/**
 * Start sign-in. The requested destination is validated against the registry before it is handed to Clerk, so the
 * value Clerk returns to cannot become an open redirect.
 */
export function GET(request: Request): NextResponse {
  const requested = new URL(request.url).searchParams.get("redirect_url");
  const destination = resolveDestination(requested);
  return NextResponse.redirect(clerkSignInUrl(signInIssuer(), destination), { status: 302 });
}
