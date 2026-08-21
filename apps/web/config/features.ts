/**
 * Feature Configuration for Spine Workspace Runtime
 * 
 * This file defines all feature flags and capabilities for the application.
 */

/**
 * Feature categories.
 */
export type FeatureCategory = 
  | "core"
  | "projection"
  | "twin"
  | "canvas"
  | "governance"
  | "search"
  | "knowledge"
  | "memory"
  | "integrations"
  | "experimental";

/**
 * Feature configuration interface.
 */
export interface FeatureConfig {
  /** Feature ID */
  id: string;
  /** Feature name */
  name: string;
  /** Feature description */
  description: string;
  /** Feature category */
  category: FeatureCategory;
  /** Whether feature is enabled by default */
  defaultEnabled: boolean;
  /** Whether feature is stable (not experimental) */
  stable: boolean;
  /** Feature dependencies */
  dependencies?: string[];
  /** Feature conflicts */
  conflicts?: string[];
  /** Rollout percentage (0-100) */
  rolloutPercentage?: number;
  /** Feature metadata */
  metadata?: Record<string, unknown>;
}

/**
 * All feature configurations.
 */
export const features: Record<string, FeatureConfig> = {
  // Core features
  "core.authentication": {
    id: "core.authentication",
    name: "Authentication",
    description: "User authentication and session management",
    category: "core",
    defaultEnabled: true,
    stable: true,
  },
  "core.workspace": {
    id: "core.workspace",
    name: "Workspace",
    description: "Workspace selection and management",
    category: "core",
    defaultEnabled: true,
    stable: true,
  },
  "core.projection": {
    id: "core.projection",
    name: "Projection Hosting",
    description: "Host and render projections",
    category: "core",
    defaultEnabled: true,
    stable: true,
  },
  "core.navigation": {
    id: "core.navigation",
    name: "Navigation",
    description: "Dynamic navigation based on projections",
    category: "core",
    defaultEnabled: true,
    stable: true,
  },

  // Projection features
  "projection.dynamic": {
    id: "projection.dynamic",
    name: "Dynamic Projections",
    description: "Dynamically resolve and render projections",
    category: "projection",
    defaultEnabled: true,
    stable: true,
    dependencies: ["core.projection"],
  },
  "projection.views": {
    id: "projection.views",
    name: "Projection Views",
    description: "Support for multiple view types in projections",
    category: "projection",
    defaultEnabled: true,
    stable: true,
    dependencies: ["core.projection"],
  },
  "projection.entities": {
    id: "projection.entities",
    name: "Entity Views",
    description: "Entity detail views within projections",
    category: "projection",
    defaultEnabled: true,
    stable: true,
    dependencies: ["core.projection"],
  },

  // Twin features
  "twin.basic": {
    id: "twin.basic",
    name: "Twin Basic",
    description: "Basic Twin functionality (Ask, Assign)",
    category: "twin",
    defaultEnabled: true,
    stable: true,
  },
  "twin.check": {
    id: "twin.check",
    name: "Twin Check",
    description: "Twin proposal review and approval",
    category: "twin",
    defaultEnabled: true,
    stable: true,
    dependencies: ["twin.basic"],
  },
  "twin.advanced": {
    id: "twin.advanced",
    name: "Twin Advanced",
    description: "Advanced Twin features (multi-turn, context memory)",
    category: "twin",
    defaultEnabled: false,
    stable: false,
    dependencies: ["twin.basic", "twin.check"],
  },

  // Canvas features
  "canvas.basic": {
    id: "canvas.basic",
    name: "Canvas Basic",
    description: "Basic canvas composition",
    category: "canvas",
    defaultEnabled: true,
    stable: true,
  },
  "canvas.blocks": {
    id: "canvas.blocks",
    name: "Canvas Blocks",
    description: "Support for canvas blocks (entity, knowledge, timeline)",
    category: "canvas",
    defaultEnabled: true,
    stable: true,
    dependencies: ["canvas.basic"],
  },
  "canvas.collaboration": {
    id: "canvas.collaboration",
    name: "Canvas Collaboration",
    description: "Real-time collaboration on canvases",
    category: "canvas",
    defaultEnabled: false,
    stable: false,
    dependencies: ["canvas.basic"],
  },

  // Governance features
  "governance.basic": {
    id: "governance.basic",
    name: "Governance Basic",
    description: "Basic governance (approval gates, policy checks)",
    category: "governance",
    defaultEnabled: true,
    stable: true,
  },
  "governance.advanced": {
    id: "governance.advanced",
    name: "Governance Advanced",
    description: "Advanced governance (HITL, escalation, audit)",
    category: "governance",
    defaultEnabled: false,
    stable: false,
    dependencies: ["governance.basic"],
  },

  // Search features
  "search.basic": {
    id: "search.basic",
    name: "Search Basic",
    description: "Basic search across entities",
    category: "search",
    defaultEnabled: true,
    stable: true,
  },
  "search.semantic": {
    id: "search.semantic",
    name: "Semantic Search",
    description: "Semantic search with vector embeddings",
    category: "search",
    defaultEnabled: false,
    stable: false,
    dependencies: ["search.basic"],
  },
  "search.filters": {
    id: "search.filters",
    name: "Search Filters",
    description: "Advanced filtering in search",
    category: "search",
    defaultEnabled: true,
    stable: true,
    dependencies: ["search.basic"],
  },

  // Knowledge features
  "knowledge.basic": {
    id: "knowledge.basic",
    name: "Knowledge Basic",
    description: "Basic knowledge retrieval",
    category: "knowledge",
    defaultEnabled: true,
    stable: true,
  },
  "knowledge.graph": {
    id: "knowledge.graph",
    name: "Knowledge Graph",
    description: "Graph-based knowledge navigation",
    category: "knowledge",
    defaultEnabled: false,
    stable: false,
    dependencies: ["knowledge.basic"],
  },

  // Memory features
  "memory.basic": {
    id: "memory.basic",
    name: "Memory Basic",
    description: "Basic memory access",
    category: "memory",
    defaultEnabled: true,
    stable: true,
  },
  "memory.context": {
    id: "memory.context",
    name: "Context Memory",
    description: "Context-aware memory for Twin",
    category: "memory",
    defaultEnabled: true,
    stable: true,
    dependencies: ["memory.basic"],
  },

  // Integrations features
  "integrations.basic": {
    id: "integrations.basic",
    name: "Integrations Basic",
    description: "Basic integration management",
    category: "integrations",
    defaultEnabled: true,
    stable: true,
  },
  "integrations.advanced": {
    id: "integrations.advanced",
    name: "Integrations Advanced",
    description: "Advanced integration features (custom connectors, mappings)",
    category: "integrations",
    defaultEnabled: false,
    stable: false,
    dependencies: ["integrations.basic"],
  },

  // Experimental features
  "experimental.ai": {
    id: "experimental.ai",
    name: "Experimental AI",
    description: "Experimental AI features",
    category: "experimental",
    defaultEnabled: false,
    stable: false,
  },
  "experimental.voice": {
    id: "experimental.voice",
    name: "Experimental Voice",
    description: "Voice interface for Spine Workspace",
    category: "experimental",
    defaultEnabled: false,
    stable: false,
  },
};

/**
 * Get all features.
 */
export function getAllFeatures(): FeatureConfig[] {
  return Object.values(features);
}

/**
 * Get features by category.
 */
export function getFeaturesByCategory(category: FeatureCategory): FeatureConfig[] {
  return Object.values(features).filter((f) => f.category === category);
}

/**
 * Get a feature by ID.
 */
export function getFeature(featureId: string): FeatureConfig | undefined {
  return features[featureId];
}

/**
 * Check if a feature is enabled.
 */
export function isFeatureEnabled(featureId: string, overrides?: Record<string, boolean>): boolean {
  const feature = features[featureId];
  if (!feature) return false;

  // Check overrides first
  if (overrides?.[featureId] !== undefined) {
    return overrides[featureId];
  }

  return feature.defaultEnabled;
}

/**
 * Check if all dependencies for a feature are enabled.
 */
export function areDependenciesEnabled(featureId: string, overrides?: Record<string, boolean>): boolean {
  const feature = features[featureId];
  if (!feature || !feature.dependencies) return true;

  return feature.dependencies.every((dep) => isFeatureEnabled(dep, overrides));
}

/**
 * Check if any conflicts for a feature are enabled.
 */
export function areConflictsDisabled(featureId: string, overrides?: Record<string, boolean>): boolean {
  const feature = features[featureId];
  if (!feature || !feature.conflicts) return true;

  return feature.conflicts.every((conflict) => !isFeatureEnabled(conflict, overrides));
}

/**
 * Check if a feature can be enabled (all dependencies enabled, no conflicts).
 */
export function canEnableFeature(featureId: string, overrides?: Record<string, boolean>): boolean {
  return areDependenciesEnabled(featureId, overrides) && areConflictsDisabled(featureId, overrides);
}

/**
 * Get enabled features.
 */
export function getEnabledFeatures(overrides?: Record<string, boolean>): FeatureConfig[] {
  return Object.values(features).filter((f) => isFeatureEnabled(f.id, overrides));
}

/**
 * Get disabled features.
 */
export function getDisabledFeatures(overrides?: Record<string, boolean>): FeatureConfig[] {
  return Object.values(features).filter((f) => !isFeatureEnabled(f.id, overrides));
}

/**
 * Get features for a specific user/workspace.
 * This would typically check against a feature flag service.
 */
export function getFeaturesForContext(
  context: {
    userId?: string;
    workspaceId?: string;
    rolloutOverrides?: Record<string, boolean>;
  }
): Record<string, boolean> {
  const enabledFeatures: Record<string, boolean> = {};

  for (const [featureId, feature] of Object.entries(features)) {
    // Check if feature is enabled by default
    let enabled = feature.defaultEnabled;

    // Check rollout percentage
    if (feature.rolloutPercentage && feature.rolloutPercentage < 100) {
      // Simple hash-based rollout (in production, use a proper feature flag service)
      const hash = simpleHash(`${featureId}-${context.userId || ""}-${context.workspaceId || ""}`);
      const rolloutValue = (hash % 100);
      enabled = enabled && (rolloutValue < feature.rolloutPercentage);
    }

    // Apply overrides
    if (context.rolloutOverrides?.[featureId] !== undefined) {
      enabled = context.rolloutOverrides[featureId];
    }

    // Check dependencies
    if (enabled && feature.dependencies) {
      enabled = feature.dependencies.every((dep) => enabledFeatures[dep]);
    }

    // Check conflicts
    if (enabled && feature.conflicts) {
      enabled = feature.conflicts.every((conflict) => !enabledFeatures[conflict]);
    }

    enabledFeatures[featureId] = enabled;
  }

  return enabledFeatures;
}

/**
 * Simple hash function for rollout calculations.
 */
function simpleHash(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32-bit integer
  }
  return Math.abs(hash);
}
