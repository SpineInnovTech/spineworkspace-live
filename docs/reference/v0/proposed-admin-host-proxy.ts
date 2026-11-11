import { NextResponse, type NextRequest } from "next/server";

const ADMIN_HOST = "admin.spineworkspace.com";
const PLATFORM_HOST = "platform.spineworkspace.com";

// One deployment serves two hosts (ADR-2026-11-04-02): admin.* is the operator admin UI,
// platform.* is the control plane. Preview and localhost hosts pass through untouched.
export function proxy(request: NextRequest) {
  const host = (request.headers.get("host") ?? "").split(":")[0].toLowerCase();
  const { pathname } = request.nextUrl;

  if (host === ADMIN_HOST && pathname === "/") {
    const url = request.nextUrl.clone();
    url.pathname = "/admin";
    return NextResponse.rewrite(url);
  }

  if (host === PLATFORM_HOST && pathname === "/admin") {
    const target = new URL("/", `https://${ADMIN_HOST}`);
    target.search = request.nextUrl.search;
    return NextResponse.redirect(target, 308);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api/|_next/|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|webp|ico|txt|xml)$).*)"],
};
