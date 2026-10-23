import { canonicalProductPath } from "@spineworkspace/workbench-config";
/**
 * Canonical marketing → app auth URLs (`next` + optional `entry_domain`).
 * Hints only — One Access / Gateway remain authoritative.
 */
import { PUBLIC_SOLUTIONS, type PublicSolution } from "./solution-taxonomy";
import { SPINE_WORKSPACE_APP } from "./runtime-url-bindings";
import { appAuthUrl } from "./workspace-lenses";

const DEDICATED_WORK_NEXT: Readonly<Partial<Record<string, string>>> = {
  "account-success": "/workspace/work/account-success/dashboard",
  "technical-account-success": "/workspace/work/technical-account-success/dashboard",
  founderops: "/workspace/work/founderops/company-overview",
};

/** Entry domains accepted by apps/web `marketing-entry.ts`. */
const REGISTERED_ENTRY_DOMAINS = new Set([
  "account-success",
  "technical-account-success",
  "sales",
  "cs",
  "support",
  "marketing",
  "content",
  "finance",
  "legal",
  "operations",
  "revops",
  "productengineering",
  "humanresources",
  "knowledge-management",
  "personal",
  "founderops",
  "founder",
  "product",
  "engineering",
  "service",
  "ops",
  "businessops",
  "business-intelligence",
  "campaigns",
  "book-of-records",
]);

export function solutionPostAuthNext(solution: PublicSolution): string {
  if (solution.group === "industry") return "/work";
  if (solution.id === "founders") return canonicalProductPath(DEDICATED_WORK_NEXT.founderops!)!;
  if (solution.id === "customer-success") return canonicalProductPath(DEDICATED_WORK_NEXT["account-success"]!)!;
  const hint = solution.workspaceAssociations?.[0];
  if (hint && REGISTERED_ENTRY_DOMAINS.has(hint)) {
    const dedicated = DEDICATED_WORK_NEXT[hint];
    if (dedicated) return canonicalProductPath(dedicated) ?? "/work";
    return canonicalProductPath(`/workspace/work/${hint}/dashboard`) ?? "/work";
  }
  return "/work";
}

export function solutionEntryDomain(solution: PublicSolution): string | null {
  if (solution.id === "founders") return "founderops";
  if (solution.id === "customer-success") return "account-success";
  const hint = solution.workspaceAssociations?.[0];
  if (!hint || !REGISTERED_ENTRY_DOMAINS.has(hint)) return null;
  return hint;
}

export function solutionSignUpUrl(solutionId: string): string {
  const solution = PUBLIC_SOLUTIONS.find((s) => s.id === solutionId);
  if (!solution) return appAuthUrl("signup");
  return appAuthUrl("signup", {
    next: solutionPostAuthNext(solution),
    entryDomain: solutionEntryDomain(solution),
  });
}

export function solutionSignInUrl(solutionId: string): string {
  const solution = PUBLIC_SOLUTIONS.find((s) => s.id === solutionId);
  if (!solution) return appAuthUrl("login");
  return appAuthUrl("login", {
    next: solutionPostAuthNext(solution),
    entryDomain: solutionEntryDomain(solution),
  });
}

/** Hub pages (product, solutions index) — default My Work entry. */
export const PRODUCT_SIGN_UP_URL = appAuthUrl("signup");
export const PRODUCT_SIGN_IN_URL = appAuthUrl("login");

export function collectAuthEntryLinks(): { label: string; href: string }[] {
  const links: { label: string; href: string }[] = [
    { label: "product-signup", href: PRODUCT_SIGN_UP_URL },
    { label: "product-signin", href: PRODUCT_SIGN_IN_URL },
    { label: "positioning-signin", href: PRODUCT_SIGN_IN_URL },
  ];
  for (const solution of PUBLIC_SOLUTIONS) {
    links.push({ label: `${solution.id}-signup`, href: solutionSignUpUrl(solution.id) });
    links.push({ label: `${solution.id}-signin`, href: solutionSignInUrl(solution.id) });
  }
  return links;
}

export function assertAuthEntryHref(href: string): void {
  const url = new URL(href);
  if (url.origin !== new URL(SPINE_WORKSPACE_APP).origin) {
    throw new Error(`expected app origin, got ${url.origin}`);
  }
  if (!url.pathname.startsWith("/login") && !url.pathname.startsWith("/signup")) {
    throw new Error(`expected /login or /signup path, got ${url.pathname}`);
  }
  if (!url.searchParams.has("next")) {
    throw new Error(`missing next param on ${href}`);
  }
}
