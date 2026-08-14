import { NextResponse, type NextRequest } from "next/server";

import {
  PROJECTION_HINT_HEADER,
  STRIPPED_ENTRY_HEADERS,
  TENANT_SLUG_HINT_HEADER,
  parseEntryHostname,
  projectionLandingPath,
} from "./lib/entry-context";

/**
 * Entry proxy — hostname becomes a landing hint, never authority.
 *
 * This runs before any authenticated work. It deliberately performs no
 * authentication, no tenant resolution and no authorization: identity comes
 * from OneAuth and tenant/workspace/grant authority comes from the Gateway.
 * Everything derived here is a request, not a decision.
 */
export function proxy(request: NextRequest) {
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host") ?? "";

  const entry = parseEntryHostname(host);

  if (entry.kind === "invalid") {
    const target = request.nextUrl.clone();
    target.pathname = "/404-workspace";
    target.search = "";
    target.searchParams.set("reason", "invalid-host");
    return NextResponse.rewrite(target);
  }

  if (!entry.projectionHint) {
    // Canonical and preview hosts land on normal routing with no hint.
    return NextResponse.next();
  }

  const requestHeaders = new Headers(request.headers);

  // Strip caller-supplied values so a client cannot forge a hostname-derived hint.
  for (const header of STRIPPED_ENTRY_HEADERS) requestHeaders.delete(header);

  requestHeaders.set(PROJECTION_HINT_HEADER, entry.projectionHint);
  if (entry.tenantSlugHint) {
    requestHeaders.set(TENANT_SLUG_HINT_HEADER, entry.tenantSlugHint);
  }

  // Only a root landing is rewritten. Deep links keep the route they asked for.
  if (request.nextUrl.pathname === "/") {
    const landing = projectionLandingPath(entry.projectionHint as any);
    if (landing) {
      const target = request.nextUrl.clone();
      target.pathname = landing;
      return NextResponse.rewrite(target, { request: { headers: requestHeaders } });
    }
  }

  return NextResponse.next({ request: { headers: requestHeaders } });
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|api/|favicon.ico).*)"],
};
