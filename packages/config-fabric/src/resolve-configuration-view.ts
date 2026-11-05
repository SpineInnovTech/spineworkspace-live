import { createHash } from "node:crypto";

import { canonicalJsonString } from "./canonical-json.ts";
import { CONFIGURATION_VIEW_LANE_VERSION } from "./constants.ts";
import type {
  ConfigurationViewLevel,
  LoadedConfigurationView,
} from "./load-configuration-views.ts";

export type ConfigurationViewScope = {
  organizationId?: string;
  userId?: string;
};

export type ResolvedConfigurationView = {
  scope: ConfigurationViewScope;
  /** Merged view body (spec minus scope) — what this scope will see. */
  view: Record<string, unknown>;
  layers: string[];
  contributingViews: Array<{ id: string; version?: string; level: ConfigurationViewLevel }>;
  /** Hash of this resolved scope view. Distinct from the lane hash `tenantViewSha`. */
  resolvedViewSha: string;
};

export class ConfigurationViewResolutionError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ConfigurationViewResolutionError";
  }
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

/** Objects merge recursively; arrays and scalars replace (contract § Tenant view lane). */
function deepMerge(
  base: Record<string, unknown>,
  overlay: Record<string, unknown>
): Record<string, unknown> {
  const out: Record<string, unknown> = { ...base };
  for (const [key, value] of Object.entries(overlay)) {
    const prior = out[key];
    out[key] = isPlainObject(value) && isPlainObject(prior) ? deepMerge(prior, value) : value;
  }
  return out;
}

function expandExtendsChain(
  view: LoadedConfigurationView,
  byId: Map<string, LoadedConfigurationView>,
  visiting: Set<string>
): LoadedConfigurationView[] {
  const id = view.manifest.metadata.id;
  if (visiting.has(id)) {
    throw new ConfigurationViewResolutionError(`cyclic extends at view: ${id}`);
  }
  visiting.add(id);

  const chain: LoadedConfigurationView[] = [];
  for (const ext of view.manifest.extends ?? []) {
    const parent = byId.get(ext);
    if (!parent) {
      throw new ConfigurationViewResolutionError(`extends reference not found: ${ext} (from ${id})`);
    }
    chain.push(...expandExtendsChain(parent, byId, visiting));
  }
  chain.push(view);

  visiting.delete(id);
  return chain;
}

function sha256Hex(payload: unknown): string {
  return createHash("sha256").update(canonicalJsonString(payload)).digest("hex");
}

function selectSingle(
  candidates: LoadedConfigurationView[],
  describe: string
): LoadedConfigurationView | undefined {
  if (candidates.length > 1) {
    const ids = candidates.map((c) => c.manifest.metadata.id).join(", ");
    throw new ConfigurationViewResolutionError(
      `ambiguous ${describe}: ${ids}. Exactly one view may match a scope.`
    );
  }
  return candidates[0];
}

/**
 * Resolve the tenant view lane for one scope: base → organization → user.
 * Later layers win. An empty view set resolves to an empty view with a stable hash.
 */
export function resolveConfigurationView(input: {
  views: LoadedConfigurationView[];
  scope: ConfigurationViewScope;
}): ResolvedConfigurationView {
  const { views, scope } = input;
  const byId = new Map(views.map((v) => [v.manifest.metadata.id, v]));

  const baseViews = views
    .filter((v) => v.manifest.spec.scope.level === "base")
    .sort((a, b) => a.manifest.metadata.id.localeCompare(b.manifest.metadata.id));

  const orgView = scope.organizationId
    ? selectSingle(
        views.filter(
          (v) =>
            v.manifest.spec.scope.level === "organization" &&
            v.manifest.spec.scope.organizationId === scope.organizationId
        ),
        `organization view for ${scope.organizationId}`
      )
    : undefined;

  const userView =
    scope.organizationId && scope.userId
      ? selectSingle(
          views.filter(
            (v) =>
              v.manifest.spec.scope.level === "user" &&
              v.manifest.spec.scope.organizationId === scope.organizationId &&
              v.manifest.spec.scope.userId === scope.userId
          ),
          `user view for ${scope.organizationId}/${scope.userId}`
        )
      : undefined;

  const ordered: LoadedConfigurationView[] = [];
  const applied = new Set<string>();
  const apply = (view: LoadedConfigurationView): void => {
    for (const item of expandExtendsChain(view, byId, new Set())) {
      const id = item.manifest.metadata.id;
      if (applied.has(id)) continue;
      applied.add(id);
      ordered.push(item);
    }
  };

  baseViews.forEach(apply);
  if (orgView) apply(orgView);
  if (userView) apply(userView);

  let merged: Record<string, unknown> = {};
  for (const view of ordered) {
    const { scope: _scope, ...body } = view.manifest.spec;
    merged = deepMerge(merged, body);
  }

  const contributingViews = ordered.map((v) => ({
    id: v.manifest.metadata.id,
    version: v.manifest.metadata.version,
    level: v.manifest.spec.scope.level,
  }));

  const resolvedViewSha = sha256Hex({
    laneVersion: CONFIGURATION_VIEW_LANE_VERSION,
    fabric: "tenant-views",
    scope,
    view: merged,
    contributingViews,
  });

  return {
    scope,
    view: merged,
    layers: ordered.map((v) => `config/fabric/views:${v.manifest.metadata.id}`),
    contributingViews,
    resolvedViewSha,
  };
}
