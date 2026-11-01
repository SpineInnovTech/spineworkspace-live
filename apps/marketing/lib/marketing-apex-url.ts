import { SITE_LINKS } from "./site-links";
import { isVercelPreview } from "./vercel-preview";

/** Absolute URL to an apex marketing path (works from subdomain doors). */
export function apexMarketingUrl(path: string): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${isVercelPreview() ? "" : SITE_LINKS.product}${normalized}`;
}
