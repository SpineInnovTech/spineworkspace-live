import { NextResponse, type NextRequest } from "next/server";

import {
  PROJECTION_HINT_HEADER,
  STRIPPED_ENTRY_HEADERS,
  TENANT_SLUG_HINT_HEADER,
  parseEntryHostname,
  projectionLandingPath,
} from "./lib/entry-context";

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
    return NextResponse.next();
  }

  const requestHeaders = new Headers(request.headers);

  for (const header of STRIPPED_ENTRY_HEADERS) requestHeaders.delete(header);

  requestHeaders.set(PROJECTION_HINT_HEADER, entry.projectionHint);
  if (entry.tenantSlugHint) {
    requestHeaders.set(TENANT_SLUG_HINT_HEADER, entry.tenantSlugHint);
  }

  if (request.nextUrl.pathname === "/") {
    const landing = projectionLandingPath(entry.projectionHint);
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
