#!/usr/bin/env node
/**
 * G45 credential containment audit — scan for embedded bearer/API key literals.
 *
 * Exit 0 when no high-confidence literal secrets are found in product paths.
 * Does not replace operator rotation verification — records static scan only.
 *
 * Usage:
 *   node scripts/p0-6-g45-credential-audit.mjs
 *   node scripts/p0-6-g45-credential-audit.mjs --json
 */
import { readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const jsonOut = process.argv.includes("--json");

const SCAN_ROOTS = [
  "packages",
  "services",
  "apps",
  "scripts",
  "config",
];

const SKIP_DIRS = new Set([
  "node_modules",
  ".git",
  "dist",
  "build",
  ".next",
  "coverage",
  "docs/zcode-sessions",
  "docs/codex-sessions",
]);

const EXT = new Set([".ts", ".tsx", ".js", ".mjs", ".cjs", ".json"]);

const PATTERNS = [
  { id: "iw-mcp-spine-key", re: /iw-mcp-spine-key-\d{4}/i },
  { id: "literal-bearer-secret", re: /Bearer\s+[A-Za-z0-9._-]{32,}/ },
  {
    id: "mcp-api-key-fallback",
    re: /MCP_API_KEY\s*\|\|\s*['"][^'"]+['"]/,
  },
  {
    id: "sk-prefix-key",
    re: /['"]sk-[A-Za-z0-9]{20,}['"]/,
  },
];

function isTestOrDocPath(rel) {
  return (
    /\.(test|spec)\.[cm]?[jt]sx?$/.test(rel) ||
    rel.includes("__tests__") ||
    rel.endsWith("p0-6-g45-credential-audit.mjs")
  );
}

const FAIL_CLOSED_FILES = [
  "packages/coda-pack/sync-org-memory.ts",
  "scripts/maintenance/sync-memory-vault.ts",
];

function walk(dir, files = []) {
  for (const name of readdirSync(dir)) {
    if (SKIP_DIRS.has(name)) continue;
    const path = join(dir, name);
    const st = statSync(path);
    if (st.isDirectory()) {
      walk(path, files);
      continue;
    }
    const ext = name.slice(name.lastIndexOf("."));
    if (!EXT.has(ext)) continue;
    files.push(path);
  }
  return files;
}

const findings = [];
for (const scanRoot of SCAN_ROOTS) {
  const abs = join(root, scanRoot);
  for (const file of walk(abs)) {
    const content = readFileSync(file, "utf8");
    const rel = relative(root, file);
    if (isTestOrDocPath(rel)) continue;
    for (const pattern of PATTERNS) {
      if (pattern.re.test(content)) {
        findings.push({ file: rel, pattern: pattern.id });
      }
    }
  }
}

const failClosed = [];
for (const rel of FAIL_CLOSED_FILES) {
  const content = readFileSync(join(root, rel), "utf8");
  const ok =
    /no hardcoded fallback/i.test(content) ||
    /env var is required/i.test(content);
  failClosed.push({ file: rel, fail_closed: ok });
}

const report = {
  gap: "G45",
  scan_roots: SCAN_ROOTS,
  findings,
  fail_closed_consumers: failClosed,
  pass: findings.length === 0 && failClosed.every((f) => f.fail_closed),
  boundary:
    "Static scan only — operator must still supply rotation/consumer verification ledger.",
};

if (jsonOut) {
  console.log(JSON.stringify(report, null, 2));
} else {
  console.log("=== G45 credential containment audit ===");
  console.log(`pass: ${report.pass}`);
  if (findings.length > 0) {
    console.log("findings:");
    for (const f of findings) console.log(`  - ${f.file} (${f.pattern})`);
  } else {
    console.log("findings: none");
  }
  console.log("fail-closed consumers:");
  for (const f of failClosed) {
    console.log(`  - ${f.file}: ${f.fail_closed ? "OK" : "MISSING"}`);
  }
  console.log(`boundary: ${report.boundary}`);
}

process.exit(report.pass ? 0 : 1);
