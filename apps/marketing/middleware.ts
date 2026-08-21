/**
 * Marketing Site Middleware
 * 
 * This middleware handles hostname-based routing for the marketing application.
 * It resolves incoming requests to the appropriate site configuration and applies
 * redirects, rewrites, and other transformations based on the hostname.
 */

import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Import site configuration
import { sites, getSiteConfig, type SiteConfig } from "./config/sites";
import { getRedirectForPath, solutionHostnameRedirects, hostnameRedirects, legacyRedirects } from "./config/redirects";
import { normalizeHostname, getCanonicalHostname } from "./lib/hostname";

/**
 * Check if a path should be skipped by middleware.
 */
function shouldSkipMiddleware(pathname: string): boolean {
  const skipPatterns = [
    "/_next",
    "/api",
    "/favicon",
    "/icon",
    "/og",
    "/rss.xml",
    "/sitemap",
    "/robots.txt",
    "/manifest.json",
  ];

  return skipPatterns.some(pattern => pathname.startsWith(pattern)) ||
         pathname.includes(".");
}

/**
 * Get the effective path for a request based on hostname.
 * For solution hostnames, root path is rewritten to the solution page.
 */
function getEffectivePath(hostname: string, pathname: string): string {
  const siteConfig = getSiteConfig(hostname);
  
  // If it's a solution site and path is root, rewrite to solution page
  if (siteConfig?.kind === "solution" && (pathname === "/" || pathname === "")) {
    return `/solutions/${siteConfig.solution}`;
  }
  
  return pathname;
}

/**
 * Check if hostname should be redirected to canonical domain.
 */
function getCanonicalRedirect(hostname: string): string | null {
  const normalizedHost = normalizeHostname(hostname);
  
  // Check for www redirects
  if (normalizedHost.startsWith("www.")) {
    const bareDomain = normalizedHost.substring(4);
    const siteConfig = getSiteConfig(bareDomain);
    if (siteConfig) {
      return `https://${siteConfig.host}`;
    }
  }
  
  // Check known hostname redirects
  for (const redirect of hostnameRedirects) {
    if (redirect.hostnames?.includes(hostname)) {
      return redirect.destination;
    }
  }
  
  return null;
}

/**
 * Check if hostname is a solution hostname and should redirect to solution page.
 */
function getSolutionRedirect(hostname: string): string | null {
  const normalizedHost = normalizeHostname(hostname);
  
  for (const redirect of solutionHostnameRedirects) {
    if (redirect.hostnames?.includes(hostname) || redirect.hostnames?.includes(normalizedHost)) {
      return redirect.destination;
    }
  }
  
  return null;
}

/**
 * Check if path should be redirected based on legacy redirects.
 */
function getLegacyRedirect(hostname: string, pathname: string): string | null {
  for (const redirect of legacyRedirects) {
    if (redirect.source === pathname) {
      if (!redirect.hostnames || redirect.hostnames.includes(hostname)) {
        return redirect.destination;
      }
    }
  }
  
  return null;
}

/**
 * Get the site kind from hostname.
 */
function getSiteKind(hostname: string): "firm" | "product" | "solution" | undefined {
  const siteConfig = getSiteConfig(hostname);
  return siteConfig?.kind;
}

/**
 * Main middleware function.
 */
export function middleware(request: NextRequest) {
  const url = request.nextUrl.clone();
  const hostname = request.headers.get("host") || url.hostname;
  const pathname = url.pathname;

  // Skip middleware for static assets and API routes
  if (shouldSkipMiddleware(pathname)) {
    return NextResponse.next();
  }

  const normalizedHostname = normalizeHostname(hostname);

  // Step 1: Check for canonical domain redirects (www -> bare domain)
  const canonicalRedirect = getCanonicalRedirect(hostname);
  if (canonicalRedirect) {
    return NextResponse.redirect(new URL(canonicalRedirect + pathname + url.search), 301);
  }

  // Step 2: Check if this is a known marketing site
  const siteConfig = getSiteConfig(normalizedHostname);
  
  if (!siteConfig) {
    // Not a marketing site, let it pass through or redirect
    // Check for solution hostname redirects
    const solutionRedirect = getSolutionRedirect(hostname);
    if (solutionRedirect) {
      return NextResponse.redirect(new URL(solutionRedirect), 301);
    }
    
    // For unknown hostnames, check if it's a subdomain we should redirect
    const subdomain = hostname.split(".")[0];
    const rootDomain = hostname.split(".").slice(-2).join(".");
    
    // Redirect activation and auth subdomains
    if (subdomain === "activation" || subdomain === "auth" || subdomain === "app") {
      return NextResponse.redirect(
        new URL(`https://${subdomain}.spineworkspace.com${pathname}${url.search}`)
      );
    }
    
    return NextResponse.next();
  }

  // Step 3: Handle known marketing site
  
  // Check for legacy path redirects
  const legacyRedirect = getLegacyRedirect(hostname, pathname);
  if (legacyRedirect) {
    return NextResponse.redirect(new URL(legacyRedirect), 301);
  }

  // Step 4: Rewrite root path for solution sites
  if (siteConfig.kind === "solution" && (pathname === "/" || pathname === "")) {
    url.pathname = `/solutions/${siteConfig.solution}`;
    return NextResponse.rewrite(url);
  }

  // Step 5: Add site context headers for downstream use
  const response = NextResponse.next();
  
  response.headers.set("x-site-kind", siteConfig.kind);
  response.headers.set("x-site-host", siteConfig.host);
  
  if (siteConfig.kind === "solution") {
    response.headers.set("x-solution-id", siteConfig.solution || "");
  }

  return response;
}

export const config = {
  matcher: ["/((?!_next|api|favicon|icon|og|rss\\.xml|sitemap|robots\\.txt|manifest\\.json).*)"],
};
