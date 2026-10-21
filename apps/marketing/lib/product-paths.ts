import { LENS_HOST_LABELS } from "./workspace-lenses";
import { SOLUTION_DOCS } from "./solutions-and-resources";
import { SITE_LINKS } from "./site-links";

/** Company host resolved through the existing compiled public URL bindings. */
export const COMPANY_SITE = SITE_LINKS.corporate;

export const DOCS_SITE = SITE_LINKS.documentation;

/** Top-level product-site pages served by this app on the apex host. */
const PRODUCT_EXACT = new Set([
  "/",
  "/product",
  "/how-it-works",
  "/why",
  "/solutions",
  // Product detail pages
  "/product/how-it-works",
  "/product/workbench",
  "/product/fabric",
  "/product/twin",
  "/product/network-mcp",
  "/product/runtime",
  "/product/platform",
  "/product/one-access",
  "/product/activation",
  "/product/connector",
  "/product/canvas",
  "/product/context-and-memory",
  "/product/approvals",
  "/product/agents",
  "/product/mobile-desktop",
  // Connect
  "/connect/hosts",
  "/connect/integrations",
  "/marketplace",
  // Resources
  "/security",
  "/developers",
  "/pricing",
  "/get-started",
  "/features",
  "/use-cases",
  "/faq",
  "/contact",
]);

/** Public product pages only; auth entry redirects do not belong in the sitemap. */
export function productSitemapPaths(): string[] {
  return [...new Set([
    ...PRODUCT_EXACT,
    ...Object.keys(SOLUTION_DOCS).map((slug) => `/solutions/${slug}`),
  ])].filter((path) => path !== "/get-started");
}

function barePath(pathname: string): string {
  if (pathname.length > 1 && pathname.endsWith("/")) return pathname.slice(0, -1);
  return pathname;
}

export function isApexProductPath(pathname: string): boolean {
  const path = barePath(pathname);
  if (PRODUCT_EXACT.has(path)) return true;
  const match = /^\/solutions\/([a-z0-9-]+)$/.exec(path);
  if (!match) return false;
  const slug = match[1];
  return LENS_HOST_LABELS.has(slug) || Object.prototype.hasOwnProperty.call(SOLUTION_DOCS, slug);
}

/** Company, technology, profile, and docs leave this host. */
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
  if (
    path === "/technology" ||
    path.startsWith("/technology/") ||
    path === "/platform" ||
    path.startsWith("/platform/")
  ) {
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
