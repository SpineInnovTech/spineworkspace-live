import { banner, GENERATED_GUARD_COMMENT, valueToTS } from "../generator.js";
import type { RoleEntityCoverageEntry } from "../types.js";

export function generateRoleEntityCoverageArtifact(
  coverage: RoleEntityCoverageEntry[],
  spreadsheetVersion: string
): string {
  const entitiesByRole = coverage.reduce<Record<string, string[]>>((acc, entry) => {
    if (!acc[entry.roleKey]) acc[entry.roleKey] = [];
    if (!acc[entry.roleKey].includes(entry.entity)) {
      acc[entry.roleKey].push(entry.entity);
    }
    return acc;
  }, {});

  const primaryEntities = coverage.reduce<Record<string, string>>((acc, entry) => {
    if (entry.isPrimary) {
      acc[entry.roleKey] = entry.entity;
    }
    return acc;
  }, {});

  const flowsByRoleEntity: Record<string, string> = {};
  for (const entry of coverage) {
    flowsByRoleEntity[`${entry.roleKey}:${entry.entity}`] = entry.flow;
  }

  return (
    [
      banner(spreadsheetVersion),
      GENERATED_GUARD_COMMENT,
      "",
      `/** One entry per role × entity × flow classification. */`,
      `export interface RoleEntityCoverage {`,
      `  roleKey: string;`,
      `  canonicalRoleId: string;`,
      `  department: string;`,
      `  entity: string;`,
      `  flow: string;`,
      `  primaryEntity: string;`,
      `  isPrimary: boolean;`,
      `  connectorCategories: readonly string[];`,
      `}`,
      "",
      `export const ROLE_ENTITY_COVERAGE: readonly RoleEntityCoverage[] = ${valueToTS(coverage)};`,
      "",
      `/** All entities assigned to each role. */`,
      `export const ROLE_ENTITIES: Readonly<Record<string, readonly string[]>> = ${valueToTS(entitiesByRole)};`,
      "",
      `/** The primary entity for each role. */`,
      `export const PRIMARY_ENTITY_BY_ROLE: Readonly<Record<string, string>> = ${valueToTS(primaryEntities)};`,
      "",
      `/** Entity flow classification keyed by \`{roleKey}:{entity}\`. */`,
      `export const ROLE_ENTITY_FLOWS: Readonly<Record<string, string>> = ${valueToTS(flowsByRoleEntity)};`,
      "",
    ].join("\n") + "\n"
  );
}
