import "server-only";

import {
  errorState,
  ok,
  unbound,
  type OperationalState,
  type SourceRef,
} from "@spineworkspace/design-system/primitives";

/**
 * Published contract of the intelligence worker. `/v1/contract` is a public
 * route (no credential, no tenant) that returns the declarative route registry
 * — the only authoritative statement of what the API exposes.
 */
export interface PublishedRoute {
  method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  path: string;
  owner: string;
  auth: "public" | "tenant" | "service";
  summary: string;
  tag: string;
}

export interface PublishedContract {
  service: string;
  version: string;
  routes: PublishedRoute[];
  baseUrl: string;
}

export function intelligenceBaseUrl(): string | null {
  const value = process.env.INTELLIGENCE_URL ?? process.env.NEXT_PUBLIC_INTELLIGENCE_URL;
  if (!value?.trim()) return null;
  try {
    const url = new URL(value.trim());
    const localHttp =
      url.protocol === "http:" && ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
    if (
      (!localHttp && url.protocol !== "https:") ||
      url.username ||
      url.password ||
      url.search ||
      url.hash ||
      url.pathname !== "/"
    )
      return null;
    return url.origin;
  } catch {
    return null;
  }
}

function record(value: unknown): Record<string, unknown> | null {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function text(value: unknown, maximum = 2_000): value is string {
  return typeof value === "string" && value.trim().length > 0 && value.length <= maximum;
}

/** Project only the published contract fields, never arbitrary owner response data. */
function parseContract(value: unknown): Omit<PublishedContract, "baseUrl"> | null {
  const body = record(value);
  if (
    body?.service !== "intelligence" ||
    !text(body.version, 100) ||
    !Array.isArray(body.routes) ||
    body.routes.length > 1_000
  )
    return null;
  const routes: PublishedRoute[] = [];
  const keys = new Set<string>();
  for (const entry of body.routes) {
    const row = record(entry);
    if (
      !row ||
      !["GET", "POST", "PUT", "PATCH", "DELETE"].includes(String(row.method)) ||
      !text(row.path) ||
      !row.path.startsWith("/") ||
      row.path.startsWith("//") ||
      !text(row.owner, 100) ||
      !["public", "tenant", "service"].includes(String(row.auth)) ||
      !text(row.summary) ||
      !text(row.tag, 100)
    )
      return null;
    const key = `${row.method} ${row.path}`;
    if (keys.has(key)) return null;
    keys.add(key);
    routes.push({
      method: row.method as PublishedRoute["method"],
      path: row.path,
      owner: row.owner,
      auth: row.auth as PublishedRoute["auth"],
      summary: row.summary,
      tag: row.tag,
    });
  }
  return { service: body.service, version: body.version, routes };
}

export async function readPublishedContract(): Promise<OperationalState<PublishedContract>> {
  const base = intelligenceBaseUrl();
  const src: SourceRef = {
    name: "intelligence /v1/contract",
    contract: "GET /v1/contract (public)",
    href: base ? `${base}/v1/contract` : undefined,
  };
  if (!base) {
    return unbound("Published contract", "Set INTELLIGENCE_URL to the intelligence worker origin.");
  }
  try {
    const res = await fetch(`${base}/v1/contract`, {
      cache: "no-store",
      redirect: "manual",
      signal: AbortSignal.timeout(8_000),
      headers: { accept: "application/json" },
    });
    if (!res.ok) {
      return errorState(src, "intelligence /v1/contract", `HTTP ${res.status}`);
    }
    const body = parseContract(await res.json());
    if (!body)
      return errorState(
        src,
        "intelligence /v1/contract",
        "The owner returned an invalid published contract. Reload to try again."
      );
    return ok({ ...body, baseUrl: base }, { ...src, verifiedAt: new Date().toISOString() });
  } catch {
    return errorState(
      src,
      "intelligence /v1/contract",
      "The published contract could not be reached or read. Reload to try again."
    );
  }
}
