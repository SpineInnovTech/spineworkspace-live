/**
 * Entry context — request-level, non-authoritative landing hints.
 *
 *   The subdomain requests context; it never grants context.
 *
 * The hostname may express which projection the caller would like to land on.
 * It never establishes tenant identity, user identity, role, department
 * authorization, or workspace authority. Those are resolved server-side by
 * OneAuth (identity) and the Gateway (tenant/workspace/grants).
 *
 * The grammar itself lives in `@spineworkspace/workbench-config` so the Gateway
 * and the web proxy cannot drift apart.
 */

import {
  parseEntryHostname as parseSharedEntryHostname,
  isVercelDeploymentHostname,
  shouldLenientlyClassifyUnknownHosts,
  type EntryHost,
  type EntryHostKind,
} from "@spineworkspace/workbench-config";

import type { ProjectionId } from "./projection-registry/types";
import { PROJECTION_REGISTRY } from "./projection-registry/registry";

export type { EntryHost, EntryHostKind };

export const PROJECTION_HINT_HEADER = "x-iw-projection-hint";
/** Proxy-owned request intent; never identity or authorization. */
export const WORKSPACE_PATH_HEADER = "x-iw-request-path";

export const TENANT_SLUG_HINT_HEADER = "x-iw-tenant-slug-hint";

export const STRIPPED_ENTRY_HEADERS = [
  WORKSPACE_PATH_HEADER,
  PROJECTION_HINT_HEADER,
  TENANT_SLUG_HINT_HEADER,
  "x-projection-id",
  "x-department",
  "x-department-subdomain",
] as const;

export function parseEntryHostname(input: string): EntryHost {
  if (isVercelDeploymentHostname(input, process.env)) {
    return { kind: "preview", hostname: input.toLowerCase(), projectionHint: null, tenantSlugHint: null, lane: "prod" };
  }
  const shared = parseSharedEntryHostname(input);
  if (shared.kind === "invalid" && shouldLenientlyClassifyUnknownHosts(process.env)) {
    return { kind: "preview", hostname: input.toLowerCase(), projectionHint: null, tenantSlugHint: null, lane: "prod" };
  }
  return shared;
}

export function projectionLandingPath(projectionId: ProjectionId): string | null {
  const manifest = PROJECTION_REGISTRY[projectionId];
  const landing = manifest?.views?.[0]?.path;
  return landing ? `/${landing}` : null;
}
