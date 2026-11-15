/**
 * Subdomain resolution — the bridge between the browser entry hostname and
 * the non-authoritative projection hint that the workspace layout consumes.
 *
 * The hostname MAY request a projection. It MUST NEVER establish tenant
 * identity, user identity, role, department authorization, or workspace
 * authority. Those are resolved server-side by OneAuth (identity) and the
 * Gateway (tenant/workspace/grants).
 *
 * This module wraps `parseEntryHostname` from `@spineworkspace/workbench-config`
 * so the middleware and any server-side consumer share a single resolver.
 */

import {
  parseEntryHostname,
  type EntryHost,
  type EntryHostKind,
} from "@spineworkspace/workbench-config";

import { PROJECTION_HINT_HEADER, TENANT_SLUG_HINT_HEADER } from "@/lib/entry-context";
import type { ProjectionId } from "@/lib/projection-registry/types";

export { PROJECTION_HINT_HEADER, TENANT_SLUG_HINT_HEADER };
export type { EntryHost, EntryHostKind };

export interface SubdomainResolution {
  /** The raw hostname that was parsed. */
  hostname: string | null;
  /** What kind of entry host this is (canonical, projection, tenant-projection, preview, invalid). */
  kind: EntryHostKind;
  /** Non-authoritative projection request. Never an authorization decision. */
  projectionHint: ProjectionId | null;
  /** Non-authoritative tenant slug request. Never a tenant identity. */
  tenantSlugHint: string | null;
}

/**
 * Resolve a browser entry hostname into a non-authoritative subdomain
 * resolution.
 *
 * Recognized shapes (from `parseEntryHostname`):
 *   spineworkspace.com                    → canonical
 *   app.spineworkspace.com                → canonical (reserved label)
 *   sales.spineworkspace.com              → projection
 *   acme--sales.spineworkspace.com        → tenant-projection
 *   localhost:3000                        → preview
 *
 * In preview/localhost mode the resolution returns null hints — the
 * projection is resolved by the Gateway based on auth state, not by the
 * hostname.
 */
export function resolveSubdomainFromHost(hostname: string): SubdomainResolution {
  const entryHost = parseEntryHostname(hostname);
  return {
    hostname: entryHost.hostname,
    kind: entryHost.kind,
    projectionHint: entryHost.projectionHint,
    tenantSlugHint: entryHost.tenantSlugHint,
  };
}

/**
 * Returns true when the resolved subdomain carries a projection hint that
 * the workspace layout should consume. Preview and canonical hosts do not.
 */
export function hasProjectionHint(resolution: SubdomainResolution): boolean {
  return resolution.projectionHint !== null;
}
