import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import { estateProjectionLabels } from "@spineworkspace/workbench-config";

const AUTH_ORIGIN = "https://auth.spineworkspace.com";

/** Work-domain labels are authenticated Workbench hosts — never public marketing. */
const WORK_PROJECTION_HOST_LABELS = new Set(estateProjectionLabels());

export function middleware(request: NextRequest) {
  const url = request.nextUrl.clone();
  const hostname = request.headers.get("host") || url.hostname;

  // Skip static assets and API routes
  if (
    url.pathname.startsWith("/_next") ||
    url.pathname.startsWith("/api") ||
    url.pathname.startsWith("/favicon") ||
    url.pathname.startsWith("/icon") ||
    url.pathname.startsWith("/og.png") ||
    url.pathname.startsWith("/rss.xml") ||
    url.pathname.startsWith("/sitemap") ||
    url.pathname.includes(".")
  ) {
    return NextResponse.next();
  }

  // Derive the subdomain, if any
  const parts = hostname.split(".");
  const subdomain = parts.length >= 3 ? parts[0] : "";

  // Bare domain or www: public product marketing only (solutions live under /solutions/*)
  if (!subdomain || subdomain === "www") {
    if (url.pathname === "/login" || url.pathname.startsWith("/login/")) {
      return NextResponse.redirect(
        new URL(url.pathname + url.search, AUTH_ORIGIN),
        302
      );
    }
    if (url.pathname === "/signup" || url.pathname.startsWith("/signup/")) {
      return NextResponse.redirect(
        new URL(url.pathname + url.search, AUTH_ORIGIN),
        302
      );
    }
    return NextResponse.next();
  }

  // Misrouted Work projection host — marketing must not claim work-domain subdomains
  if (WORK_PROJECTION_HOST_LABELS.has(subdomain)) {
    return new NextResponse(null, { status: 404 });
  }

  // Dedicated product hosts (when apex zone incorrectly points at marketing)
  const dedicatedHostRedirects: Record<string, string> = {
    activation: "https://activation.spineworkspace.com",
    auth: AUTH_ORIGIN,
    app: "https://app.spineworkspace.com",
    onboarding: "https://onboarding.spineworkspace.com",
  };

  const dedicatedOrigin = dedicatedHostRedirects[subdomain];
  if (dedicatedOrigin) {
    return NextResponse.redirect(
      new URL(url.pathname + url.search, dedicatedOrigin),
      302
    );
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next|api|favicon|icon|og\\.png|rss\\.xml|sitemap).*)"],
};
