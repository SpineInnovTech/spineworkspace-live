/**
 * Product-site route map and redirect policy.
 *
 * Source of truth: SpineWorkspace Product Website Content Master — Refined,
 * 22 October 2026, section 26.H (route & metadata master). The 28 routes in
 * 26.H are the whole site. `/platform` is now a real product page served by
 * this app (it previously redirected to the corporate site). Earlier routes
 * that are not in the new map (`/product`, `/product/*`, `/connect/*`,
 * `/features`, `/marketplace`, `/developers`, `/use-cases`, `/story`, extra
 * `/solutions/*` slugs) get a permanent 308 to their closest new route.
 * Unknown paths return a real 404 (the app's not-found), never a redirect home.
 */
import { SITE_LINKS } from "./site-links";
import { SOLUTION_TOPIC_SLUGS } from "./public-solution-topics";
import { PLATFORM_PAGE_SLUGS } from "./public-platform-pages";
import { PUBLIC_WORKSPACE_PATHS } from "./public-workspace-pages";

/** Company host resolved through the existing compiled public URL bindings. */
export const COMPANY_SITE = SITE_LINKS.corporate;

export const DOCS_SITE = SITE_LINKS.documentation;

/** Approved entry paths that currently reuse older bodies and their canonical metadata. */
export const REUSED_PUBLIC_PAGES = {
  "/platform/spine-fabric": "/platform/fabric",
  "/platform/integration": "/connections",
} as const;

/** Public routes served by this app, including the Make entry paths. */
export const PRODUCT_ROUTES = [
  "/",
  "/product",
  "/features",
  "/how-it-works",
  "/platform",
  ...PLATFORM_PAGE_SLUGS.map((slug) => `/platform/${slug}` as const),
  "/platform/fabric",
  "/platform/workbench",
  "/platform/twin",
  "/platform/runtime",
  "/platform/spine-network",
  "/connections",
  "/marketplace",
  "/developers",
  "/developers/mcp",
  "/workspace",
  "/workspace/account-success",
  "/workspace/technical-account-success",
  "/claude-and-chatgpt",
  "/about",
  "/business-models",
  "/industries",
  "/accelerators",
  "/domains",
  "/enter",
  "/legal/terms",
  "/legal/privacy",
  "/legal/cookies",
  "/solutions",
  ...SOLUTION_TOPIC_SLUGS.map((slug) => `/solutions/${slug}` as const),
  "/solutions/account-success",
  "/solutions/technical-account-success",
  "/solutions/sales",
  "/solutions/revops",
  "/solutions/marketing",
  "/solutions/content",
  "/solutions/service",
  "/solutions/support",
  "/solutions/productengineering",
  "/solutions/finance",
  "/solutions/humanresources",
  "/solutions/legal",
  "/solutions/founderops",
  "/solutions/operations",
  "/solutions/personal",
  "/solutions/ops",
  "/compare",
  "/demo",
  ...PUBLIC_WORKSPACE_PATHS,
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
  ...(Object.keys(REUSED_PUBLIC_PAGES) as (keyof typeof REUSED_PUBLIC_PAGES)[]),
] as const;

const PRODUCT_EXACT = new Set<string>(PRODUCT_ROUTES);

/**
 * Sitemap paths. `/thank-you` is noindex and kept out of the sitemap
 * (section 26.H). `/get-started` is a crawlable product page and is included;
 * robots.ts allows it.
 */
export function productSitemapPaths(): string[] {
  return PRODUCT_ROUTES.filter((path) => path !== "/thank-you" && !Object.hasOwn(REUSED_PUBLIC_PAGES, path));
}

function barePath(pathname: string): string {
  if (pathname.length > 1 && pathname.endsWith("/")) return pathname.slice(0, -1);
  return pathname;
}

/** True when the apex path is one of the product routes this app serves. */
export function isApexProductPath(pathname: string): boolean {
  return PRODUCT_EXACT.has(barePath(pathname));
}

/**
 * Retired routes → their closest new destination. Each entry is a permanent
 * 308 (method- and body-preserving). Exact matches first, then prefix rules.
 */
const RETIRED_EXACT: Record<string, string> = {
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
  // Resource routes dropped from the new map.
  "/use-cases": "/solutions",
  "/story": "/why",
  // Retired solution slugs → closest canonical destination or overview.
  "/solutions/business-operations": "/solutions/operations",
  "/solutions/executive-strategy": "/domains/executive",
  "/solutions/revenue-operations": "/solutions/revops",
  "/solutions/product-adoption": "/domains/product",
  "/solutions/people-talent": "/solutions/humanresources",
  "/solutions/legal-compliance": "/solutions/legal",
  "/solutions/platform-administration": "/platform",
  "/solutions/revenue": "/solutions/sales",
  "/solutions/founders": "/solutions/founderops",
  "/solutions/teams": "/solutions",
  "/solutions/procurement": "/solutions/operations",
  "/solutions/product-engineering": "/solutions/productengineering",
  "/solutions/service-support": "/solutions/service",
  "/solutions/it-administration": "/solutions/ops",
  "/solutions/personal-workspace": "/solutions/personal",
  "/solutions/knowledge-records": "/solutions",
  "/solutions/people-legal": "/solutions/humanresources",
  // Retired workspace-lens host-label slugs — redirect each to its closest new destination.
};

const RETIRED_PREFIX: { prefix: string; to: string }[] = [
  { prefix: "/product/", to: "/platform" },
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
