#!/usr/bin/env node
/**
 * Extract environment variable contract from the repository.
 *
 * Scans source, Wrangler configs, and Vercel routing for variable names.
 * Never reads or writes secret values. Output contains only names and metadata.
 */

import { readFileSync, writeFileSync, readdirSync, statSync, mkdirSync } from "node:fs";
import { join, dirname, relative, sep } from "node:path";

const ROOT = process.cwd();
const OUT_DIR = join(ROOT, "deployment", "env");

const ENV_REGEX = /\bprocess\.env\.([A-Za-z0-9_]+)\b/g;
const IMPORT_META_ENV_REGEX = /\bimport\.meta\.env\.([A-Za-z0-9_]+)\b/g;
const TOML_BINDING_REGEX = /^\s*binding\s*=\s*"([^"]+)"/gm;
const TOML_SECRET_REGEX = /^\s*secret_name\s*=\s*"([^"]+)"/gm;
const TOML_VAR_ASSIGN_REGEX = /^\s*([A-Z_][A-Z0-9_]*)\s*=/gm;

const SOURCE_EXTS = [".ts", ".tsx", ".js", ".jsx", ".mjs", ".cjs"];
const SKIP_DIRS = new Set([
  "node_modules",
  ".git",
  ".next",
  ".vercel",
  "dist",
  "build",
  "coverage",
  ".turbo",
  ".cursor",
  "out",
]);

const PUBLIC_PREFIXES = ["NEXT_PUBLIC_", "VITE_", "EXPO_PUBLIC_", "MAIN_VITE_"];
const SECRET_HINTS =
  /_(TOKEN|SECRET|KEY|PRIVATE|PRIVATE_KEY|PASSWORD|MANAGEMENT|PASS|AUTH|API_KEY|CLIENT_SECRET|WEBHOOK_SECRET|SIGNING_SECRET)$|OPENAI|ANTHROPIC|GROK|DEEPSEEK|HUGGING|HF_|INFISICAL|CODA|WEBFLOW|FOLDER_WATCHER|OAUTH_PRIVATE_KEY/i;

function walk(dir, files = []) {
  let entries;
  try {
    entries = readdirSync(dir, { withFileTypes: true });
  } catch {
    return files;
  }
  for (const entry of entries) {
    if (SKIP_DIRS.has(entry.name)) continue;
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(path, files);
    } else if (entry.isFile()) {
      files.push(path);
    }
  }
  return files;
}

function inferOwner(filePath) {
  const rel = relative(ROOT, filePath);
  const parts = rel.split(sep);
  if (parts.length >= 2 && ["apps", "services", "packages"].includes(parts[0])) {
    return `${parts[0]}/${parts[1]}`;
  }
  if (parts[0] === "scripts") return "scripts";
  return "root";
}

function classify(name) {
  if (PUBLIC_PREFIXES.some((p) => name.startsWith(p))) {
    return { scope: "public", secret: false };
  }
  if (SECRET_HINTS.test(name)) {
    return { scope: "server", secret: true };
  }
  return { scope: "server", secret: false };
}

function collectSourceVariables(files) {
  const byVar = new Map();
  for (const file of files) {
    const rel = relative(ROOT, file);
    const owner = inferOwner(file);
    let text;
    try {
      text = readFileSync(file, "utf-8");
    } catch {
      continue;
    }
    const ext = file.slice(file.lastIndexOf("."));
    if (ext === ".toml") {
      // Wrangler config:
      // - secret_name entries are env var names that must be set.
      // - [vars] assignments are literal config values, not env names.
      // - plain service/queue/kv bindings are runtime names, not environment variables.
      let m;
      while ((m = TOML_SECRET_REGEX.exec(text)) !== null) {
        const name = m[1];
        add(byVar, name, owner, rel, "secret_binding");
      }
      continue;
    }
    if (!SOURCE_EXTS.includes(ext)) continue;
    // Whole-file regex for env references
    for (const pattern of [ENV_REGEX, IMPORT_META_ENV_REGEX]) {
      let m;
      while ((m = pattern.exec(text)) !== null) {
        const name = m[1];
        add(byVar, name, owner, rel, "source");
      }
    }
  }
  return byVar;
}

function add(byVar, name, owner, file, sourceKind) {
  if (!name) return;
  if (name === "NEXT_PUBLIC_" || name === "VITE_" || name.endsWith("_")) return;
  if (!byVar.has(name)) {
    byVar.set(name, { name, occurrences: [], owners: new Set() });
  }
  const entry = byVar.get(name);
  entry.occurrences.push({ owner, file, sourceKind });
  entry.owners.add(owner);
}

function main() {
  const files = walk(ROOT);
  const byVar = collectSourceVariables(files);

  const schema = [];
  for (const { name, occurrences, owners } of byVar.values()) {
    const ownerGroups = {};
    for (const occ of occurrences) {
      ownerGroups[occ.owner] = ownerGroups[occ.owner] || {
        files: new Set(),
        sourceKinds: new Set(),
      };
      ownerGroups[occ.owner].files.add(occ.file);
      ownerGroups[occ.owner].sourceKinds.add(occ.sourceKind);
    }
    const ownerList = {};
    for (const [owner, data] of Object.entries(ownerGroups)) {
      const scope = Array.from(data.sourceKinds).some(
        (k) => k === "binding" || k === "secret_binding"
      )
        ? "worker_binding"
        : classify(name).scope;
      const secret =
        data.sourceKinds.has("secret_binding") || (scope !== "public" && classify(name).secret);
      ownerList[owner] = {
        files: Array.from(data.files).sort(),
        sourceKinds: Array.from(data.sourceKinds).sort(),
        scope,
        secret,
      };
    }

    schema.push({
      name,
      required: false, // will be promoted by explicit contract review
      scope: classify(name).scope,
      secret: classify(name).secret,
      owners: ownerList,
    });
  }

  schema.sort((a, b) => a.name.localeCompare(b.name));

  mkdirSync(OUT_DIR, { recursive: true });
  writeFileSync(join(OUT_DIR, "schema.json"), JSON.stringify(schema, null, 2));

  const owners = new Set();
  for (const s of schema) {
    for (const o of Object.keys(s.owners)) owners.add(o);
  }

  const summary = {
    generatedAt: new Date().toISOString(),
    totalVariables: schema.length,
    publicVariables: schema.filter((s) => s.scope === "public").map((s) => s.name),
    secretVariableNames: schema.filter((s) => s.secret).map((s) => s.name),
    owners: Array.from(owners).sort(),
  };
  writeFileSync(join(OUT_DIR, "summary.json"), JSON.stringify(summary, null, 2));

  console.log(`Extracted ${schema.length} environment variable names`);
  console.log(`Public: ${summary.publicVariables.length}`);
  console.log(`Secret/sensitive: ${summary.secretVariableNames.length}`);
  console.log(`Owners: ${summary.owners.length}`);
  console.log(`Output: ${OUT_DIR}`);
}

main();
