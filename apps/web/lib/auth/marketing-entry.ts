import { BUSINESS_DOMAINS, canonicalProductPath, publicSolutionForHost, resolveRequestedDomain } from "@spineworkspace/workbench-config";
/** Marketing/lens entry hints select a view only; One Access remains authoritative. */
import { pickReturnFromSearchParams } from "@spineworkspace/contracts";

const ENTRY_DOMAINS: Readonly<Record<string, string>> = {
  platform: "platform",
  "account-success": "dashboard",
  "technical-account-success": "dashboard",
  sales: "dashboard", cs: "dashboard", support: "dashboard",
  marketing: "dashboard", content: "dashboard", finance: "dashboard",
  legal: "dashboard", operations: "dashboard", revops: "dashboard",
  productengineering: "dashboard", humanresources: "dashboard",
  "knowledge-management": "dashboard", personal: "dashboard",
  founderops: "company-overview", founder: "company-overview",
  product: "dashboard", engineering: "dashboard",
  service: "dashboard", ops: "dashboard", businessops: "dashboard",
  "business-intelligence": "dashboard", campaigns: "dashboard",
  "book-of-records": "dashboard",
};

export interface MarketingAuthEntry {
  next: string;
  entryDomain: string | null;
}

/** Keep a trusted in-app return path through both Descope flows. */
export function resolveMarketingAuthEntry(params: URLSearchParams, hostname?: string): MarketingAuthEntry {
  const hint = params.get("entry_domain");
  const hosted = resolveRequestedDomain({ host: hostname });
  let entryDomain = hosted.known && hosted.domainClass === "work" && !hosted.internalOnly
    ? hosted.domain : hint && Object.hasOwn(ENTRY_DOMAINS, hint) ? hint : null;
  if (publicSolutionForHost(hostname ?? "")?.domainId === "platform") entryDomain = "platform";
  const requested = pickReturnFromSearchParams(params);
  const canonical = canonicalProductPath(requested);
  if (!entryDomain && canonical) {
    const url = new URL(canonical, "https://product.invalid");
    const slug = url.pathname.match(/^\/work\/domains\/([^/]+)/)?.[1];
    entryDomain = BUSINESS_DOMAINS.find((domain) => domain.slug === slug)?.projectionId ??
      (url.pathname.startsWith("/personal") ? "personal" : url.searchParams.get("entry_domain"));
    if (entryDomain && !Object.hasOwn(ENTRY_DOMAINS, entryDomain)) entryDomain = null;
  }
  const fallback = entryDomain === "platform" ? "/platform" : entryDomain
    ? `/workspace/work/${entryDomain}/${ENTRY_DOMAINS[entryDomain]}`
    : "/work";
  let next = canonicalProductPath(requested ?? fallback) ?? "/work";
  if (entryDomain && !/^\/work\/domains\/|^\/personal(?:\/|\?|$)/.test(next)) {
    const url = new URL(next, "https://product.invalid");
    url.searchParams.set("entry_domain", entryDomain);
    next = url.pathname + url.search + url.hash;
  }
  return { next, entryDomain };
}

export function crossAuthLink(
  target: "login" | "signup",
  entry: MarketingAuthEntry
): string {
  const params = new URLSearchParams({ next: entry.next });
  if (entry.entryDomain) params.set("entry_domain", entry.entryDomain);
  return `/${target}?${params.toString()}`;
}
