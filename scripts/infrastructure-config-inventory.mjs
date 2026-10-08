#!/usr/bin/env node
/**
 * URL-P2-A: emit infrastructure/config inventory CSV from manifest + live YAML scan.
 */

import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  detectFlags,
  inventoryRow,
  loadInventoryManifest,
  listInfrastructureConfigYaml,
  toCsv,
} from "./lib/infrastructure-config-inventory-lib.mjs";

const repositoryRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const DEFAULT_OUT = "docs/evidence/2026-10-07/infrastructure-config-inventory.csv";

async function main() {
  const outArg = process.argv.find((a) => a.startsWith("--out="));
  const outRelative = outArg ? outArg.slice("--out=".length) : DEFAULT_OUT;
  const outPath = path.join(repositoryRoot, outRelative);

  const manifest = await loadInventoryManifest(repositoryRoot);
  const rows = [];

  for (const entry of manifest.entries) {
    const absolute = path.join(repositoryRoot, entry.path);
    let source = "";
    try {
      source = await readFile(absolute, "utf8");
    } catch (error) {
      console.error(`inventory: unreadable ${entry.path}: ${error instanceof Error ? error.message : error}`);
      process.exit(1);
    }
    const flags = detectFlags(source);
    rows.push(inventoryRow(entry, flags));
  }

  const yamlOnDisk = await listInfrastructureConfigYaml(repositoryRoot);
  const classified = new Set(manifest.entries.map((e) => e.path));
  const unlisted = yamlOnDisk.filter((p) => !classified.has(p));
  if (unlisted.length > 0) {
    console.error("inventory: unclassified YAML on disk (add to config/infrastructure-config-inventory.json):");
    for (const p of unlisted) console.error(`  ${p}`);
    process.exit(1);
  }

  const csv = toCsv(rows);
  await writeFile(outPath, csv, "utf8");
  console.log(`infrastructure-config-inventory — wrote ${outRelative} (${rows.length} rows)`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
