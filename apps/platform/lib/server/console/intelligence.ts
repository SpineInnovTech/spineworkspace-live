import "server-only";

import { errorState, ok, unbound, type OperationalState, type SourceRef } from "@spineworkspace/design-system";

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
  return value && value.trim().length > 0 ? value.trim().replace(/\/+$/, "") : null;
}

export async function readPublishedContract(): Promise<OperationalState<PublishedContract>> {
  const base = intelligenceBaseUrl();
  const src: SourceRef = {
    name: "intelligence /v1/contract",
    contract: "GET /v1/contract (public)",
    verifiedAt: new Date().toISOString(),
    href: base ? `${base}/v1/contract` : undefined,
  };
  if (!base) {
    return unbound("Published contract", "Set INTELLIGENCE_URL to the intelligence worker origin.");
  }
  try {
    const res = await fetch(`${base}/v1/contract`, { cache: "no-store" });
    if (!res.ok) {
      return errorState(src, "intelligence /v1/contract", `HTTP ${res.status}`);
    }
    const body = (await res.json()) as Omit<PublishedContract, "baseUrl">;
    return ok({ ...body, baseUrl: base }, src);
  } catch (err) {
    return errorState(src, "intelligence /v1/contract", err instanceof Error ? err.message : String(err));
  }
}
