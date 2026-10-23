import { canonicalProductPath } from "@spineworkspace/workbench-config";
/** Marketing/lens entry hints select a view only; One Access remains authoritative. */
import { pickReturnFromSearchParams } from "@spineworkspace/contracts";

const ENTRY_DOMAINS: Readonly<Record<string, string>> = {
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
export function resolveMarketingAuthEntry(params: URLSearchParams): MarketingAuthEntry {
  const hint = params.get("entry_domain");
  const entryDomain = hint && Object.hasOwn(ENTRY_DOMAINS, hint) ? hint : null;
  const requested = pickReturnFromSearchParams(params);
  const fallback = entryDomain
    ? `/workspace/work/${entryDomain}/${ENTRY_DOMAINS[entryDomain]}`
    : "/work";
  return { next: canonicalProductPath(requested ?? fallback) ?? "/work", entryDomain };
}

export function crossAuthLink(
  target: "login" | "signup",
  entry: MarketingAuthEntry
): string {
  const params = new URLSearchParams({ next: entry.next });
  if (entry.entryDomain) params.set("entry_domain", entry.entryDomain);
  return `/${target}?${params.toString()}`;
}
