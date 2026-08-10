import { NextRequest, NextResponse } from "next/server";
import { parseEntryHostname, projectionPath } from "./lib/entry-context";

export function proxy(request: NextRequest) {
  const entry = parseEntryHostname(request.headers.get("host") ?? "");

  if (entry.kind === "invalid") {
    return NextResponse.rewrite(new URL("/404-workspace", request.url));
  }

  if (!entry.projectionHint) return NextResponse.next();

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-projection-id", entry.projectionHint);
  requestHeaders.set("x-department-subdomain", entry.hostname.split(".")[0]);
  if (entry.tenantSlugHint) requestHeaders.set("x-tenant-slug-hint", entry.tenantSlugHint);

  const isRootPath = request.nextUrl.pathname === "/";
  if (isRootPath) {
    return NextResponse.rewrite(new URL(projectionPath(entry.projectionHint), request.url), {
      request: { headers: requestHeaders },
    });
  }

  return NextResponse.next({ request: { headers: requestHeaders } });
}

export const middleware = proxy;

export const config = {
  matcher: ["/((?!_next/static|_next/image|api/|favicon.ico).*)"],
};

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|api/|favicon.ico).*)',
  ],
}
