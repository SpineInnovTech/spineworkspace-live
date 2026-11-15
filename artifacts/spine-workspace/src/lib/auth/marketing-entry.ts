/** Marketing/lens entry hints select a view only; One Access remains authoritative. */
import { pickReturnFromSearchParams } from "@spineworkspace/contracts";
import { resolveOperationalProjection, resolveSolutionEntry, safeWorkspacePath } from "@spineworkspace/workbench-config";

const ENTRY_DOMAINS: Readonly<Record<string, string>> = {
  "account-success": "dashboard",
  "technical-account-success": "dashboard",
  sales: "dashboard", cs: "dashboard", support: "dashboard",
  marketing: "dashboard", content: "dashboard", finance: "dashboard",
  legal: "dashboard", operations: "dashboard", revops: "dashboard",
  productengineering: "dashboard", "product-engineering": "dashboard",
  humanresources: "dashboard", "human-resources": "dashboard",
  "knowledge-management": "dashboard", personal: "notes",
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

/** Keep a trusted in-app return path through sign-in and sign-up. */
export function resolveMarketingAuthEntry(params: URLSearchParams): MarketingAuthEntry {
  const requested = pickReturnFromSearchParams(params);
  // An explicit workbench destination owns its projection; source-page hints
  // can only supply a domain when the destination is generic or absent.
  const pathDomain = domainFromWorkspaceEntryPath(requested);
  const hint = pathDomain ?? params.get("solution") ?? params.get("entry_domain") ?? params.get("domain");
  const canonicalDomain = resolveCanonicalMarketingDomain(hint);
  const defaultView = canonicalDomain ? (ENTRY_DOMAINS[canonicalDomain] ?? "dashboard") : "dashboard";
  const fallback = canonicalDomain === "personal" ? "/workspace/personal/notes" : canonicalDomain
    ? `/workspace/work/${canonicalDomain}/${defaultView}`
    : "/workspace/my-work";
  let next = requested ?? fallback;
  if (requested && canonicalDomain) {
    const destination = new URL(requested, "https://workspace-entry.invalid");
    if (["/workspace", "/workspace/my-work"].includes(destination.pathname.replace(/\/+$/, ""))) {
      // Returning users skip onboarding. Use the registered entry view rather
      // than a generic dashboard that some projections do not implement.
      // This remains a request: the projection loader authorizes the view.
      destination.pathname = fallback;
      destination.searchParams.delete("projection");
      destination.searchParams.delete("entry_domain");
      next = destination.pathname + destination.search + destination.hash;
    }
  }
  return { next, entryDomain: canonicalDomain };
}

export function crossAuthLink(
  target: "login" | "signup",
  entry: MarketingAuthEntry
): string {
  const params = new URLSearchParams({ next: entry.next });
  if (entry.entryDomain) params.set("entry_domain", entry.entryDomain);
  return `/${target}?${params.toString()}`;
}

/** Recover domain intent from a bounded return path, including older marketing links. */
export function domainFromWorkspaceEntryPath(requested?: string | null): string | null {
  const safe = safeWorkspacePath(requested);
  if (!safe) return null;
  const url = new URL(safe, "https://workspace-entry.invalid");
  const pathname = url.pathname.replace(/\/+$/, "");
  const segment = pathname.startsWith("/workspace/work/") ? pathname.split("/")[3]
    : pathname === "/workspace/personal" || pathname.startsWith("/workspace/personal/") ? "personal"
    : ["/workspace", "/workspace/my-work"].includes(pathname)
      ? url.searchParams.get("projection") ?? url.searchParams.get("entry_domain") : null;
  return segment ? resolveSolutionEntry(segment)?.operationalProjection ?? null : null;
}
