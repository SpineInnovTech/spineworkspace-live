import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * Session-based middleware — checks for `iw_session` cookie set by the
 * client after successful Descope authentication.
 *
 * Public routes bypass the check; all other routes require the cookie.
 */

const PUBLIC_PATHS = [
  "/",
  "/login",
  "/signup",
  "/onboarding",
  "/landing",
];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // API routes are always public (auth is handled client-side)
  if (pathname.startsWith("/api/")) {
    return NextResponse.next();
  }

  // Static assets, Next internals
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/favicon") ||
    pathname.match(/\.(ico|png|jpg|jpeg|gif|svg|woff2?|css|js|json|webmanifest)$/)
  ) {
    return NextResponse.next();
  }

  // Explicit public routes (exact match or prefix)
  const isPublic = PUBLIC_PATHS.some(
    (p) => pathname === p || pathname.startsWith(p + "/")
  );

  if (isPublic) {
    return NextResponse.next();
  }

  // Check for session cookie
  const sessionCookie = request.cookies.get("iw_session");
  if (!sessionCookie?.value) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
