/** Marketing/lens entry hints select a view only; One Access remains authoritative. */
import { pickReturnFromSearchParams } from "@spineworkspace/contracts";
import { resolveOperationalProjection } from "@spineworkspace/workbench-config";

const ENTRY_DOMAINS: Readonly<Record<string, string>> = {
  "account-success": "dashboard",
  "technical-account-success": "dashboard",
  sales: "dashboard", cs: "dashboard", support: "dashboard",
  marketing: "dashboard", content: "dashboard", finance: "dashboard",
  legal: "dashboard", operations: "dashboard", revops: "dashboard",
  productengineering: "dashboard", "product-engineering": "dashboard",
  humanresources: "dashboard", "human-resources": "dashboard",
  "knowledge-management": "dashboard", personal: "dashboard",
  founderops: "company-overview", "founder-ops": "company-overview",
  founder: "company-overview",
  product: "dashboard", engineering: "dashboard",
  service: "dashboard", ops: "dashboard", businessops: "dashboard",
  "business-intelligence": "dashboard", campaigns: "dashboard",
  "book-of-records": "dashboard",
  accounts: "dashboard", success: "dashboard", tam: "dashboard",
  hr: "dashboard", contracts: "dashboard",
};

const SLUG_TO_CANONICAL_PROJECTION: Readonly<Record<string, string>> = {
  "product-engineering": "productengineering",
  "human-resources": "humanresources",
  "founder-ops": "founderops",
  "account-success": "account-success",
  "technical-account-success": "technical-account-success",
  accounts: "account-success",
  success: "account-success",
  cs: "account-success",
  tam: "technical-account-success",
  hr: "humanresources",
  contracts: "legal",
};

export interface MarketingAuthEntry {
  next: string;
  entryDomain: string | null;
}

function resolveCanonicalMarketingDomain(rawHint: string | null): string | null {
  if (!rawHint) return null;
  const trimmed = rawHint.trim().toLowerCase();
  if (!trimmed) return null;
  if (trimmed === "founder") return "founder";
  const mapped =
    SLUG_TO_CANONICAL_PROJECTION[trimmed] ??
    resolveOperationalProjection(trimmed) ??
    trimmed;
  return Object.hasOwn(ENTRY_DOMAINS, mapped) ? mapped : null;
}

/** Keep a trusted in-app return path through both Descope flows. */
export function resolveMarketingAuthEntry(params: URLSearchParams): MarketingAuthEntry {
  const hint = params.get("solution") ?? params.get("entry_domain") ?? params.get("domain");
  const canonicalDomain = resolveCanonicalMarketingDomain(hint);
  const requested = pickReturnFromSearchParams(params);
  const defaultView = canonicalDomain ? (ENTRY_DOMAINS[canonicalDomain] ?? "dashboard") : "dashboard";
  const fallback = canonicalDomain
    ? `/workspace/work/${canonicalDomain}/${defaultView}`
    : "/workspace/my-work";
  return { next: requested ?? fallback, entryDomain: canonicalDomain };
}

export function crossAuthLink(
  target: "login" | "signup",
  entry: MarketingAuthEntry
): string {
  const params = new URLSearchParams({ next: entry.next });
  if (entry.entryDomain) params.set("entry_domain", entry.entryDomain);
  return `/${target}?${params.toString()}`;
}
