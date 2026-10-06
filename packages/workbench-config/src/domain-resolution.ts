/**
 * Domain resolution = projection REQUEST (product topology, 2026-10-06).
 *
 * `<domain>.spineworkspace.com` (or an explicit header/param for tests and
 * the web BFF) only *requests* a projection. It never grants authority: One
 * Access membership/role decides which domains a principal may project into.
 * An unauthorized domain is denied without leaking any domain context.
 *
 * Projection key = tenant × user × workspace × role × department × domain ×
 * industry × connections × policy × active Work.
 */

import { estateProjectionIdForLabel } from "./domain-estate";

/** Explicit domain request header (tests, web BFF forwarding the host hint). */
export const DOMAIN_REQUEST_HEADER = "x-spine-domain";
/** Explicit domain request query parameter. */
export const DOMAIN_REQUEST_PARAM = "domain";

export type DomainClass = "work" | "product-surface" | "internal-company" | "public";

/** Product topology domain classes. Work domains are projections, not products. */
export const DOMAIN_CLASSES: Readonly<Record<DomainClass, readonly string[]>> = {
  work: [
    "account-success",
    "technical-account-success",
    "businessops",
    "finance",
    "sales",
    "marketing",
    "content",
    "service",
    "productengineering",
    "personal",
    "humanresources",
    "legal",
    "support",
    "founderops",
    "ops",
  ],
  "product-surface": ["auth", "onboarding", "activation", "connector", "platform", "mcp", "marketplace", "admin"],
  "internal-company": ["orgmemory", "brandstore", "portfolio"],
  public: ["www", "blog", "docs", "changelog"],
};

export function domainClassOf(label: string | null | undefined): DomainClass | null {
  if (!label) return null;
  const normalized = normalizeDomainToken(label);
  for (const [cls, labels] of Object.entries(DOMAIN_CLASSES) as Array<[DomainClass, readonly string[]]>) {
    if (labels.includes(normalized)) return cls;
  }
  // Any other estate Work projection (founder, revops, …) is a Work domain too.
  return estateProjectionIdForLabel(normalized) ? "work" : null;
}

export type DomainRequestSource = "param" | "header" | "host" | "none";

export interface RequestedDomain {
  /** Canonical projection id requested, or null when no Work domain was requested. */
  domain: string | null;
  /** The raw label as supplied (normalized), for diagnostics only. */
  label: string | null;
  source: DomainRequestSource;
  domainClass: DomainClass | null;
  /** True when the label is a known estate Work projection/alias. */
  known: boolean;
}

export interface DomainRequestInput {
  host?: string | null;
  header?: string | null;
  param?: string | null;
}

const NONE: RequestedDomain = { domain: null, label: null, source: "none", domainClass: null, known: false };
const LABEL_PATTERN = /^[a-z0-9][a-z0-9-]{0,62}$/;

export function normalizeDomainToken(value: string): string {
  return value.trim().toLowerCase().replaceAll("_", "-");
}

/** First DNS label of a `*.spineworkspace.com` host (incl. `<label>.test.spineworkspace.com`). */
export function domainLabelFromHost(host: string | null | undefined): string | null {
  if (!host) return null;
  const hostname = host.trim().toLowerCase().replace(/:\d+$/, "").replace(/\.$/, "");
  const match = /^([a-z0-9-]+)\.(?:test\.)?spineworkspace\.(?:com|ai|io)$/.exec(hostname);
  return match ? match[1] : null;
}

function explicit(value: string, source: "param" | "header"): RequestedDomain {
  const label = normalizeDomainToken(value);
  if (!LABEL_PATTERN.test(label)) {
    // Malformed requests are still requests: they resolve to no projection and are denied.
    return { domain: label.slice(0, 64), label: label.slice(0, 64), source, domainClass: null, known: false };
  }
  const canonical = estateProjectionIdForLabel(label);
  return {
    domain: canonical ?? label,
    label,
    source,
    domainClass: domainClassOf(label),
    known: canonical !== null,
  };
}

/**
 * Resolve the requested domain. Precedence: explicit param > explicit header >
 * host. Host labels that are not Work projections (auth, app, gateway, www, …)
 * request no Work domain.
 */
export function resolveRequestedDomain(input: DomainRequestInput): RequestedDomain {
  if (input.param && input.param.trim()) return explicit(input.param, "param");
  if (input.header && input.header.trim()) return explicit(input.header, "header");
  const label = domainLabelFromHost(input.host);
  if (!label) return NONE;
  const canonical = estateProjectionIdForLabel(label);
  if (!canonical) return { ...NONE, label, domainClass: domainClassOf(label) };
  return { domain: canonical, label, source: "host", domainClass: domainClassOf(label), known: true };
}

/** Canonical, de-duplicated domain ids for a list of One Access department grants. */
export function canonicalDomainIds(departmentIds: readonly string[]): string[] {
  const out: string[] = [];
  for (const id of departmentIds) {
    const normalized = normalizeDomainToken(id);
    const canonical = estateProjectionIdForLabel(normalized) ?? normalized;
    if (!out.includes(canonical)) out.push(canonical);
  }
  return out;
}
