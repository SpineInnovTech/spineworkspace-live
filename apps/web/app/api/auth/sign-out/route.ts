import { NextRequest, NextResponse } from "next/server";
import { PLATFORM_SESSION_COOKIE } from "@/lib/session";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const loginUrl = new URL("/login", request.nextUrl.origin);
  const response = NextResponse.redirect(loginUrl, 302);

  for (const name of [
    PLATFORM_SESSION_COOKIE,
    "__session",
    "__client",
    "iw_session",
    "iw_onboarding",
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
