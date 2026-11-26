import { readFile, readdir } from "node:fs/promises";
import path from "node:path";

/** Substrings that tie code to the legacy infra config tree (not EffectiveConfig input). */
export const INFRA_CONFIG_NEEDLE = "infra/config";

/**
 * Transitional seed + inventory tooling only (URL-P2-A).
 * @type {ReadonlySet<string>}
 */
export const INFRA_CONFIG_REFERENCE_ALLOWLIST = new Set([
  "scripts/bootstrap/seed-connector-catalog.ts",
  "scripts/bootstrap/seed-connector-catalog-d1.ts",
  "scripts/bootstrap/seed-d1-connector-catalog.ts",
  "scripts/bootstrap/seed-marketplace-apps.ts",
  "scripts/lib/connector-seed-catalog.ts",
  "scripts/validate/check-infrastructure-config-fabric.mjs",
  "scripts/validate/check-infrastructure-config-fabric.test.mjs",
  "scripts/inventory/infrastructure-config-inventory.mjs",
  "scripts/inventory/infrastructure-config-reference-graph.mjs",
  "scripts/validate/check-developer-entry-points-alignment.mjs",
  "scripts/validate/check-developer-entry-points-alignment.test.mjs",
  "scripts/lib/infrastructure-config-inventory-lib.mjs",
  "scripts/lib/infrastructure-config-parity-lib.mjs",
  "scripts/lib/infrastructure-config-reference-graph-lib.mjs",
  "scripts/lib/developer-entry-points-alignment-lib.mjs",
]);

/** Runtime product code — zero legacy infra config paths. */
export const RUNTIME_SCAN_ROOTS = [
  { dir: "services", skipDirNames: new Set(["node_modules", ".git"]) },
  { dir: "packages", skipDirNames: new Set(["node_modules", ".git"]) },
  {
    dir: "apps",
    skipDirNames: new Set(["node_modules", ".git", "docs"]),
    skipPathPrefixes: ["apps/docs/"],
  },
];

const CODE_FILE_RE = /\.(ts|tsx|mjs|js)$/;

/** @param {string} source */
export function runtimeSourceReferencesInfraConfig(source) {
  return source.includes(INFRA_CONFIG_NEEDLE);
}

/**
 * @param {string} root
 * @returns {Promise<string[]>}
 */
export async function checkDeveloperEntryPointsAlignment(root) {
  /** @type {string[]} */
  const violations = [];

  const repoRoot = path.resolve(root);
  for (const { dir, skipDirNames, skipPathPrefixes = [] } of RUNTIME_SCAN_ROOTS) {
    await walkRuntime(repoRoot, path.join(repoRoot, dir), dir, skipDirNames, skipPathPrefixes, violations);
  }

  await walkScripts(root, violations);

  return violations;
}

/**
 * @param {string} root
 * @param {string} absDir
 * @param {string} relPrefix
 * @param {Set<string>} skipDirNames
 * @param {string[]} skipPathPrefixes
 * @param {string[]} violations
 */
async function walkRuntime(root, absDir, relPrefix, skipDirNames, skipPathPrefixes, violations) {
  let entries;
  try {
    entries = await readdir(absDir, { withFileTypes: true });
  } catch {
    return;
  }

  for (const entry of entries) {
    const rel = `${relPrefix}/${entry.name}`;
    if (skipPathPrefixes.some((p) => rel.startsWith(p))) continue;

    const full = path.join(absDir, entry.name);
    if (entry.isDirectory()) {
      if (skipDirNames.has(entry.name)) continue;
      await walkRuntime(root, full, rel, skipDirNames, skipPathPrefixes, violations);
    } else if (entry.isFile() && CODE_FILE_RE.test(entry.name)) {
      const text = await readFile(full, "utf8");
      if (runtimeSourceReferencesInfraConfig(text)) {
        violations.push(
          `${rel}: references ${INFRA_CONFIG_NEEDLE} — runtime must use config/ SSOT (see docs/canon/DEVELOPER-ENTRY-POINTS.md)`,
        );
      }
    }
  }
}

/** @param {string} root @param {string[]} violations */
async function walkScripts(root, violations) {
  const scriptsDir = path.join(path.resolve(root), "scripts");

  async function walk(absDir, relPrefix) {
    const entries = await readdir(absDir, { withFileTypes: true });
    for (const entry of entries) {
      const rel = `${relPrefix}/${entry.name}`;
      const full = path.join(absDir, entry.name);
      if (entry.isDirectory()) {
        if (entry.name === "node_modules") continue;
        await walk(full, rel);
      } else if (entry.isFile() && CODE_FILE_RE.test(entry.name)) {
        if (INFRA_CONFIG_REFERENCE_ALLOWLIST.has(rel)) continue;
        const text = await readFile(full, "utf8");
        if (runtimeSourceReferencesInfraConfig(text)) {
          violations.push(
            `${rel}: references ${INFRA_CONFIG_NEEDLE} outside P2-A seed/inventory allowlist — add to allowlist only with inventory row + SSOT target`,
          );
        }
      }
    }
  }

  try {
    await readdir(scriptsDir);
  } catch {
    return;
  }
  await walk(scriptsDir, "scripts");
}
