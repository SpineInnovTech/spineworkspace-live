import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * Subdomain routing middleware for spineworkspace.com
 *
 * Routes:
 *   www.spineworkspace.com        → Public marketing (root)
 *   auth.spineworkspace.com       → One Access (redirect to apps/web)
 *   platform.spineworkspace.com   → Platform control plane (redirect to apps/web)
 *   founder.spineworkspace.com    → Founder landing page
 *   sales.spineworkspace.com      → Sales landing page
 *   cs.spineworkspace.com         → Customer Success landing page
 *   marketing.spineworkspace.com  → Marketing landing page
 *   finance.spineworkspace.com    → Finance landing page
 *   operations.spineworkspace.com → Operations landing page
 *   product.spineworkspace.com    → Product landing page
 *   engineering.spineworkspace.com → Engineering landing page
 *   ... (18 total subdomains)
 *
 * Unauthenticated users see the landing page.
 * Authenticated users are redirected to the workbench.
 */

const SUBDOMAIN_MAP: Record<string, string> = {
  founder: "/subdomains/founder",
  sales: "/subdomains/sales",
  cs: "/subdomains/customer-success",
  "customer-success": "/subdomains/customer-success",
  marketing: "/subdomains/marketing",
  finance: "/subdomains/finance",
  operations: "/subdomains/operations",
  product: "/subdomains/product",
  engineering: "/subdomains/engineering",
  "account-success": "/subdomains/account-success",
  "technical-account-success": "/subdomains/technical-account-success",
  "business-intelligence": "/subdomains/business-intelligence",
  campaigns: "/subdomains/campaigns",
  "knowledge-management": "/subdomains/knowledge-management",
  revops: "/subdomains/revops",
  support: "/subdomains/support",
  brandstore: "/subdomains/brandstore",
  "book-of-records": "/subdomains/book-of-records",
  ops: "/subdomains/ops",
};

// Platform/auth subdomains redirect to apps/web
const REDIRECT_SUBDOMAINS: Record<string, string> = {
  auth: "https://app.spineworkspace.com/auth",
  platform: "https://app.spineworkspace.com/platform",
};

export function middleware(request: NextRequest) {
  const hostname = request.headers.get("host") || "";
  const url = request.nextUrl;

  // Extract subdomain from hostname
  // e.g., "founder.spineworkspace.com" → "founder"
  // e.g., "www.spineworkspace.com" → "www"
  // e.g., "spineworkspace.com" → ""
  const parts = hostname.split(".");
  let subdomain = "";

  if (parts.length >= 3) {
    subdomain = parts[0];
  } else if (parts.length === 2) {
    // bare domain = root
    subdomain = "";
  }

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

  // Handle www or bare domain → serve root marketing page
  if (!subdomain || subdomain === "www") {
    return NextResponse.next();
  }

  // Handle redirect subdomains (auth, platform) → apps/web
  if (REDIRECT_SUBDOMAINS[subdomain]) {
    return NextResponse.redirect(REDIRECT_SUBDOMAINS[subdomain]);
  }

  // Handle domain subdomains → serve landing page
  const landingPath = SUBDOMAIN_MAP[subdomain];
  if (landingPath) {
    // Rewrite to the subdomain landing page
    // The landing page reads the subdomain from headers to customize content
    const response = NextResponse.rewrite(new URL(landingPath, request.url));
    response.headers.set("x-subdomain", subdomain);
    return response;
  }

  // Unknown subdomain → serve root marketing
  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all paths except:
     * - _next (Next.js internals)
     * - api (API routes)
     * - Static files (favicon, icons, etc.)
     */
    "/((?!_next|api|favicon|icon|og\\.png|rss\\.xml|sitemap).*)",
  ],
};
