import { NextResponse, type NextRequest } from "next/server";
import { isDemoSession, isMockAuthEnabled } from "@/lib/mock-auth";

export async function updateSession(request: NextRequest) {
  const cookieHeader = request.headers.get("cookie");
  const hasDemoSession = isDemoSession(cookieHeader);

  // Public routes that don't require authentication
  const publicRoutes = [
    "/login",
    "/signup",
    "/auth/callback",
    "/auth/sign-up-success",
    "/auth/error",
  ];
  const isPublicRoute = publicRoutes.some((route) => request.nextUrl.pathname.startsWith(route));

  const response = NextResponse.next({ request });

  // Demo session cookie is set ONLY in an explicitly authorized, non-production
  // demo environment (see isMockAuthEnabled). Production must never receive a
  // demo_session cookie, so an unauthenticated production request is not turned
  // into a "signed in" demo user. This mirrors isDemoSession's fail-closed gate.
  if (isMockAuthEnabled() && !request.cookies.has("demo_session")) {
    response.cookies.set("demo_session", "true", {
      path: "/",
      maxAge: 60 * 60 * 24, // 1 day (demo only; not a persistent production credential)
      httpOnly: true,
      sameSite: "lax",
    });
  }

  // Redirect legacy auth pages to home - no login needed
  if (
    request.nextUrl.pathname.startsWith("/auth/") &&
    !request.nextUrl.pathname.startsWith("/auth/callback")
  ) {
    const url = request.nextUrl.clone();
    url.pathname = "/";
    return NextResponse.redirect(url);
  }

  // If user is not logged in and trying to access protected routes
  if (!hasDemoSession && !isPublicRoute) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }

  // If user is logged in and trying to access auth routes, redirect to home
  if (hasDemoSession && isPublicRoute) {
    const url = request.nextUrl.clone();
    url.pathname = "/";
    return NextResponse.redirect(url);
  }

  return response;
}
