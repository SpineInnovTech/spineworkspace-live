/**
 * Host → domain Workbench resolution.
 *
 * One Workbench runtime serves every domain; the host picks the domain. Values are the canonical `DomainAppId`
 * from `@spineworkspace/workbench-config` (D01–D13), not the legacy per-product slugs: `cs` and `account-success`
 * both resolve to `customer-success`, which is one domain with two hostnames, not two domains.
 *
 * A host with no mapping resolves to `null` rather than a default domain, so an unattached or misrouted hostname
 * shows the unknown-domain state instead of another domain's operational data.
 */
import type { DomainAppId } from "@spineworkspace/workbench-config";

export const DOMAIN_HOSTS: Record<string, DomainAppId> = {
  "executive.spineworkspace.com": "executive",
  "sales.spineworkspace.com": "sales",
  "revops.spineworkspace.com": "revenue-operations",
  "account-success.spineworkspace.com": "customer-success",
  "cs.spineworkspace.com": "customer-success",
  "support.spineworkspace.com": "customer-support",
  "marketing-workbench.spineworkspace.com": "marketing",
  "finance.spineworkspace.com": "finance",
  "operations.spineworkspace.com": "operations",
  "product.spineworkspace.com": "product",
  "engineering.spineworkspace.com": "engineering",
  "people.spineworkspace.com": "people",
  "legal.spineworkspace.com": "legal",
  // The host the platform-administration Workbench manifest advertises. platform.spineworkspace.com belongs to the
  // customer Platform Console (apps/platform), so it is not an entry point for this Workbench.
  "admin-workbench.spineworkspace.com": "platform-administration",
};

/** The canonical domain for a request host, stripping a port and any www prefix. */
export function domainForHost(host: string | null | undefined): DomainAppId | null {
  if (!host) return null;
  const bare = host.toLowerCase().replace(/:\d+$/, "").replace(/^www\./, "").trim();
  return Object.hasOwn(DOMAIN_HOSTS, bare) ? DOMAIN_HOSTS[bare] : null;
}

/** The hostname a domain is served on, or null when the domain has no attached host yet. */
export function hostForDomain(domain: DomainAppId): string | null {
  return Object.entries(DOMAIN_HOSTS).find(([, id]) => id === domain)?.[0] ?? null;
}
