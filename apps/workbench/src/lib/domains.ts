/**
 * Host → domain Workbench resolution.
 *
 * One Workbench runtime serves every domain; the host picks the domain. The map is the contract the Cloudflare
 * custom-domain attachments must satisfy: a host resolves here only if a Workbench exists for it. Hosts without a
 * mapping fall through to `null` rather than guessing a default domain, so an unattached or misrouted host shows
 * the unknown-domain state instead of someone else's operational data.
 */
export const DOMAIN_HOSTS: Record<string, string> = {
  "account-success.spineworkspace.com": "account-success",
  "cs.spineworkspace.com": "account-success",
  "sales.spineworkspace.com": "sales",
  "revops.spineworkspace.com": "revops",
  "support.spineworkspace.com": "cs",
  "marketing-workbench.spineworkspace.com": "marketing",
  "finance.spineworkspace.com": "finance",
  "operations.spineworkspace.com": "operations",
  "product.spineworkspace.com": "product",
  "engineering.spineworkspace.com": "engineering",
  "people.spineworkspace.com": "people",
  "legal.spineworkspace.com": "legal",
  "platform.spineworkspace.com": "platform-administration",
  "executive.spineworkspace.com": "executive",
};

/** The domain id for a request host, stripping a port and any www prefix. */
export function domainForHost(host: string | null | undefined): string | null {
  if (!host) return null;
  const bare = host.toLowerCase().replace(/:\d+$/, "").replace(/^www\./, "");
  return DOMAIN_HOSTS[bare] ?? null;
}
