import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * Lightweight session middleware — checks for the `DS` cookie set by
 * Descope's AuthProvider. Full token validation happens client-side
 * via the SDK's automatic refresh cycle.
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

  // API routes are always public
  if (pathname.startsWith("/api/")) {
    return NextResponse.next();
  }

  // Static assets
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/favicon") ||
    pathname.match(/\.(ico|png|jpg|jpeg|gif|svg|woff2?|css|js|json|webmanifest)$/)
  ) {
    return NextResponse.next();
  }

  // Public routes
  const isPublic = PUBLIC_PATHS.some(
    (p) => pathname === p || pathname.startsWith(p + "/")
  );

  if (isPublic) {
    return NextResponse.next();
  }

  // Check for Descope session cookie
  const sessionCookie = request.cookies.get("DS")?.value;

  if (!sessionCookie) {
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
