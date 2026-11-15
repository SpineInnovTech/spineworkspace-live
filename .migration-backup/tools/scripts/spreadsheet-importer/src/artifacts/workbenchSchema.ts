import { banner, GENERATED_GUARD_COMMENT, valueToTS } from "../generator.js";
import type {
  RoleIndexEntry,
  ViewRegistryEntry,
  RoleEntityCoverageEntry,
  CanonicalLayerEntry,
  FrontendBackendChainEntry,
  UIPrimitiveEntry,
} from "../types.js";
import { toKebab } from "../spreadsheet.js";

export function generateWorkbenchSchemaArtifact(
  roleIndex: RoleIndexEntry[],
  views: ViewRegistryEntry[],
  roleEntities: RoleEntityCoverageEntry[],
  canonicalLayers: CanonicalLayerEntry[],
  frontendBackendChain: FrontendBackendChainEntry[],
  uiPrimitives: UIPrimitiveEntry[],
  spreadsheetVersion: string
): string {
  const sections = views.map((v) => ({
    id: v.viewId,
    roleKey: v.roleKey,
    canonicalRoleId: toKebab(v.roleKey),
    department: v.roleDepartment,
    section: v.section,
    uiPattern: v.uiPattern,
    priority: v.priority,
    primaryRecords: v.primaryRecords,
    acceptedAnchorKeys: v.acceptedAnchorKeys,
    tenantRoute: v.tenantRoute,
    contextScope: v.contextScope,
    freshness: v.freshness,
    editModel: v.editModel,
    twinTrigger: v.twinTrigger,
    projectionId: v.projectionId,
    status: v.status,
  }));

  const roleWorkbenchIds = roleIndex.map((r) => r.roleKey);
  const projectionIds = [...new Set(views.map((v) => v.projectionId))];
  const anchorKeys = [...new Set(views.flatMap((v) => v.acceptedAnchorKeys))].sort();
  const tenantRoutes = views.map((v) => v.tenantRoute);

  const primaryEntitiesByRole = roleEntities.reduce<Record<string, string>>((acc, entry) => {
    if (entry.isPrimary && !acc[entry.roleKey]) {
      acc[entry.roleKey] = entry.entity;
    }
    return acc;
  }, {});

  const sectionsByRole = sections.reduce<Record<string, typeof sections>>((acc, section) => {
    if (!acc[section.roleKey]) acc[section.roleKey] = [];
    acc[section.roleKey].push(section);
    return acc;
  }, {});

  const tenantViewContracts = views.map((v) => ({
    viewId: v.viewId,
    projectionId: v.projectionId,
    roleKey: v.roleKey,
    canonicalRoleId: toKebab(v.roleKey),
    section: v.section,
    acceptedAnchorKeys: v.acceptedAnchorKeys,
    tenantRoute: v.tenantRoute,
    returnBehavior: v.returnBehavior,
  }));

  const lines = [
    banner(spreadsheetVersion),
    GENERATED_GUARD_COMMENT,
    "",
    `/** Role workbench identifiers exactly as defined in the Role Index. */`,
    `export const ROLE_WORKBENCH_IDS: string[] = ${valueToTS(roleWorkbenchIds)};`,
    "",
    `/** Every projection ID registered across all role views. */`,
    `export const PROJECTION_IDS: string[] = ${valueToTS(projectionIds)};`,
    "",
    `/** Every accepted anchor key that can appear in an Active Context Bundle. */`,
    `export const ACCEPTED_ANCHOR_KEYS: string[] = ${valueToTS(anchorKeys)};`,
    "",
    `/** All tenant routes for registered role-projected views. */`,
    `export const TENANT_VIEW_ROUTES: string[] = ${valueToTS(tenantRoutes)};`,
    "",
    `/** Per-role primary entity as declared in the Role Entity Matrix. */`,
    `export const PRIMARY_ENTITY_BY_ROLE: Record<string, string> = ${valueToTS(primaryEntitiesByRole)};`,
    "",
    `/** A section definition combines role, projection, route and anchor metadata. */`,
    `export interface WorkbenchSectionDefinition {`,
    `  id: string;`,
    `  roleKey: string;`,
    `  canonicalRoleId: string;`,
    `  department: string;`,
    `  section: string;`,
    `  uiPattern: string;`,
    `  priority: string;`,
    `  primaryRecords: readonly string[];`,
    `  acceptedAnchorKeys: readonly string[];`,
    `  tenantRoute: string;`,
    `  contextScope: string;`,
    `  freshness: string;`,
    `  editModel: string;`,
    `  twinTrigger: string;`,
    `  projectionId: string;`,
    `  status: string;`,
    `}`,
    "",
    `export const WORKBENCH_SECTIONS: readonly WorkbenchSectionDefinition[] = ${valueToTS(sections)};`,
    "",
    `export const WORKBENCH_SECTIONS_BY_ROLE: Readonly<Record<string, readonly WorkbenchSectionDefinition[]>> = ${valueToTS(
      sectionsByRole
    )};`,
    "",
    `/** The tenant-linked view contract used by the Gateway route resolver. */`,
    `export interface TenantViewContract {`,
    `  viewId: string;`,
    `  projectionId: string;`,
    `  roleKey: string;`,
    `  canonicalRoleId: string;`,
    `  section: string;`,
    `  acceptedAnchorKeys: readonly string[];`,
    `  tenantRoute: string;`,
    `  returnBehavior: string;`,
    `}`,
    "",
    `export const TENANT_VIEW_CONTRACTS: readonly TenantViewContract[] = ${valueToTS(tenantViewContracts)};`,
    "",
    `export interface CanonicalLayerMapping {`,
    `  layer: string;`,
    `  responsibility: string;`,
    `  plane: string;`,
    `}`,
    "",
    `export const CANONICAL_LAYERS: readonly CanonicalLayerMapping[] = ${valueToTS(canonicalLayers)};`,
    "",
    `export interface FrontendBackendChainMapping {`,
    `  userUiEvent: string;`,
    `  canonicalBackendPath: string;`,
    `  mode: string;`,
    `}`,
    "",
    `export const FRONTEND_BACKEND_CHAIN: readonly FrontendBackendChainMapping[] = ${valueToTS(frontendBackendChain)};`,
    "",
    `export interface UIPrimitiveMapping {`,
    `  primitive: string;`,
    `  purpose: string;`,
    `  backendOwner: string;`,
    `  crudInteraction: string;`,
    `}`,
    "",
    `export const UI_PRIMITIVE_MAP: readonly UIPrimitiveMapping[] = ${valueToTS(uiPrimitives)};`,
    "",
    `/** Canonical Projection Manifest compiled from role, department, and context context. */`,
    `export interface ProjectionManifest {`,
    `  id: string;`,
    `  department: string;`,
    `  exposure: "tenant_workbench" | "internal_only";`,
    `  hostname?: string;`,
    `  requiredCapabilities?: readonly string[];`,
    `  defaultViews: readonly string[];`,
    `  defaultDocs?: readonly string[];`,
    `  entityTypes: readonly string[];`,
    `  contextPolicy: {`,
    `    anchorEntityType?: string;`,
    `    hydrationPolicy?: string;`,
    `    freshnessPolicy?: string;`,
    `    memoryPolicy?: string;`,
    `  };`,
    `  capabilityPolicy: {`,
    `    allowedActions?: readonly string[];`,
    `    approvalRequired?: boolean;`,
    `  };`,
    `  allowedRoles?: readonly string[];`,
    `  industries?: readonly string[];`,
    `}`,
    "",
    `/** Contextual intelligence policy replacing flat boolean flags. */`,
    `export interface IntelligencePolicy {`,
    `  canInvokeTwin: boolean;`,
    `  allowedReasoningScopes: readonly string[];`,
    `  allowedProposalTypes: readonly string[];`,
    `  approvalPolicy: string;`,
    `}`,
    "",
    `/** Bound entity access model keyed by projection and policy context. */`,
    `export interface ProjectionEntityBinding {`,
    `  projectionId: string;`,
    `  entityType: string;`,
    `  relationshipPaths?: readonly string[];`,
    `  fields?: readonly string[];`,
    `  accessPolicy: string;`,
    `}`,
    "",
  ];

  return lines.join("\n") + "\n";
}
