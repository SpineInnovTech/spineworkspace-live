import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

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

  // Bare domain or www serves the public marketing site
  if (!subdomain || subdomain === "www") {
    return NextResponse.next();
  }

  // All other subdomains are owned by the operational Workbench.
  // Redirect them to the unified app surface so the marketing app never
  // presents departmental UI as separate layers.
  const redirectUrl = new URL(url.pathname + url.search, "https://app.spineworkspace.com");
  return NextResponse.redirect(redirectUrl);
}

export const config = {
  matcher: ["/((?!_next|api|favicon|icon|og\\.png|rss\\.xml|sitemap).*)"],
};
