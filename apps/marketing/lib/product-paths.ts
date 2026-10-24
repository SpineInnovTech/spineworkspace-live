/**
 * Product-site route map and redirect policy.
 *
 * Source of truth: SpineWorkspace Product Website Content Master — Refined,
 * 22 October 2026, section 26.H (route & metadata master). The content master supplies product meaning; the latest founder decision moves
 * the six Solutions routes to thirteen domain entry points. `/platform` is now a real product page served by
 * this app (it previously redirected to the corporate site). Earlier routes
 * that are not in the new map (`/product`, `/product/*`, `/connect/*`,
 * `/features`, `/marketplace`, `/developers`, `/use-cases`, `/story`, extra
 * `/solutions/*` slugs) get a permanent 308 to their closest new route.
 * Unknown paths return a real 404 (the app's not-found), never a redirect home.
 */
import { publicSolutionEntryUrl } from "@spineworkspace/workbench-config";
import { SITE_LINKS } from "./site-links";

/** Company host resolved through the existing compiled public URL bindings. */
export const COMPANY_SITE = SITE_LINKS.corporate;

export const DOCS_SITE = SITE_LINKS.documentation;

/** The 22 rendered apex routes; Solutions entries live on their domain hosts. */
export const PRODUCT_ROUTES = [
  "/",
  "/how-it-works",
  "/platform",
  "/platform/fabric",
  "/platform/workbench",
  "/platform/twin",
  "/platform/runtime",
  "/platform/spine-network",
  "/connections",
  "/compare",
  "/demo",
  "/pricing",
  "/security",
  "/faq",
  "/why",
  "/insights",
  "/insights/account-review",
  "/insights/technical-escalation",
  "/insights/continuity-handoff",
  "/get-started",
  "/contact",
  "/thank-you",
] as const;

const PRODUCT_EXACT = new Set<string>(PRODUCT_ROUTES);

/**
 * Sitemap paths. `/thank-you` is noindex and kept out of the sitemap
 * (section 26.H). `/get-started` is a crawlable product page and is included;
 * robots.ts allows it.
 */
export function productSitemapPaths(): string[] {
  return PRODUCT_ROUTES.filter((path) => path !== "/thank-you");
}

function barePath(pathname: string): string {
  if (pathname.length > 1 && pathname.endsWith("/")) return pathname.slice(0, -1);
  return pathname;
}

/** True when the apex path is one of the rendered product routes this app serves. */
export function isApexProductPath(pathname: string): boolean {
  return PRODUCT_EXACT.has(barePath(pathname));
}

/**
 * Retired routes → their closest new destination. Each entry is a permanent
 * 308 (method- and body-preserving). Exact matches first, then prefix rules.
 */
const RETIRED_EXACT: Record<string, string> = {
  "/product": "/platform",
  "/product/platform": "/platform",
  "/product/fabric": "/platform/fabric",
  "/product/workbench": "/platform/workbench",
  "/product/twin": "/platform/twin",
  "/product/runtime": "/platform/runtime",
  "/product/network-mcp": "/platform/spine-network",
  "/product/how-it-works": "/how-it-works",
  // Capabilities folded into the platform overview — no standalone page in the new map.
  "/product/one-access": "/platform",
  "/product/activation": "/platform",
  "/product/connector": "/connections",
  "/product/canvas": "/platform/workbench",
  "/product/context-and-memory": "/platform/fabric",
  "/product/approvals": "/platform/runtime",
  "/product/agents": "/platform/twin",
  "/product/mobile-desktop": "/platform/workbench",
  // Connect → Connections; marketplace folded into Spine Network.
  "/connect/hosts": "/connections",
  "/connect/integrations": "/connections",
  "/marketplace": "/platform/spine-network",
  // Resource routes dropped from the new map.
  "/developers": "/platform/spine-network",
  "/features": "/platform",
  "/use-cases": "/solutions",
  "/story": "/why",
  // Historical fallback destinations; domain entry aliases are handled first.
  "/solutions/business-operations": "/solutions/operations",
  "/solutions/revenue": "/solutions/sales",
  "/solutions/founders": "/solutions",
  "/solutions/teams": "/solutions",
  "/solutions/procurement": "/solutions/operations",
  "/solutions/marketing": "/solutions",
  "/solutions/product-engineering": "/solutions/technical-account-success",
  "/solutions/service-support": "/solutions/technical-account-success",
  "/solutions/it-administration": "/solutions/operations",
  "/solutions/personal-workspace": "/solutions",
  "/solutions/knowledge-records": "/solutions",
  "/solutions/people-legal": "/solutions",
  // Retired workspace-lens host-label slugs — these were served by the deleted
  // dynamic /solutions/[hostLabel] handler (WORKSPACE_LENS_DOORS, lib/workspace-lenses.ts).
  // Redirect each to its closest new destination so old bookmarks/links survive.
  "/solutions/businessops": "/solutions/operations",
  "/solutions/ops": "/solutions/operations",
  "/solutions/founderops": "/solutions/operations",
  "/solutions/service": "/solutions/technical-account-success",
  "/solutions/productengineering": "/solutions/technical-account-success",
  "/solutions/support": "/solutions/technical-account-success",
  "/solutions/content": "/solutions",
  "/solutions/personal": "/solutions",
  "/solutions/humanresources": "/solutions",
  "/solutions/legal": "/solutions",
};

const RETIRED_PREFIX: { prefix: string; to: string }[] = [
  { prefix: "/product/", to: "/platform" },
  { prefix: "/product", to: "/platform" },
  { prefix: "/connect/", to: "/connections" },
];

/**
 * If `pathname` is a retired product-site route, return its new destination
 * (a path on this host); otherwise null. The caller issues a 308.
 */
export function retiredRouteRedirect(pathname: string): string | null {
  const path = barePath(pathname);
  if (path in RETIRED_EXACT) return RETIRED_EXACT[path];
  for (const { prefix, to } of RETIRED_PREFIX) {
    if (path === prefix || path.startsWith(prefix)) return to;
  }
  return null;
}

/** Genuinely corporate paths leave this host for the company site (section 26.I). */
export function companyRedirectFor(pathname: string): string | null {
  const path = barePath(pathname);
  if (
    path === "/company" ||
    path.startsWith("/company/") ||
    path === "/about" ||
    path.startsWith("/about/") ||
    path === "/profile" ||
    path.startsWith("/profile/") ||
    path === "/portfolio" ||
    path.startsWith("/portfolio/")
  ) {
    return `${COMPANY_SITE}/company`;
  }
  if (path === "/technology" || path.startsWith("/technology/")) {
    return `${COMPANY_SITE}/platform`;
  }
  if (path === "/blog" || path.startsWith("/blog/")) {
    return `${COMPANY_SITE}/blog`;
  }
  if (
    path === "/corporate" ||
    path.startsWith("/corporate/") ||
    path === "/parent" ||
    path.startsWith("/parent/") ||
    path === "/innovtech" ||
    path.startsWith("/innovtech/")
  ) {
    return COMPANY_SITE;
  }
  if (path === "/docs" || path.startsWith("/docs/")) {
    return DOCS_SITE;
  }
  return null;
}

/** Legacy solution pages are entry aliases, not competing product landing pages. */
export function solutionEntryRedirect(pathname: string, query = ""): string | null {
  const path = barePath(pathname);
  if (path === "/solutions") return "/#solutions";
  if (!path.startsWith("/solutions/")) return null;
  return publicSolutionEntryUrl(path.slice("/solutions/".length), query);
}
