import { TENANT_SELECTION_COOKIE } from "@/lib/auth/tenant-selection";
import { NextRequest, NextResponse } from "next/server";
import { PLATFORM_SESSION_COOKIE } from "@/lib/session";
import { publicRequestOrigin } from "@/lib/public-request-origin";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const origin = publicRequestOrigin(request.headers, request.url);
  if (!origin) return NextResponse.json({ error: "origin_rejected" }, { status: 403 });
  const loginUrl = new URL("/login", origin);
  const response = NextResponse.redirect(loginUrl, 302);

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
    });
  }
  return response;
}

export async function POST(request: NextRequest) {
  return GET(request);
}
