import { HOST_TO_PROJECTION } from "./projection-registry/hosts";

export type ProjectionHint = keyof typeof HOST_TO_PROJECTION;

export type EntryHost =
  | { kind: "canonical"; hostname: string; projectionHint: null; tenantSlugHint: null }
  | { kind: "department"; hostname: string; projectionHint: ProjectionHint; tenantSlugHint: null }
  | {
      kind: "tenant-department";
      hostname: string;
      projectionHint: ProjectionHint;
      tenantSlugHint: string;
    }
  | { kind: "preview"; hostname: string; projectionHint: null; tenantSlugHint: null }
  | { kind: "invalid"; hostname: string | null; projectionHint: null; tenantSlugHint: null };

const ROOT_DOMAIN = "integratewise.ai";
const RESERVED = new Set(["www", "app", "api", "auth", "platform", "docs", "staging", "dev"]);
const DNS_LABEL = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/;

function normalizeHostname(input: string): string | null {
  let value = input.trim().toLowerCase();
  if (!value || /[\s/@\\]/.test(value) || value.includes("://")) return null;

  const colon = value.lastIndexOf(":");
  if (colon !== -1) {
    if (value.indexOf(":") !== colon) return null;
    const port = value.slice(colon + 1);
    if (!/^\d+$/.test(port)) return null;
    const numericPort = Number(port);
    if (numericPort < 1 || numericPort > 65535) return null;
    value = value.slice(0, colon);
  }

  if (value.endsWith(".")) value = value.slice(0, -1);
  if (!value || value.length > 253) return null;
  return value;
}

function isValidTenantSlug(value: string): boolean {
  return DNS_LABEL.test(value) && value.length <= 63 && !RESERVED.has(value);
}

function projectionHint(value: string): ProjectionHint | null {
  return Object.prototype.hasOwnProperty.call(HOST_TO_PROJECTION, value)
    ? (value as ProjectionHint)
    : null;
}

export function parseEntryHostname(input: string): EntryHost {
  const hostname = normalizeHostname(input);
  if (!hostname)
    return { kind: "invalid", hostname: null, projectionHint: null, tenantSlugHint: null };

  if (hostname === "localhost" || hostname === "127.0.0.1" || hostname.endsWith(".vercel.app")) {
    return { kind: "preview", hostname, projectionHint: null, tenantSlugHint: null };
  }

  if (
    hostname === ROOT_DOMAIN ||
    hostname === `www.${ROOT_DOMAIN}` ||
    hostname === `app.${ROOT_DOMAIN}`
  ) {
    return { kind: "canonical", hostname, projectionHint: null, tenantSlugHint: null };
  }

  if (!hostname.endsWith(`.${ROOT_DOMAIN}`)) {
    return { kind: "invalid", hostname, projectionHint: null, tenantSlugHint: null };
  }

  const labels = hostname.slice(0, -`.${ROOT_DOMAIN}`.length).split(".");
  if (labels.length !== 1)
    return { kind: "invalid", hostname, projectionHint: null, tenantSlugHint: null };

  const label = labels[0];
  const directProjection = projectionHint(label);
  if (directProjection)
    return { kind: "department", hostname, projectionHint: directProjection, tenantSlugHint: null };
  if (RESERVED.has(label))
    return { kind: "canonical", hostname, projectionHint: null, tenantSlugHint: null };

  const separator = label.indexOf("--");
  if (separator <= 0 || separator !== label.lastIndexOf("--")) {
    return { kind: "invalid", hostname, projectionHint: null, tenantSlugHint: null };
  }

  const tenantSlug = label.slice(0, separator);
  const department = label.slice(separator + 2);
  const tenantProjection = projectionHint(department);
  if (!tenantProjection || !isValidTenantSlug(tenantSlug)) {
    return { kind: "invalid", hostname, projectionHint: null, tenantSlugHint: null };
  }

  return {
    kind: "tenant-department",
    hostname,
    projectionHint: tenantProjection,
    tenantSlugHint: tenantSlug,
  };
}

export function projectionPath(projection: ProjectionHint): string {
  return `/${projection}`;
}
