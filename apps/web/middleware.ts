import { NextRequest, NextResponse } from "next/server";

import { ONBOARDING_COOKIE, decodeOnboardingState } from "@/lib/onboarding/server-state";

/**
 * Onboarding route guard (D3).
 *
 * No one lands in an empty box: authenticated navigation into work surfaces
 * requires completed onboarding. The signed onboarding cookie is the
 * edge-readable projection of the durable tenants-service state — missing or
 * tampered cookie means incomplete (fail-closed).
 *
 * Guarded: (workspace), /app, /workspace, /inbox, /platform.
 * Exempt: /onboarding, /api, _next, static assets, marketing/auth surfaces.
 */

const GUARDED_PREFIXES = [
  "/workspace",
  "/inbox",
  "/app",
  "/platform",
];

// (workspace) is a route group — it does not appear in the URL, so its pages
// are the root-level work routes not matched by other prefixes. We guard the
// known work surfaces explicitly instead.
const PUBLIC_ROOT_PATHS = new Set(["/", "/onboarding"]);

function isGuarded(pathname: string): boolean {
  if (PUBLIC_ROOT_PATHS.has(pathname)) return false;
  if (
    pathname.startsWith("/api") ||
    pathname.startsWith("/_next") ||
    pathname.startsWith("/favicon") ||
    pathname.startsWith("/docs")
  ) {
    return false;
  }
  // Static-ish assets
  if (/\.(ico|png|jpg|jpeg|svg|webp|css|js|map|txt|xml|woff2?)$/.test(pathname)) return false;
  return GUARDED_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
}

export async function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  if (!isGuarded(pathname)) {
    return NextResponse.next();
  }

  const state = await decodeOnboardingState(request.cookies.get(ONBOARDING_COOKIE)?.value);

  if (!state || !state.completed) {
    const url = request.nextUrl.clone();
    url.pathname = "/onboarding";
    url.search = pathname === "/" ? "" : `?next=${encodeURIComponent(pathname + search)}`;
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    // Everything except Next internals and static assets; the guard logic
    // applies the public-path exemptions above.
    "/((?!_next/static|_next/image|favicon.ico).*)",
  ],
};
