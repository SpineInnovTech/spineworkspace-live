import { LENS_HOST_LABELS } from "./workspace-lenses";

/** Company host named for this product site. The InnovLabs binding stays separate. */
export const COMPANY_SITE = "https://spineinnovtech.spineworkspace.com";

export const DOCS_SITE = "https://docs.spineworkspace.com/";

const PRODUCT_EXACT = new Set(["/", "/product", "/how-it-works", "/why", "/solutions"]);

function barePath(pathname: string): string {
  if (pathname.length > 1 && pathname.endsWith("/")) return pathname.slice(0, -1);
  return pathname;
}

export function isApexProductPath(pathname: string): boolean {
  const path = barePath(pathname);
  if (PRODUCT_EXACT.has(path)) return true;
  const match = /^\/solutions\/([a-z0-9-]+)$/.exec(path);
  return Boolean(match && LENS_HOST_LABELS.has(match[1]));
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
  if (path === "/docs" || path.startsWith("/docs/")) {
    return DOCS_SITE;
  }
  return null;
}
