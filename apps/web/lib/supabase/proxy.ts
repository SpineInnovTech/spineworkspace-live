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
