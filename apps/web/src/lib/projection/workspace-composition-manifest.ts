/**
 * Frontend workspace composition manifest.
 *
 * This is deliberately not provider/runtime activation. The Configuration
 * Manager's effective UI configuration (today: the projection, then tenant
 * product config, then an explicit bootstrap profile) is compiled here into
 * component bindings. The shell materializes those bindings and the router can
 * select only from that materialized set.
 *
 * Provider bindings, credentials, health checks and connected-capability
 * activation remain backend concerns. Keeping this boundary narrow prevents a
 * UI route from silently becoming configuration authority.
 */

import type { NavItem, NavSection } from "@/components/l1/workspace/workspace-config";

export type WorkspaceCompositionSource = "projection" | "tenant-product" | "bootstrap";
export type WorkspaceCompositionView = "WORK" | "PERSONAL";

export interface WorkspaceComponentBinding extends NavItem {
  /** The configuration source that authorized this UI binding. */
  source: WorkspaceCompositionSource;
}

export interface EffectiveWorkspaceCompositionConfig {
  kind: "effective-workspace-composition";
  source: WorkspaceCompositionSource;
  view: WorkspaceCompositionView;
  navigation: NavSection[];
  bindings: WorkspaceComponentBinding[];
  configVersion: string;
}

export interface ActivatedWorkspaceCompositionManifest {
  /** Explicitly distinguishes browser composition from provider activation. */
  kind: "frontend-workspace-composition";
  source: WorkspaceCompositionSource;
  view: WorkspaceCompositionView;
  navigation: NavSection[];
  bindings: WorkspaceComponentBinding[];
  configVersion: string;
}

export interface CompileWorkspaceCompositionInput {
  view: WorkspaceCompositionView;
  /** Gateway-resolved, role/depth/entitlement-projected navigation. */
  projectedNavigation: NavSection[];
  /** Tenant product navigation when a projection is not yet available. */
  tenantProductNavigation: NavSection[];
  /** Deliberate local/bootstrap configuration, never an implicit route fallback. */
  bootstrapNavigation: NavSection[];
}

function selectConfiguredNavigation(input: CompileWorkspaceCompositionInput): {
  source: WorkspaceCompositionSource;
  navigation: NavSection[];
} {
  if (input.projectedNavigation.length > 0) {
    return { source: "projection", navigation: input.projectedNavigation };
  }
  if (input.tenantProductNavigation.length > 0) {
    return { source: "tenant-product", navigation: input.tenantProductNavigation };
  }
  return { source: "bootstrap", navigation: input.bootstrapNavigation };
}

function stableBindings(
  navigation: NavSection[],
  source: WorkspaceCompositionSource
): WorkspaceComponentBinding[] {
  const seen = new Set<string>();
  const bindings: WorkspaceComponentBinding[] = [];

  for (const section of navigation) {
    for (const item of section.items) {
      const key = `${item.id}::${item.path}`;
      if (seen.has(key)) continue;
      seen.add(key);
      bindings.push({ ...item, source });
    }
  }

  return bindings;
}

function buildConfigVersion(
  source: WorkspaceCompositionSource,
  view: WorkspaceCompositionView,
  bindings: WorkspaceComponentBinding[]
): string {
  return `${source}:${view}:${bindings.map((binding) => `${binding.id}@${binding.path}`).join("|")}`;
}

/**
 * Configuration compiler for the browser's component composition. Precedence
 * is intentional: effective projection → tenant product configuration →
 * explicit bootstrap profile. Routing is not consulted here.
 */
export function compileWorkspaceComposition(
  input: CompileWorkspaceCompositionInput
): EffectiveWorkspaceCompositionConfig {
  const { source, navigation } = selectConfiguredNavigation(input);
  const bindings = stableBindings(navigation, source);

  return {
    kind: "effective-workspace-composition",
    source,
    view: input.view,
    navigation,
    bindings,
    configVersion: buildConfigVersion(source, input.view, bindings),
  };
}

/**
 * Materialize only configured modules that actually have a browser component
 * binding in the current shell. This is the frontend equivalent of activation:
 * it does not probe, choose or activate providers.
 */
export function materializeWorkspaceComposition(
  config: EffectiveWorkspaceCompositionConfig,
  availableModuleIds: Iterable<string>
): ActivatedWorkspaceCompositionManifest {
  const available = new Set(availableModuleIds);
  const bindings = config.bindings.filter((binding) => available.has(binding.id));
  const allowedBindingKeys = new Set(bindings.map((binding) => `${binding.id}::${binding.path}`));
  const navigation = config.navigation
    .map((section) => ({
      ...section,
      items: section.items.filter((item) => allowedBindingKeys.has(`${item.id}::${item.path}`)),
    }))
    .filter((section) => section.items.length > 0);

  return {
    kind: "frontend-workspace-composition",
    source: config.source,
    view: config.view,
    navigation,
    bindings,
    configVersion: buildConfigVersion(config.source, config.view, bindings),
  };
}

function pathname(path: string): string {
  return path.split(/[?#]/, 1)[0] || "/";
}

/** True only when a configured component was successfully materialized. */
export function isModuleActivated(
  manifest: ActivatedWorkspaceCompositionManifest,
  moduleId: string,
  path?: string
): boolean {
  const requestedPath = path ? pathname(path) : undefined;
  return manifest.bindings.some(
    (binding) =>
      binding.id === moduleId && (!requestedPath || pathname(binding.path) === requestedPath)
  );
}

/**
 * Routing Manager boundary for browser navigation. It may select an activated
 * binding, or return the configured fallback. It can never select a module
 * merely because a static component loader happens to exist.
 */
export function selectActivatedWorkspaceRoute(
  manifest: ActivatedWorkspaceCompositionManifest,
  requestedPath: string,
  preferredFallbackPath?: string
): string | null {
  const requestedPathname = pathname(requestedPath);
  const requested = manifest.bindings.find(
    (binding) => pathname(binding.path) === requestedPathname
  );
  if (requested) return requestedPath;

  if (preferredFallbackPath) {
    const preferredPathname = pathname(preferredFallbackPath);
    const preferred = manifest.bindings.find(
      (binding) => pathname(binding.path) === preferredPathname
    );
    if (preferred) return preferred.path;
  }

  return manifest.bindings[0]?.path ?? null;
}
