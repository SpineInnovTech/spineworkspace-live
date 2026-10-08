/**
 * Projection slug → canonical Business Context domain (server + client safe).
 */

const SLUG_DOMAIN: Record<string, string> = {
  sales: "Sales",
  cs: "CustomerSuccess",
  "customer-success": "CustomerSuccess",
  "account-success": "CustomerSuccess",
  success: "CustomerSuccess",
  support: "Support",
  "customer-support": "Support",
  revops: "RevOps",
  "rev-ops": "RevOps",
  "revenue-operations": "RevOps",
  marketing: "Marketing",
  growth: "Marketing",
  finance: "Finance",
  finops: "Finance",
  operations: "Operations",
  ops: "Operations",
  bizops: "Operations",
  businessops: "Operations",
  engineering: "Engineering",
  technology: "Engineering",
  productengineering: "Engineering",
  eng: "Engineering",
  product: "Product",
  people: "People",
  hr: "People",
  "human-resources": "People",
  legal: "Legal",
  admin: "Platform",
  administration: "Platform",
  "it-admin": "Platform",
  it: "Platform",
  platform: "Platform",
};

const TENANT_WIDE_SLUGS = new Set([
  "founder",
  "executive",
  "strategy",
  "ceo",
  "owner",
  "home",
]);

export type ProjectionScope =
  | { kind: "tenant" }
  | { kind: "domain"; domain: string }
  | { kind: "unknown" };

export function domainForSlug(slug: string): string | undefined {
  return SLUG_DOMAIN[slug];
}

export function projectionScopeForSlug(slug: string): ProjectionScope {
  if (TENANT_WIDE_SLUGS.has(slug)) return { kind: "tenant" };
  const domain = domainForSlug(slug);
  return domain ? { kind: "domain", domain } : { kind: "unknown" };
}
