import { TENANT_SELECTION_COOKIE } from "@/lib/auth/tenant-selection";
import { NextRequest, NextResponse } from "next/server";
import { PLATFORM_SESSION_COOKIE } from "@/lib/session";
import { publicRequestOrigin } from "@/lib/public-request-origin";
import { hostOnlySessionExpiry, sharedSessionCookieDomain } from "@/lib/auth/shared-session-cookie";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const origin = publicRequestOrigin(request.headers, request.url);
  if (!origin) return NextResponse.json({ error: "origin_rejected" }, { status: 403 });
  const loginUrl = new URL("/login", origin);
  const response = NextResponse.redirect(loginUrl, 302);
  const sharedDomain = sharedSessionCookieDomain(origin);

  for (const name of [
    PLATFORM_SESSION_COOKIE,
    "DS",
    "DSR",
    "iw_session",
    "iw_onboarding",
    TENANT_SELECTION_COOKIE,
  ]) {
    response.cookies.set(name, "", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 0,
      ...((name === PLATFORM_SESSION_COOKIE || name === TENANT_SELECTION_COOKIE) && sharedDomain ? { domain: sharedDomain } : {}),
    });
  }
  if (sharedDomain) {
    response.headers.append("Set-Cookie", hostOnlySessionExpiry(process.env.NODE_ENV === "production"));
    response.headers.append("Set-Cookie", hostOnlySessionExpiry(process.env.NODE_ENV === "production", TENANT_SELECTION_COOKIE));
  }
  return response;
}

export async function POST(request: NextRequest) {
  return GET(request);
}
