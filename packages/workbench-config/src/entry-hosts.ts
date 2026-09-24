/**
 * Entry hostname grammar — the single shared parser for browser entry hosts.
 *
 * A hostname MAY request a projection. It MUST NEVER establish tenant identity,
 * user identity, role, department authorization, or workspace authority.
 *
 * Both `apps/web` (proxy) and `services/gateway` (CORS) parse entry hostnames
 * through this module so the two surfaces cannot drift apart.
 */

import type { ProjectionId } from "./types";

/** Primary product root domain. */
export const ENTRY_ROOT_DOMAIN = "integratewise.ai";

/** Legacy operational root domain, still referenced by projection tooling. */
export const LEGACY_ENTRY_ROOT_DOMAIN = "spineworkspace.com";

export const ENTRY_ROOT_DOMAINS = [ENTRY_ROOT_DOMAIN, LEGACY_ENTRY_ROOT_DOMAIN] as const;

/**
 * Canonical projection labels permitted as a first-level entry hostname.
 *
 * Kept in lockstep with `apps/web/lib/projection-registry/types.ts` by
 * `apps/web/lib/entry-context.test.ts`.
 */
export const ENTRY_PROJECTION_LABELS = [
  "founder",
  "founderops",
  "sales",
  "cs",
  "marketing",
  "content",
  "finance",
  "revops",
  "operations",
  "ops",
  "businessops",
  "product",
  "engineering",
  "productengineering",
  "account-success",
  "technical-account-success",
  "business-intelligence",
  "campaigns",
  "knowledge-management",
  "support",
  "service",
  "personal",
  "humanresources",
  "legal",
  "book-of-records",
] as const;

const projectionLabels: ReadonlySet<string> = new Set(ENTRY_PROJECTION_LABELS);

/**
 * Reserved system labels. These resolve to the canonical surface and never
 * carry a projection hint.
 */
export const RESERVED_ENTRY_LABELS = [
  "www",
  "app",
  "api",
  "auth",
  "platform",
  "docs",
  "staging",
  "dev",
  "gateway",
  "mcp",
  "admin",
  "connector",
  "marketplace",
  "onboarding",
  "activation",
  "orgmemory",
  "portfolio",
  "changelog",
  "blog",
  "brandstore",
] as const;

const reservedLabels: ReadonlySet<string> = new Set(RESERVED_ENTRY_LABELS);

const DNS_LABEL = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/;

/** Separator for the flat `{tenant}--{projection}` entry form. */
const TENANT_SEPARATOR = "--";

export type EntryHostKind =
  | "canonical"
  | "projection"
  | "tenant-projection"
  | "preview"
  | "invalid";

export interface EntryHost {
  kind: EntryHostKind;
  /** Normalized hostname, or null when the input could not be parsed at all. */
  hostname: string | null;
  /** Non-authoritative projection request. Never an authorization decision. */
  projectionHint: ProjectionId | null;
  /** Non-authoritative tenant slug request. Never a tenant identity. */
  tenantSlugHint: string | null;
}

function entryHost(
  kind: EntryHostKind,
  hostname: string | null,
  projectionHint: ProjectionId | null = null,
  tenantSlugHint: string | null = null
): EntryHost {
  return { kind, hostname, projectionHint, tenantSlugHint };
}

/**
 * Normalize a `Host`/`Origin` hostname. Rejects anything that is not a plain
 * hostname with an optional numeric port.
 */
export function normalizeEntryHostname(input: string): string | null {
  let hostname = input.trim().toLowerCase();
  if (!hostname || /[\s/@\\]/.test(hostname) || hostname.includes("://")) return null;

  const colon = hostname.lastIndexOf(":");
  if (colon >= 0) {
    if (hostname.indexOf(":") !== colon) return null;
    const port = hostname.slice(colon + 1);
    if (!/^\d+$/.test(port)) return null;
    const numericPort = Number(port);
    if (numericPort < 1 || numericPort > 65_535) return null;
    hostname = hostname.slice(0, colon);
  }

  if (hostname.endsWith(".")) hostname = hostname.slice(0, -1);
  if (!hostname || hostname.length > 253) return null;
  return hostname;
}

function isPreviewHostname(hostname: string): boolean {
  return (
    hostname === "localhost" ||
    hostname === "127.0.0.1" ||
    hostname === "[::1]" ||
    hostname.endsWith(".localhost") ||
    hostname.endsWith(".local") ||
    hostname.endsWith(".vercel.app")
  );
}

function projectionLabel(label: string): ProjectionId | null {
  return projectionLabels.has(label) ? (label as ProjectionId) : null;
}

/** True when a label may be used as a non-authoritative tenant slug hint. */
export function isValidTenantSlugHint(value: string): boolean {
  return (
    value.length <= 63 &&
    DNS_LABEL.test(value) &&
    !value.includes(TENANT_SEPARATOR) &&
    !reservedLabels.has(value) &&
    !projectionLabels.has(value)
  );
}

/**
 * Parse a browser entry hostname into a non-authoritative landing hint.
 *
 * Recognized shapes:
 *   integratewise.ai                    → canonical
 *   app.integratewise.ai                → canonical (reserved label)
 *   sales.integratewise.ai              → projection
 *   acme--sales.integratewise.ai        → tenant-projection
 *   localhost:3000 / *.vercel.app       → preview
 *   sales.acme.integratewise.ai         → invalid (deep host)
 *   sales.evil.example                  → invalid (foreign root)
 */
export function parseEntryHostname(input: string): EntryHost {
  const hostname = normalizeEntryHostname(input);
  if (!hostname) return entryHost("invalid", null);

  if (isPreviewHostname(hostname)) return entryHost("preview", hostname);

  const root = ENTRY_ROOT_DOMAINS.find(
    (candidate) => hostname === candidate || hostname.endsWith(`.${candidate}`)
  );
  if (!root) return entryHost("invalid", hostname);
  if (hostname === root) return entryHost("canonical", hostname);

  // Exactly one application label may precede the root domain.
  const label = hostname.slice(0, -(root.length + 1));
  if (!label || label.includes(".") || !DNS_LABEL.test(label)) {
    return entryHost("invalid", hostname);
  }

  if (reservedLabels.has(label)) return entryHost("canonical", hostname);

  const direct = projectionLabel(label);
  if (direct) return entryHost("projection", hostname, direct);

  const separator = label.lastIndexOf(TENANT_SEPARATOR);
  if (separator <= 0) return entryHost("invalid", hostname);

  const tenantSlug = label.slice(0, separator);
  const projection = projectionLabel(label.slice(separator + TENANT_SEPARATOR.length));
  if (!projection || !isValidTenantSlugHint(tenantSlug)) {
    return entryHost("invalid", hostname);
  }

  return entryHost("tenant-projection", hostname, projection, tenantSlug);
}

/**
 * True when the hostname is a syntactically valid Workbench projection entry
 * host. Used by the Gateway to admit dynamic departmental CORS origins.
 *
 * Syntactic validity only — it grants no authority.
 */
export function isProjectionEntryHostname(hostname: string): boolean {
  const kind = parseEntryHostname(hostname).kind;
  return kind === "projection" || kind === "tenant-projection";
}
