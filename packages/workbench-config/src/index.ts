/**
 * Workbench Config — canonical role→capability mappings.
 *
 * Frozen from the Workbench Matrix (July 17, 2026).
 */

export type {
  RoleId,
  ModuleId,
  ConnectedSystem,
  AiCapability,
  OperationalFeature,
  McpCapability,
  RoleConfig,
  ProjectionId,
  ProjectionViewKind,
  SharedHostDefinition,
  OperationalHostDefinition,
  WorkbenchHostResolution,
  ProjectionSourceField,
  ProjectionContextRequirement,
  ProjectionSourceView,
  ProjectionSourceBinding,
  ProjectionSourceWorkflow,
  ProjectionSourceManifest,
  ProjectionManifestSource,
  ProjectionProfileFieldPolicy,
  ProjectionContextLimits,
  ProjectionInteractionContext,
  ProjectionProfileAuthority,
  ProjectionDimensions,
  CommonNavigationItem,
  PlatformNavigationItem,
  ResolvedWorkView,
  ResolvedFieldVisibility,
  ResolvedBindingDescriptor,
  InteractionControl,
  ResolvedInteractionPolicy,
  ResolvedProjectionProfileStatus,
  ResolvedProjectionProfile,
} from "./types";

export { SHARED_HOSTS, normalizeWorkbenchHostname, resolveWorkbenchHost } from "./hosts";

export {
  COMMON_NAVIGATION,
  PLATFORM_NAVIGATION,
  resolveCommonNavigation,
  resolvePlatformNavigation,
} from "./navigation";

export {
  MAX_PROJECTION_CONTEXT_LIMITS,
  boundProjectionContextLimits,
  createEmptyProjectionProfile,
} from "./projection-profile";

export {
  founderConfig,
  customerSuccessConfig,
  salesConfig,
  supportConfig,
  projectManagementConfig,
  marketingConfig,
  businessOperationsConfig,
  technologyConfig,
  humanResourcesConfig,
  financeConfig,
  legalConfig,
  personalConfig,
  PLATFORM_MODULES,
} from "./roles";

import type { RoleConfig, RoleId } from "./types";
import {
  founderConfig,
  customerSuccessConfig,
  salesConfig,
  supportConfig,
  projectManagementConfig,
  marketingConfig,
  businessOperationsConfig,
  technologyConfig,
  humanResourcesConfig,
  financeConfig,
  legalConfig,
  personalConfig,
} from "./roles";

/** All role configurations indexed by RoleId. */
export const roleConfigs: Record<RoleId, RoleConfig> = {
  founder: founderConfig,
  "customer-success": customerSuccessConfig,
  sales: salesConfig,
  support: supportConfig,
  "project-management": projectManagementConfig,
  marketing: marketingConfig,
  "business-operations": businessOperationsConfig,
  technology: technologyConfig,
  "human-resources": humanResourcesConfig,
  finance: financeConfig,
  legal: legalConfig,
  personal: personalConfig,
};

/** Get role config by ID. */
export function getRoleConfig(roleId: RoleId): RoleConfig {
  return roleConfigs[roleId];
}

/** Get all role IDs. */
export function getAllRoleIds(): RoleId[] {
  return Object.keys(roleConfigs) as RoleId[];
}

/** Get role config for a CTXEnum value. */
export function getRoleForContext(ctx: string): RoleConfig | undefined {
  const ctxMap: Record<string, RoleId> = {
    CTX_CS: "customer-success",
    CTX_SALES: "sales",
    CTX_SUPPORT: "support",
    CTX_PM: "project-management",
    CTX_MARKETING: "marketing",
    CTX_BIZOPS: "business-operations",
    CTX_TECH: "technology",
    CTX_HR: "human-resources",
    CTX_FINANCE: "finance",
    CTX_LEGAL: "legal",
  };
  const roleId = ctxMap[ctx];
  return roleId ? roleConfigs[roleId] : undefined;
}
