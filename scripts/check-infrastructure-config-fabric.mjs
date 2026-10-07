#!/usr/bin/env node
/**
 * URL-P2-A gate: classified infrastructure/config YAML only; no drift on URLs or deprecations.
 */

import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

import {
  countProductUrls,
  loadInventoryManifest,
  listInfrastructureConfigYaml,
  validateManifestEntry,
} from "./lib/infrastructure-config-inventory-lib.mjs";

const repositoryRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const REFERENCE_SCAN_DIRS = ["apps", "packages", "services", "scripts"];
const REFERENCE_GLOB_SKIP = ["/node_modules/", "/.next/", "/dist/", "/docs/"];

export async function checkInfrastructureConfigFabric(root = repositoryRoot) {
  /** @type {string[]} */
  const violations = [];
  const manifest = await loadInventoryManifest(root);

  manifest.entries.forEach((entry, index) => {
    violations.push(...validateManifestEntry(entry, index));
  });

  const classified = new Set(manifest.entries.map((e) => e.path));
  const yamlOnDisk = await listInfrastructureConfigYaml(root);
  for (const relative of yamlOnDisk) {
    if (!classified.has(relative)) {
      violations.push(`unclassified infrastructure/config file: ${relative}`);
    }
  }

  for (const entry of manifest.entries) {
    const absolute = path.join(root, entry.path);
    let source;
    try {
      source = await readFile(absolute, "utf8");
    } catch (error) {
      violations.push(`${entry.path}: unreadable (${error instanceof Error ? error.message : String(error)})`);
      continue;
    }

    const urlCount = countProductUrls(source);
    const governance = entry.url_governance ?? "baseline";

    if (governance === "exempt" || governance === "exempt_external") {
      // exempt: no product-url ceiling; exempt_external: third-party URLs only (baseline 0 spineworkspace)
      if (governance === "exempt_external" && urlCount > (entry.max_spineworkspace_url_literals ?? 0)) {
        violations.push(
          `${entry.path}: spineworkspace URL literals ${urlCount} exceed exempt_external max ${entry.max_spineworkspace_url_literals ?? 0}`,
        );
      }
    } else if (governance === "baseline") {
      const max = entry.max_spineworkspace_url_literals;
      if (typeof max !== "number") {
        violations.push(`${entry.path}: baseline url_governance requires max_spineworkspace_url_literals`);
      } else if (urlCount > max) {
        violations.push(
          `${entry.path}: spineworkspace URL literals ${urlCount} exceed baseline ${max} (update manifest after intentional change)`,
        );
      }
    } else {
      if (urlCount > 0) {
        violations.push(`${entry.path}: ${urlCount} spineworkspace URL literal(s) not allowed under url_governance=${governance}`);
      }
    }

    if (entry.disposition === "DEPRECATE") {
      const refs = await findPathReferences(root, entry.path);
      if (refs.length > 0) {
        violations.push(
          `${entry.path}: DEPRECATE but still referenced in ${refs.slice(0, 5).join(", ")}${refs.length > 5 ? ` (+${refs.length - 5} more)` : ""}`,
        );
      }
    }
  }

  return violations;
}

async function findPathReferences(root, relativePath) {
  const { readdir } = await import("node:fs/promises");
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
      } else if (entry.isFile() && /\.(ts|tsx|mjs|js|sh|json)$/.test(entry.name)) {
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

  return hits;
}

async function main() {
  const violations = await checkInfrastructureConfigFabric();
  if (violations.length > 0) {
    console.error("check-infrastructure-config-fabric — FAIL");
    for (const v of violations) {
      console.error(`  ${v}`);
    }
    process.exit(1);
  }
  console.log("check-infrastructure-config-fabric — OK");
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => {
    console.error(error);
    process.exit(1);
  });
}
