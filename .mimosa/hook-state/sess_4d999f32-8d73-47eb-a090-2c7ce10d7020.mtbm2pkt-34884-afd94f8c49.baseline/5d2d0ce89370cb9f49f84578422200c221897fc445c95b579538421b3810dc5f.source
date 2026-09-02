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

  // Solution Subdomain Landing Pages mapping
  const solutionSubdomainMap: Record<string, string> = {
    sales: "/solutions/sales",
    marketing: "/solutions/marketing",
    cs: "/solutions/customer-success",
    "customer-success": "/solutions/customer-success",
    "technical-account-success": "/solutions/technical-account-success",
    finance: "/solutions/finance",
    revops: "/solutions/revops",
    founder: "/solutions/founders",
    support: "/solutions/customer-support",
    engineering: "/solutions/engineering",
    operations: "/solutions/operations",
  };

  if (subdomain in solutionSubdomainMap) {
    const targetPath = solutionSubdomainMap[subdomain];
    // If the path is root (/), rewrite to the solution landing page
    if (url.pathname === "/" || url.pathname === "") {
      url.pathname = targetPath;
      return NextResponse.rewrite(url);
    }
    return NextResponse.next();
  }

  // Activation and Auth subdomains redirect to their dedicated hosts
  if (subdomain === "activation") {
    return NextResponse.redirect(
      new URL("https://activation.spineworkspace.com" + url.pathname + url.search)
    );
  }
  if (subdomain === "auth") {
    return NextResponse.redirect(
      new URL("https://auth.spineworkspace.com" + url.pathname + url.search)
    );
  }
  if (subdomain === "app") {
    return NextResponse.redirect(
      new URL("https://app.spineworkspace.com" + url.pathname + url.search)
    );
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next|api|favicon|icon|og\\.png|rss\\.xml|sitemap).*)"],
};
