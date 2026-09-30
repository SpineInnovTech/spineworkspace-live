import { banner, valueToTS } from "../generator.js";
import type { RoleIndexEntry, ViewRegistryEntry } from "../types.js";
import type { RoleConfig, RoleId, ConnectorCategory } from "@spineworkspace/workbench-config";

interface WritableRoleConfig extends RoleConfig {
  projectionViewIds: string[];
}

const ROLE_CONFIG_NAMES = [
  "founderConfig",
  "customerSuccessConfig",
  "salesConfig",
  "supportConfig",
  "projectManagementConfig",
  "marketingConfig",
  "businessOperationsConfig",
  "technologyConfig",
  "humanResourcesConfig",
  "financeConfig",
  "legalConfig",
  "personalConfig",
] as const;

export function generateRolesArtifact(
  roleIndex: RoleIndexEntry[],
  views: ViewRegistryEntry[],
  spreadsheetVersion: string
): string {
  const viewsByRole = groupViewsByRole(views);

  const configs: WritableRoleConfig[] = roleIndex.map((entry) => ({
    id: entry.canonicalRoleId as RoleId,
    label: entry.roleName,
    shortLabel: entry.roleName,
    description: entry.department,
    modules: ["home"],
    connectedSystems: [],
    aiCapabilities: [],
    operationalFeatures: [],
    mcpCapabilities: [],
    spineProjection: entry.canonicalRoleId,
    defaultRole: "admin",
    department: entry.department,
    personas: entry.personas,
    primaryEntity: entry.primaryEntity,
    workbookFile: entry.workbookFile,
    connectorCategories: (entry.connectorCategories || []) as ConnectorCategory[],
    projectionViewIds: viewsByRole[entry.roleKey] ?? [],
  }));

  const roleIndexRows = roleIndex.map((entry) => ({
    roleName: entry.roleName,
    roleKey: entry.roleKey,
    canonicalRoleId: entry.canonicalRoleId,
    department: entry.department,
    personas: entry.personas,
    primaryEntity: entry.primaryEntity,
    entityCount: viewsByRole[entry.roleKey]?.length ?? 0,
    connectorCategories: entry.connectorCategories,
    workbookFile: entry.workbookFile,
    status: entry.status,
  }));

  const lines = [
    banner(spreadsheetVersion),
    `import type { RoleConfig, RoleId } from "../types.js";`,
    `import {`,
    ...ROLE_CONFIG_NAMES.map((name) => `  ${name},`),
    `} from "../roles.js";`,
    ``,
    `const DEFAULT_ROLE_CONFIGS: Record<RoleId, RoleConfig | undefined> = {`,
    `  founder: founderConfig,`,
    `  "customer-success": customerSuccessConfig,`,
    `  sales: salesConfig,`,
    `  support: supportConfig,`,
    `  "project-management": projectManagementConfig,`,
    `  marketing: marketingConfig,`,
    `  "business-operations": businessOperationsConfig,`,
    `  technology: technologyConfig,`,
    `  "human-resources": humanResourcesConfig,`,
    `  finance: financeConfig,`,
    `  legal: legalConfig,`,
    `  personal: personalConfig,`,
    `};`,
    ``,
    roleConfigsSection(configs),
    "",
    roleIndexSection(roleIndexRows),
    "",
    `/** All canonically generated role IDs. */`,
    `export const generatedRoleIds = Object.keys(roleConfigs) as RoleId[];`,
    "",
  ];

  return lines.join("\n");
}

function roleIndexSection(rows: unknown[]) {
  return [
    `/** Canonical role workbook index (from the master role workbook). */`,
    `export const ROLE_INDEX = ${valueToTS(rows)};`,
  ].join("\n");
}

function roleConfigsSection(configs: WritableRoleConfig[]) {
  const entries = configs
    .map((cfg) => {
      const defaultKeyExpression = `DEFAULT_ROLE_CONFIGS[${JSON.stringify(cfg.id)}]`;
      return [
        `  ${JSON.stringify(cfg.id)}: {`,
        `    ...${defaultKeyExpression},`,
        `    id: ${JSON.stringify(cfg.id)},`,
        `    label: ${JSON.stringify(cfg.label)},`,
        `    shortLabel: ${defaultKeyExpression}?.shortLabel ?? ${JSON.stringify(cfg.shortLabel)},`,
        `    description: ${defaultKeyExpression}?.description ?? ${JSON.stringify(cfg.description)},`,
        `    department: ${JSON.stringify(cfg.department)},`,
        `    personas: ${valueToTS(cfg.personas)},`,
        `    primaryEntity: ${JSON.stringify(cfg.primaryEntity)},`,
        `    workbookFile: ${JSON.stringify(cfg.workbookFile)},`,
        `    projectionViewIds: ${valueToTS(cfg.projectionViewIds)},`,
        `  } as unknown as WritableRoleConfig,`,
      ].join("\n");
    })
    .join("\n");

  return [
    `interface WritableRoleConfig extends RoleConfig {`,
    `  projectionViewIds: readonly string[];`,
    `}`,
    ``,
    `/** Canonical role configurations generated from the workbench spreadsheets. */`,
    `export const roleConfigs: Record<RoleId, WritableRoleConfig> = {`,
    entries,
    `};`,
  ].join("\n");
}

function groupViewsByRole(views: ViewRegistryEntry[]): Record<string, string[]> {
  const map: Record<string, string[]> = {};
  for (const view of views) {
    const list = map[view.roleKey] ?? [];
    list.push(view.viewId);
    map[view.roleKey] = list;
  }
  return Object.fromEntries(Object.entries(map).map(([k, v]) => [k, v.sort()]));
}
