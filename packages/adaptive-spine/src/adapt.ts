/**
 * 14A — Adaptive Spine Expansion and Projection Compilation Algorithm
 * Canonical: docs/architecture/14A_ADAPTIVE_SPINE_EXPANSION_ALGORITHM.md
 * Version: 1.1.0  Authority: IW Final Canonical Model + 27_DECISION_AND_CONFLICT_REGISTER
 *
 * Implements the frozen formula:
 *   STABLE CORE SPINE + ROLE + DEPARTMENT + INDUSTRY + CONNECTOR CATEGORY
 *   + ACTIVE CONTEXT + POLICY = PROJECTED USER WORKBENCH
 *
 * Adaptation expands semantic availability, source coverage, intelligence and projection.
 * It does NOT fork the Core Spine or perform ad hoc physical schema mutation.
 */

import type { AvailabilityGraph } from "./availability-graph";
import { recalculate as recalcAvailability } from "./availability-graph";

export type AdaptTrigger =
  | "onboarding_complete"
  | "tenant_config_change"
  | "user_join"
  | "role_change"
  | "department_change"
  | "industry_change"
  | "connector_installed"
  | "connector_reauthorized"
  | "connector_degraded"
  | "connector_revoked"
  | "connector_removed"
  | "provider_discovery"
  | "mapping_change"
  | "data_hydrated"
  | "freshness_expired"
  | "signal_detector_change"
  | "policy_change"
  | "active_context_change"
  | "memory_promoted"
  | "reconciliation";

export interface AdaptChange {
  trigger: AdaptTrigger;
  tenantId: string;
  workspaceId: string;
  userId: string;
  role?: string;
  department?: string;
  industry?: string;
  connectorManifest?: { provider: string; category: string; secondaryCategories?: string[] };
  connectionId?: string;
  activeContext?: Record<string, unknown>;
}

export interface AdaptInputs {
  tenantWorkspace: { tenantId: string; workspaceId: string };
  authority: { valid: boolean; tenantConfig: unknown; policy: unknown };
  connectorClass: { primary: string; secondary: string[] };
  discovery: unknown;
  bundles: unknown[];
  mappings: unknown;
  flowD: unknown;
  loaderRoutes: unknown;
  hydration: Map<string, { ok: boolean; source: string }>;
  availability: AvailabilityGraph;
  intelligence: unknown;
  capabilities: unknown;
  projection: unknown;
  context: unknown;
}

// Stage 0
export function scopeAffected(change: AdaptChange): Set<string> {
  // Dependency-graph scoping: invalidate only affected projection/tenant subgraph.
  // Connector-health change must not rebuild unrelated departments/tenants (14A Stage 0).
  return new Set([
    `tenant:${change.tenantId}`,
    `workspace:${change.workspaceId}`,
    `user:${change.userId}`,
    `trigger:${change.trigger}`,
  ]);
}

// Deterministic pseudocode from 14A
export async function adapt(
  change: AdaptChange,
  deps: {
    oneAuth: {
      resolve: (
        tenant: string,
        workspace: string,
        user: string
      ) => Promise<{ valid: boolean; tenantConfig: unknown; policy: unknown }>;
    };
    classify: (manifest?: AdaptChange["connectorManifest"]) => {
      primary: string;
      secondary: string[];
    };
    integrationManager: { discover: (connectionId?: string) => Promise<unknown> };
    extensionRegistry: {
      resolve: (
        connectorClass: { primary: string; secondary: string[] },
        tenantConfig: unknown
      ) => Promise<unknown[]>;
    };
    mappingRegistry: {
      bind: (discovery: unknown, bundles: unknown[], policy: unknown) => Promise<unknown>;
    };
    bindingValidator: {
      activate: (
        connectionId: string | undefined,
        mappings: unknown,
        authority: unknown
      ) => Promise<unknown>;
    };
    flowRouter: { compile: (flowD: unknown, mappings: unknown) => Promise<unknown> };
    loaderRuntime: {
      hydrate: (routes: unknown) => Promise<Map<string, { ok: boolean; source: string }>>;
    };
    intelligenceRegistry: { recalculate: (availability: AvailabilityGraph) => Promise<unknown> };
    capabilityFabric: {
      resolve: (
        availability: AvailabilityGraph,
        authority: unknown,
        activeContext: unknown
      ) => Promise<unknown>;
    };
    cache: { invalidate: (affected: Set<string>) => Promise<void> };
    retrievalIndex: { refresh: (affected: Set<string>) => Promise<void> };
    projectionEngine: { compile: (args: Record<string, unknown>) => Promise<unknown> };
    continuityContext: {
      rehydrate: (
        projection: unknown,
        capabilities: unknown,
        intelligence: unknown
      ) => Promise<unknown>;
    };
    workbench: { rehydrate: (projection: unknown, context: unknown) => Promise<unknown> };
    availability: AvailabilityGraph;
    freshnessPolicy: { ttlMs: number };
  }
): Promise<unknown> {
  const affected = scopeAffected(change);
  const authority = await deps.oneAuth.resolve(change.tenantId, change.workspaceId, change.userId);
  if (!authority.valid)
    throw new Error(
      "Stage 1: authority invalid — no projection or connector route may be compiled"
    );

  const connectorClass = deps.classify(change.connectorManifest);
  const discovery = await deps.integrationManager.discover(change.connectionId);
  const bundles = await deps.extensionRegistry.resolve(connectorClass, authority.tenantConfig);
  const mappings = await deps.mappingRegistry.bind(discovery, bundles, authority.policy);
  const flowD = await deps.bindingValidator.activate(change.connectionId, mappings, authority);

  const loaderRoutes = await deps.flowRouter.compile(flowD, mappings);
  const hydration = await deps.loaderRuntime.hydrate(loaderRoutes);

  const availability = recalcAvailability(
    affected,
    deps.availability,
    hydration,
    deps.freshnessPolicy
  );
  const intelligence = await deps.intelligenceRegistry.recalculate(availability);
  const capabilities = await deps.capabilityFabric.resolve(
    availability,
    authority,
    change.activeContext
  );

  await deps.cache.invalidate(affected);
  await deps.retrievalIndex.refresh(affected);

  const projection = await deps.projectionEngine.compile({
    base: "global",
    departmentOverlay: change.department,
    industryOverlay: change.industry,
    roleOverlay: change.role,
    availability,
    tenantOverride: authority.tenantConfig,
    userPreference: {},
    activeContext: change.activeContext,
    governanceFilter: authority.policy,
  });

  const context = await deps.continuityContext.rehydrate(projection, capabilities, intelligence);
  return deps.workbench.rehydrate(projection, context);
}
