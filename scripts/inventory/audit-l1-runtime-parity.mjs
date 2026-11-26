#!/usr/bin/env node
/**
 * Manifest *views* vs domain-view-runtime-registry coverage (incl. VIEW_ALIASES).
 * Exit 0 always (audit); pass --fail to exit 1 when any missing.
 */
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const workDir = join(root, "apps/web/lib/projection-registry/work");
const registryPath = join(
  root,
  "apps/web/components/l1/domain-view-runtime-registry.tsx"
);
const registry = readFileSync(registryPath, "utf8");

function extractObjectBlock(source, marker) {
  const start = source.indexOf(marker);
  if (start < 0) return null;
  const brace = source.indexOf("{", start);
  if (brace < 0) return null;
  let depth = 0;
  for (let i = brace; i < source.length; i++) {
    if (source[i] === "{") depth++;
    else if (source[i] === "}") {
      depth--;
      if (depth === 0) return source.slice(brace + 1, i);
    }
  }
  return null;
}

function parseNestedStringMaps(body) {
  const map = new Map();
  const domainRe =
    /^\s{2}(?:"([a-z0-9-]+)"|([a-z0-9-]+)):\s*\{([\s\S]*?)^\s{2}\}/gm;
  for (const m of body.matchAll(domainRe)) {
    const domain = m[1] || m[2];
    const inner = m[3];
    const views = [
      ...inner.matchAll(/^\s{4}(?:"([a-z0-9-]+)"|([a-z0-9-]+))\s*:/gm),
    ].map((x) => x[1] || x[2]);
    map.set(domain, new Set(views));
  }
  return map;
}

function parseAliasMaps(body) {
  const map = {};
  const domainRe =
    /^\s{2}(?:"([a-z0-9-]+)"|([a-z0-9-]+)):\s*\{([\s\S]*?)^\s{2}\}/gm;
  for (const m of body.matchAll(domainRe)) {
    const domain = m[1] || m[2];
    map[domain] = {};
    for (const pair of m[3].matchAll(
      /^\s{4}(?:"([a-z0-9-]+)"|([a-z0-9-]+))\s*:\s*["']([a-z0-9-]+)["']/gm
    )) {
      map[domain][pair[1] || pair[2]] = pair[3];
    }
  }
  return map;
}

const runtimeBody = extractObjectBlock(registry, "runtimeDomainViewMap");
const p2dBody = extractObjectBlock(registry, "PROJECTION_TO_DOMAIN");
const aliasBody = extractObjectBlock(registry, "VIEW_ALIASES");

const runtime = runtimeBody ? parseNestedStringMaps(runtimeBody) : new Map();
const p2d = {};
if (p2dBody) {
  for (const m of p2dBody.matchAll(
    /["']?([a-z0-9-]+)["']?\s*:\s*["']([a-z0-9-]+)["']/g
  )) {
    p2d[m[1]] = m[2];
  }
}
const aliases = aliasBody ? parseAliasMaps(aliasBody) : {};

function resolveMap(projectionId) {
  const domains = [projectionId, p2d[projectionId]].filter(Boolean);
  const merged = new Set();
  for (const d of domains) {
    const s = runtime.get(d);
    if (s) for (const v of s) merged.add(v);
    const a = aliases[d];
    if (a) {
      for (const [from, to] of Object.entries(a)) {
        if (merged.has(to) || runtime.get(d)?.has(to)) merged.add(from);
      }
    }
  }
  return merged;
}

function viewIdsFromManifest(src) {
  const start = src.indexOf("views:");
  if (start < 0) return [];
  const bracket = src.indexOf("[", start);
  if (bracket < 0) return [];
  let depth = 0;
  let end = -1;
  for (let i = bracket; i < src.length; i++) {
    if (src[i] === "[") depth++;
    else if (src[i] === "]") {
      depth--;
      if (depth === 0) {
        end = i;
        break;
      }
    }
  }
  if (end < 0) return [];
  return [...src.slice(bracket, end + 1).matchAll(/\bid:\s*["']([a-z0-9-]+)["']/g)].map(
    (m) => m[1]
  );
}

const rows = [];
for (const file of readdirSync(workDir).filter((f) => f.endsWith(".ts"))) {
  const id = file.replace(/\.ts$/, "");
  const src = readFileSync(join(workDir, file), "utf8");
  const viewIds = viewIdsFromManifest(src);
  const map = resolveMap(id);
  const miss = viewIds.filter((v) => !map.has(v));
  rows.push({
    id,
    domain: p2d[id] || id,
    total: viewIds.length,
    mapped: viewIds.length - miss.length,
    missing: miss,
  });
}
rows.sort((a, b) => b.missing.length - a.missing.length);

const summary = {
  generatedAt: new Date().toISOString(),
  runtimeDomains: [...runtime.keys()],
  projectionToDomain: p2d,
  aliasDomains: Object.keys(aliases),
  projectionsWithMissing: rows.filter((r) => r.missing.length > 0).length,
  totalMissingBindings: rows.reduce((s, r) => s + r.missing.length, 0),
  rows,
};

const outDir = join(root, "docs/evidence/2026-10-03");
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "l1-runtime-parity.json");
writeFileSync(outPath, JSON.stringify(summary, null, 2) + "\n");

console.log("=== L1 runtime parity (views only) ===");
console.log(
  `projections with missing: ${summary.projectionsWithMissing}; total missing: ${summary.totalMissingBindings}`
);
for (const row of rows.filter((r) => r.missing.length > 0).slice(0, 20)) {
  console.log(
    `${row.id} → ${row.domain}: ${row.mapped}/${row.total}; missing ${row.missing.length}: ${row.missing.join(", ")}`
  );
}
const closed = rows.filter((r) => r.missing.length === 0);
console.log(`fully mapped projections: ${closed.length}/${rows.length}`);
console.log(`wrote: ${outPath}`);

if (process.argv.includes("--fail") && summary.totalMissingBindings > 0) {
  process.exit(1);
}
