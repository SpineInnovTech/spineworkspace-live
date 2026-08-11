import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * Subdomain routing middleware for spineworkspace.com
 *
 * Two subdomain classes:
 * 1. Internal-only: founder, platform, ops, book-of-records, brandstore
 * 2. Shared (internal + external): sales, marketing, support, finance, etc.
 *
 * Hostname = projection hint only (never tenant identity)
 * Tenant comes from OneAuth session
 */

type SubdomainExposure = "internal_only" | "tenant_workbench";

interface SubdomainProjection {
  projection: string;
  exposure: SubdomainExposure;
}

const SUBDOMAIN_PROJECTIONS: Record<string, SubdomainProjection> = {
  // Shared internal + external projections
  sales: { projection: "sales", exposure: "tenant_workbench" },
  marketing: { projection: "marketing", exposure: "tenant_workbench" },
  support: { projection: "support", exposure: "tenant_workbench" },
  finance: { projection: "finance", exposure: "tenant_workbench" },
  operations: { projection: "operations", exposure: "tenant_workbench" },
  product: { projection: "product", exposure: "tenant_workbench" },
  engineering: { projection: "engineering", exposure: "tenant_workbench" },
  "account-success": { projection: "account-success", exposure: "tenant_workbench" },
  cs: { projection: "account-success", exposure: "tenant_workbench" },
  "customer-success": { projection: "account-success", exposure: "tenant_workbench" },
  revops: { projection: "revops", exposure: "tenant_workbench" },
  campaigns: { projection: "campaigns", exposure: "tenant_workbench" },
  "knowledge-management": { projection: "knowledge-management", exposure: "tenant_workbench" },
  "technical-account-success": { projection: "technical-account-success", exposure: "tenant_workbench" },
  "business-intelligence": { projection: "business-intelligence", exposure: "tenant_workbench" },

  // Solution aliases (map to existing projections)
  "finance-leaders": { projection: "finance", exposure: "tenant_workbench" },
  founders: { projection: "founder", exposure: "internal_only" },
  individual: { projection: "personal", exposure: "tenant_workbench" },
  saas: { projection: "operations", exposure: "tenant_workbench" },
  manufacturing: { projection: "operations", exposure: "tenant_workbench" },
  retail: { projection: "operations", exposure: "tenant_workbench" },
  "professional-services": { projection: "operations", exposure: "tenant_workbench" },
  services: { projection: "support", exposure: "tenant_workbench" },

  // Internal-only projections
  founder: { projection: "founder", exposure: "internal_only" },
  platform: { projection: "platform", exposure: "internal_only" },
  ops: { projection: "platform-operations", exposure: "internal_only" },
  "book-of-records": { projection: "book-of-records", exposure: "internal_only" },
  brandstore: { projection: "brandstore", exposure: "internal_only" },
};

// Canonical routes that don't need subdomain handling
const CANONICAL_ROUTES: Record<string, string> = {
  auth: "https://app.spineworkspace.com/auth",
  app: "https://app.spineworkspace.com",
  api: "https://api.spineworkspace.com",
  mcp: "https://mcp.spineworkspace.com",
};

export function middleware(request: NextRequest) {
  const hostname = request.headers.get("host") || "";
  const url = request.nextUrl;

  // Extract subdomain from hostname
  const parts = hostname.split(".");
  let subdomain = "";

  if (parts.length >= 3) {
    subdomain = parts[0];
  } else if (parts.length === 2) {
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

  // Handle canonical routes (auth, app, api, mcp)
  if (CANONICAL_ROUTES[subdomain]) {
    return NextResponse.redirect(CANONICAL_ROUTES[subdomain]);
  }

  // Handle projection subdomains
  const projection = SUBDOMAIN_PROJECTIONS[subdomain];
  if (projection) {
    // For internal-only projections, we'd check profile/customer-zero entitlement
    // For now, serve the landing page for both classes
    const landingPath = `/subdomains/${subdomain}`;
    const response = NextResponse.rewrite(new URL(landingPath, request.url));
    response.headers.set("x-subdomain", subdomain);
    response.headers.set("x-projection", projection.projection);
    response.headers.set("x-exposure", projection.exposure);
    return response;
  }

  // Unknown subdomain → serve root marketing
  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next|api|favicon|icon|og\\.png|rss\\.xml|sitemap).*)",
  ],
};
