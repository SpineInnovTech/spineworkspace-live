/**
 * Site resolver for marketing application.
 * 
 * This file provides the core logic for resolving requests to the appropriate
 * site configuration, route group, and content based on the hostname.
 */

import { getSiteConfig, getAllSites, type SiteConfig, type SiteKind } from "../config/sites";
import { getSolution, getAllSolutions, type SolutionConfig } from "../config/solutions";
import { getNavigationConfig, type NavigationConfig } from "../config/navigation";
import { getSeoConfig, getBaseSeoConfig, type BaseSeoConfig, type PageSeoConfig } from "../config/seo";
import { getDomainConfig, getCanonicalUrl, type DomainConfig } from "../config/domains";
import { getRedirectForPath, type RedirectConfig } from "../config/redirects";
import { normalizeHostname, resolveSiteConfig, resolveSiteKind, resolveSolutionId, isMarketingHostname, type HostnameInfo, parseHostname } from "./hostname";

/**
 * Resolved site context for a request.
 */
export interface ResolvedSiteContext {
  /** The current hostname */
  hostname: string;
  /** Normalized hostname */
  normalizedHostname: string;
  /** The site configuration */
  site: SiteConfig;
  /** The site kind (firm, product, solution) */
  kind: SiteKind;
  /** For solution sites, the solution ID */
  solutionId?: string;
  /** The solution configuration (if applicable) */
  solution?: SolutionConfig;
  /** The navigation configuration */
  navigation: NavigationConfig;
  /** The base SEO configuration */
  seo: BaseSeoConfig;
  /** The domain configuration */
  domain: DomainConfig;
  /** Any applicable redirect */
  redirect?: RedirectConfig;
  /** Whether this is a marketing site */
  isMarketingSite: boolean;
  /** The route group prefix for this site */
  routeGroup: string;
  /** The base path for this site */
  basePath: string;
}

/**
 * Resolve the site context for a request.
 * This is the main entry point for hostname-based routing.
 */
export function resolveSiteContext(hostname: string, path: string = "/"): ResolvedSiteContext | null {
  const hostnameInfo = parseHostname(hostname);
  
  // If not a marketing site, return null
  if (!hostnameInfo.isMarketingSite) {
    return null;
  }

  const site = hostnameInfo.siteConfig!;
  const kind = site.kind;
  const solutionId = hostnameInfo.solutionId;
  const solution = solutionId ? getSolution(solutionId) : undefined;
  
  // Determine route group based on site kind
  let routeGroup = "";
  switch (kind) {
    case "firm":
      routeGroup = "(integratewise)";
      break;
    case "product":
      routeGroup = "(spineworkspace)";
      break;
    case "solution":
      routeGroup = "(solutions)";
      break;
  }

  // Check for redirects
  const redirect = getRedirectForPath(path, hostname);

  // Get configurations
  const navigation = solutionId 
    ? getNavigationConfig("solution")
    : getNavigationConfig(kind);
  
  const seo = getBaseSeoConfig(site);
  const domain = getDomainConfig(site);

  return {
    hostname,
    normalizedHostname: hostnameInfo.normalizedHostname,
    site,
    kind,
    solutionId,
    solution,
    navigation,
    seo,
    domain,
    redirect,
    isMarketingSite: true,
    routeGroup,
    basePath: "/",
  };
}

/**
 * Resolve the route group path for a site.
 * This determines which Next.js route group should handle the request.
 */
export function resolveRouteGroup(hostname: string): string {
  const siteConfig = resolveSiteConfig(hostname);
  
  if (!siteConfig) {
    // Default to product site for unknown hostnames
    return "(spineworkspace)";
  }

  switch (siteConfig.kind) {
    case "firm":
      return "(integratewise)";
    case "product":
      return "(spineworkspace)";
    case "solution":
      return "(solutions)";
    default:
      return "(spineworkspace)";
  }
}

/**
 * Resolve the effective path for a request.
 * This applies hostname-based path rewrites (e.g., root path on solution hostnames).
 */
export function resolveEffectivePath(hostname: string, path: string): string {
  const siteConfig = resolveSiteConfig(hostname);
  
  // If it's a solution site and the path is root, rewrite to the solution page
  if (siteConfig?.kind === "solution" && (path === "/" || path === "")) {
    return `/solutions/${siteConfig.solution}`;
  }

  // If it's the firm site and path is root, keep as is
  if (siteConfig?.kind === "firm" && (path === "/" || path === "")) {
    return "/";
  }

  // If it's the product site and path is root, keep as is
  if (siteConfig?.kind === "product" && (path === "/" || path === "")) {
    return "/";
  }

  // For all other cases, return the path as is
  return path;
}

/**
 * Get the canonical URL for the current request.
 */
export function getCanonicalRequestUrl(hostname: string, path: string): string {
  const siteConfig = resolveSiteConfig(hostname);
  
  if (!siteConfig) {
    return new URL(path, `https://${hostname}`).toString();
  }

  return getCanonicalUrl(siteConfig, path);
}

/**
 * Get the navigation configuration for the current site.
 */
export function getCurrentNavigation(hostname: string): NavigationConfig {
  const siteConfig = resolveSiteConfig(hostname);
  
  if (!siteConfig) {
    return getNavigationConfig("product");
  }

  if (siteConfig.kind === "solution") {
    return getNavigationConfig("solution");
  }

  return getNavigationConfig(siteConfig.kind);
}

/**
 * Get the SEO configuration for the current page.
 */
export function getCurrentSeoConfig(
  hostname: string,
  path: string
): BaseSeoConfig & PageSeoConfig {
  const siteConfig = resolveSiteConfig(hostname);
  
  if (!siteConfig) {
    return getBaseSeoConfig({ host: hostname, kind: "product" });
  }

  const seoConfig = getSeoConfig(siteConfig);
  const pageConfig = seoConfig.pages[path] || seoConfig.pages["/*"] || {};
  
  return {
    ...seoConfig.base,
    ...pageConfig,
  };
}

/**
 * Get all site configurations grouped by kind.
 */
export function getSitesByKind(): Record<SiteKind, SiteConfig[]> {
  const sites = getAllSites();
  
  return {
    firm: sites.filter((s) => s.kind === "firm"),
    product: sites.filter((s) => s.kind === "product"),
    solution: sites.filter((s) => s.kind === "solution"),
  };
}

/**
 * Get all solution configurations for solution sites.
 */
export function getSolutionSites(): Array<SiteConfig & { solution: SolutionConfig }> {
  const sites = getAllSites().filter((s) => s.kind === "solution");
  
  return sites.map((site) => {
    const solution = getSolution(site.solution!);
    return { ...site, solution: solution! };
  });
}

/**
 * Check if a path should be handled by a specific route group.
 */
export function isRouteGroupPath(routeGroup: string, path: string): boolean {
  switch (routeGroup) {
    case "(integratewise)":
      return path.startsWith("/platform") || 
             path.startsWith("/security") || 
             path.startsWith("/pricing") ||
             path.startsWith("/company") ||
             path.startsWith("/blog") ||
             path.startsWith("/changelog") ||
             path.startsWith("/status") ||
             path === "/";
    
    case "(spineworkspace)":
      return path.startsWith("/how-it-works") || 
             path.startsWith("/twin") || 
             path.startsWith("/governance") ||
             path.startsWith("/integrations") ||
             path.startsWith("/marketplace") ||
             path.startsWith("/solutions") ||
             path === "/";
    
    case "(solutions)":
      return path.startsWith("/solutions/");
    
    default:
      return false;
  }
}

/**
 * Get the appropriate route group for a path.
 * This is used for direct path-based routing when hostname resolution isn't available.
 */
export function getRouteGroupForPath(path: string): string {
  if (isRouteGroupPath("(integratewise)", path)) {
    return "(integratewise)";
  }
  if (isRouteGroupPath("(spineworkspace)", path)) {
    return "(spineworkspace)";
  }
  if (isRouteGroupPath("(solutions)", path)) {
    return "(solutions)";
  }
  return "(spineworkspace)";
}
