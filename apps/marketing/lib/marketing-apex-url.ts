import { SITE_LINKS } from "./site-links";

/** Absolute URL to an apex marketing path (works from subdomain doors). */
export function apexMarketingUrl(path: string): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${SITE_LINKS.product}${normalized}`;
}
