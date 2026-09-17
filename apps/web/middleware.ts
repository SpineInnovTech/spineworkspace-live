/**
 * Workspace middleware — resolves the browser entry hostname into a
 * non-authoritative projection hint and attaches it as a request header
 * for the workspace layout.
 *
 * Security: strips client-supplied entry-context headers to prevent
 * spoofing. Only the middleware (or an upstream proxy with the same
 * grammar) may set `x-iw-projection-hint` and `x-iw-tenant-slug-hint`.
 *
 * The hostname requests context; it never grants context. Tenant identity,
 * user identity, role, department authorization, and workspace authority
 * are resolved server-side by OneAuth and the Gateway.
 */

import { NextResponse, type NextRequest } from "next/server";

import {
  resolveSubdomainFromHost,
  PROJECTION_HINT_HEADER,
  TENANT_SLUG_HINT_HEADER,
} from "@/lib/workspace/subdomain";
import { STRIPPED_ENTRY_HEADERS } from "@/lib/entry-context";

export function middleware(request: NextRequest) {
  const hostname = request.headers.get("host") ?? "";

  // Always strip client-supplied entry-context headers to prevent spoofing.
  // Only this middleware (or an upstream proxy with the same grammar) may
  // set these headers.
  const requestHeaders = new Headers(request.headers);
  for (const header of STRIPPED_ENTRY_HEADERS) {
    requestHeaders.delete(header);
  }

  const resolution = resolveSubdomainFromHost(hostname);

  if (resolution.projectionHint) {
    requestHeaders.set(PROJECTION_HINT_HEADER, resolution.projectionHint);
  }
  if (resolution.tenantSlugHint) {
    requestHeaders.set(TENANT_SLUG_HINT_HEADER, resolution.tenantSlugHint);
  }

  return NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });
}

/**
 * Run on all routes except static assets, API routes, and Next.js internals.
 * Auth routes are excluded — they do not consume projection hints.
 */
export const config = {
  matcher: [
    /*
     * Match all paths except:
     * - /api (API routes)
     * - /_next/static (static files)
     * - /_next/image (image optimization)
     * - /auth (auth routes — login, sign-up, error)
     * - /_well-known (well-known endpoints)
     * - favicon.ico, robots.txt, etc.
     */
    "/((?!api|_next/static|_next/image|auth|\\.well-known|favicon\\.ico|robots\\.txt).*)",
  ],
};
