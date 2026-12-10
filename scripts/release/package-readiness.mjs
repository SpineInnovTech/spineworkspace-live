#!/usr/bin/env node
/**
 * Package readiness gate.
 *
 * A `@spineworkspace/*` package is consumable from another repository only when all four conditions hold:
 *
 *   1. it is not `private`
 *   2. `main` points at a built file that exists (not TypeScript source)
 *   3. `files` is declared, so the build output is actually packed
 *   4. it is present on the registry it would be installed from
 *
 * The audit that motivated this gate found 0 of 8 interface packages consumable — two of them because `main` pointed at source or was
 * missing entirely. That is a declaration defect no build catches, because a workspace link resolves source happily and only an external
 * install notices.
 *
 *   node scripts/release/package-readiness.mjs               # local conditions 1-3, no network
 *   node scripts/release/package-readiness.mjs --registry    # also check condition 4
 *   node scripts/release/package-readiness.mjs --expect-public   # fail if a public package is not consumable
 */

import { readdirSync, readFileSync, existsSync } from "node:fs";
import path from "node:path";

const ROOT = path.resolve(process.cwd());
const PACKAGES = path.join(ROOT, "packages");
const CHECK_REGISTRY = process.argv.includes("--registry");
const EXPECT_PUBLIC = process.argv.includes("--expect-public");

/** Packages that are interfaces: an external consumer is supposed to install these. */
const INTERFACE = new Set([
  "sdk",
  "contracts",
  "gateway-sdk",
  "connector-contracts",
  "projection-contracts",
  "session",
  "workbench-config",
  "workbench-platform-adapter",
]);

const packages = [];
for (const entry of readdirSync(PACKAGES)) {
  const manifest = path.join(PACKAGES, entry, "package.json");
  if (!existsSync(manifest)) continue;
  const pkg = JSON.parse(readFileSync(manifest, "utf8"));
  if (!pkg.name?.startsWith("@spineworkspace/")) continue;
  packages.push({ dir: entry, pkg, manifest });
}

function localCondition(pkg) {
  const issues = [];
  if (pkg.private) issues.push("private:true");
  const main = pkg.main;
  if (!main) issues.push("no main");
  else if (/\.(ts|tsx)$/.test(main)) issues.push(`main points at source (${main})`);
  else if (!existsSync(path.join(PACKAGES, pkg.name.replace("@spineworkspace/", ""), main))) {
    issues.push(`main missing on disk (${main})`);
  }
  if (!pkg.files?.length) issues.push("no files[]");
  return issues;
}

async function onRegistry(pkg) {
  const scope = pkg.name.replace("@spineworkspace/", "");
  try {
    const response = await fetch(`https://registry.npmjs.org/@spineworkspace%2F${scope}`, { method: "HEAD" });
    return response.ok;
  } catch {
    return false;
  }
}

let failures = 0;
const rows = [];
for (const { pkg } of packages) {
  const issues = localCondition(pkg);
  const isInterface = INTERFACE.has(pkg.name.replace("@spineworkspace/", ""));
  let published = null;
  if (CHECK_REGISTRY && isInterface) published = await onRegistry(pkg);
  if (CHECK_REGISTRY && isInterface && !published) issues.push("not on registry");

  const mustBeClean = isInterface && !pkg.private;
  rows.push({ name: pkg.name, isInterface, private: Boolean(pkg.private), issues, published });
  if (mustBeClean && issues.length) failures += 1;
  if (EXPECT_PUBLIC && isInterface && issues.length) failures += 1;
}

const width = Math.max(...rows.map((r) => r.name.length));
for (const row of rows.filter((r) => r.isInterface)) {
  const state = row.issues.length ? `✗ ${row.issues.join(", ")}` : "✓ consumable";
  console.log(`${row.name.padEnd(width)}  ${row.private ? "private" : "public "}  ${state}`);
}
const others = rows.filter((r) => !r.isInterface);
console.log(`\n${rows.length} packages · ${others.length} not in the interface set (not checked for distribution)`);
console.log(`interface packages: ${rows.filter((r) => r.isInterface).length} · failing: ${failures}`);

process.exit(failures > 0 ? 1 : 0);
