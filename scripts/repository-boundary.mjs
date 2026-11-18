#!/usr/bin/env node
/**
 * Repository boundary report (ADR-2026-11-12-03).
 *
 *   node scripts/repository-boundary.mjs            report and compare with the ledger
 *   node scripts/repository-boundary.mjs --json     the same facts as JSON
 *   node scripts/repository-boundary.mjs --prune    delete ledger lines whose coupling is gone
 *
 * The report never adds a ledger line: new coupling is a decision, not a tool run.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import {
  BOUNDARY_LEDGER,
  BOUNDARY_RULES,
  compareWithLedger,
  formatLedger,
  loadBoundaryManifest,
  parseLedger,
  scanRepositoryBoundary,
  summarizeBoundary,
} from "./lib/repository-boundary.mjs";

const root = join(import.meta.dirname, "..");
const manifest = loadBoundaryManifest(root);
const { entries } = scanRepositoryBoundary(root, manifest);
const ledgerPath = join(root, BOUNDARY_LEDGER);
const ledgerText = existsSync(ledgerPath) ? readFileSync(ledgerPath, "utf8") : "";
const { added, stale } = compareWithLedger(entries, ledgerText);
const summary = summarizeBoundary(entries, manifest);

if (process.argv.includes("--prune")) {
  if (stale.length === 0) {
    console.log("Nothing to prune: every ledger line still describes real coupling.");
  } else {
    const kept = new Set(parseLedger(ledgerText));
    for (const line of stale) kept.delete(line);
    const remaining = [...kept].map((line) => {
      const [rule, from, target] = line.split("\t");
      return { rule, from, target };
    });
    writeFileSync(ledgerPath, formatLedger(remaining));
    console.log(`Pruned ${stale.length} ledger line(s); ${remaining.length} remain.`);
  }
  process.exit(added.length > 0 ? 1 : 0);
}

if (process.argv.includes("--json")) {
  console.log(JSON.stringify({ platform: manifest.platform, summary, added, stale }, null, 2));
  process.exit(added.length + stale.length > 0 ? 1 : 0);
}

console.log(`Repository boundary — ${manifest.platform}`);
for (const app of manifest.productAppPaths) {
  const counts = summary.apps[app];
  console.log(`\n${app} (${manifest.productApps[app].product}, ${manifest.productApps[app].status})`);
  console.log(`  declares ${counts.declares} internal package(s); ${counts.imports} file-level import(s); ${counts.escapes} relative escape(s)`);
  const packages = Object.entries(summary.packagesByApp[app]).sort((a, b) => b[1] - a[1]);
  for (const [name, files] of packages) console.log(`    ${String(files).padStart(4)} file(s) import ${name}`);
}
console.log(`\nPlatform-side imports of a product app: ${summary.inbound} from ${summary.inboundFiles} file(s)`);
console.log(`Published surface defects: ${summary.surface} (${manifest.publishedSurface.join(", ")})`);
console.log(`\nLedger: ${summary.total} entr${summary.total === 1 ? "y" : "ies"} remaining.`);
for (const [rule, meaning] of Object.entries(BOUNDARY_RULES)) console.log(`  ${rule}: ${meaning}`);
if (added.length > 0) {
  console.error(`\n${added.length} new coupling(s) not in the ledger:`);
  for (const line of added) console.error(`  ${line.replaceAll("\t", "  →  ")}`);
}
if (stale.length > 0) {
  console.error(`\n${stale.length} ledger line(s) no longer apply (run with --prune):`);
  for (const line of stale) console.error(`  ${line.replaceAll("\t", "  →  ")}`);
}
process.exit(added.length + stale.length > 0 ? 1 : 0);
