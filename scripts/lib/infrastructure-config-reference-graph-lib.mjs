import { readFile, readdir } from "node:fs/promises";
import path from "node:path";

import {
  detectFlags,
  loadInventoryManifest,
} from "./infrastructure-config-inventory-lib.mjs";

export const REFERENCE_SCAN_DIRS = [
  "apps",
  "packages",
  "services",
  "scripts",
  "marketplace",
  "deploy",
  "infrastructure",
];

export const REFERENCE_GLOB_SKIP = ["/node_modules/", "/.next/", "/dist/", "/docs/"];

const REFERENCE_FILE_RE = /\.(ts|tsx|mjs|js|sh|json|yaml|yml|md)$/;

/** @param {string} root @param {string} relativePath */
export async function findPathReferences(root, relativePath) {
  const hits = [];
  const needle = relativePath;

  async function walk(dir, prefix) {
    const entries = await readdir(dir, { withFileTypes: true });
    for (const entry of entries) {
      const full = path.join(dir, entry.name);
      const rel = prefix ? `${prefix}/${entry.name}` : entry.name;
      if (REFERENCE_GLOB_SKIP.some((skip) => rel.includes(skip))) continue;
      if (entry.isDirectory()) {
        if (entry.name === "node_modules" || entry.name === ".git") continue;
        await walk(full, rel);
      } else if (entry.isFile() && REFERENCE_FILE_RE.test(entry.name)) {
        if (rel === relativePath) continue;
        const text = await readFile(full, "utf8");
        if (text.includes(needle)) {
          hits.push(rel);
        }
      }
    }
  }

  for (const top of REFERENCE_SCAN_DIRS) {
    const dir = path.join(root, top);
    try {
      await walk(dir, top);
    } catch {
      // missing dir ok
    }
  }

  const pkgPath = path.join(root, "package.json");
  try {
    const pkgText = await readFile(pkgPath, "utf8");
    if (pkgText.includes(needle)) {
      hits.push("package.json");
    }
  } catch {
    // ok
  }

  return [...new Set(hits)].sort();
}

/**
 * @param {string} root
 * @returns {Promise<{ generated_at: string, entries: object[] }>}
 */
export async function buildInfrastructureConfigReferenceGraph(root) {
  const manifest = await loadInventoryManifest(root);
  /** @type {object[]} */
  const entries = [];

  for (const row of manifest.entries) {
    const absolute = path.join(root, row.path);
    let source = "";
    try {
      source = await readFile(absolute, "utf8");
    } catch (error) {
      entries.push({
        path: row.path,
        layer: "infrastructure/config",
        disposition: row.disposition,
        existing_ssot: row.existing_ssot ?? "",
        target_path: row.target_path ?? "",
        target_fabric_kind: row.target_fabric_kind ?? "",
        direct_references: [],
        read_error: error instanceof Error ? error.message : String(error),
      });
      continue;
    }

    const flags = detectFlags(source);
    const direct_references = await findPathReferences(root, row.path);

    entries.push({
      path: row.path,
      kind: row.kind ?? "",
      owner: row.owner ?? "",
      layer: "infrastructure/config",
      disposition: row.disposition,
      existing_ssot: row.existing_ssot ?? "",
      runtime_consumer: row.runtime_consumer ?? "",
      target_path: row.target_path ?? "",
      target_fabric_kind: row.target_fabric_kind ?? "",
      contains_urls: flags.contains_urls,
      contains_secrets: flags.contains_secrets,
      contains_capabilities: flags.contains_capabilities,
      spineworkspace_url_literals: flags.spineworkspace_url_literals,
      direct_references,
      indirect_consumers_unknown: direct_references.length === 0 && row.disposition !== "EXEMPT",
    });
  }

  return {
    generated_at: new Date().toISOString(),
    manifest: "config/infrastructure-config-inventory.json",
    entries,
  };
}
