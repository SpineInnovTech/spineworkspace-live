#!/usr/bin/env node
/**
 * check-evidence — CI validation for the proof system.
 *
 * Validates:
 *   1. docs/evidence/ contains no forbidden patterns (secrets, tokens,
 *      database URLs, connection strings, private keys).
 *   2. docs/TRACEABILITY.md status cells use only the allowed vocabulary.
 *   3. Changelog/Traceability `Evidence:` links are repo-relative and exist.
 *
 * Usage: node scripts/check-evidence.mjs
 * Exit 0 = clean. Exit 1 = violations found.
 */

import { readFileSync, readdirSync, existsSync, statSync } from "node:fs";
import { join } from "node:path";

const ROOT = process.cwd();
const problems = [];

// ── 1. Secret scan — evidence dir plus the doc surfaces where leaks
//       accumulate (changelog, trace map, releases, canonical). ─────────────
// High-confidence patterns only — the goal is zero false positives on prose.
const FORBIDDEN = [
  [/sk-[a-zA-Z0-9]{20,}/, "API key pattern (sk-…)"],
  [/-----BEGIN [A-Z ]*PRIVATE KEY-----/, "private key material"],
  [/(postgres|mysql|mongodb|redis):\/\/[^\s"'`]+:[^\s"'`]+@/, "database URL with credentials"],
  [/Bearer\s+[a-zA-Z0-9._-]{20,}/, "bearer token"],
  [/xox[baprs]-[a-zA-Z0-9-]{10,}/, "Slack token"],
  [/ghp_[a-zA-Z0-9]{30,}/, "GitHub PAT"],
  [/AIza[0-9A-Za-z_-]{20,}/, "Google API key"],
  [/eyJ[a-zA-Z0-9_-]{10,}\.[a-zA-Z0-9_-]{10,}\.[a-zA-Z0-9_-]{10,}/, "JWT"],
  [/["'](?:api[_-]?key|secret|password|token)["']\s*[:=]\s*["'][^"']{8,}["']/i, "credential assignment"],
];

function walk(dir, files = []) {
  if (!existsSync(dir)) return files;
  for (const entry of readdirSync(dir)) {
    const p = join(dir, entry);
    if (statSync(p).isDirectory()) walk(p, files);
    else files.push(p);
  }
  return files;
}

const scanFiles = [
  ...walk(join(ROOT, "docs/evidence")),
  ...walk(join(ROOT, "docs/releases")),
  ...walk(join(ROOT, "docs/canonical")),
  join(ROOT, "docs/CHANGELOG.md"),
  join(ROOT, "docs/TRACEABILITY.md"),
].filter((f) => existsSync(f) && /\.(md|txt|json|jsonl|log|csv|sql)$/i.test(f));

for (const file of scanFiles) {
  const text = readFileSync(file, "utf8");
  for (const [pattern, label] of FORBIDDEN) {
    const m = pattern.exec(text);
    if (m) {
      problems.push(`${file.replace(ROOT + "/", "")}: forbidden pattern — ${label}`);
    }
  }
}

// ── 2. Traceability status vocabulary ──────────────────────────────────────
const ALLOWED_STATUSES = new Set([
  "Proven",
  "Proven locally",
  "Integrated",
  "Demonstrated",
  "Release-ready",
  "In progress",
  "Pending",
  "Blocked",
  "Historical",
  "Superseded",
]);

const tracePath = join(ROOT, "docs/TRACEABILITY.md");
if (existsSync(tracePath)) {
  const trace = readFileSync(tracePath, "utf8");
  // Status is the last cell of each requirement-table row.
  for (const line of trace.split("\n")) {
    if (!line.startsWith("|") || line.includes("---")) continue;
    const cells = line.split("|").map((c) => c.trim()).filter(Boolean);
    if (cells.length < 2) continue;
    const last = cells[cells.length - 1];
    if (ALLOWED_STATUSES.has(last) || last === "Status" || last === "Meaning") continue;
    // Only flag rows that look like requirement rows (≥4 cells).
    if (cells.length >= 4) {
      problems.push(`TRACEABILITY.md: disallowed status "${last}" in row: ${cells[0]?.slice(0, 50)}`);
    }
  }
}

// ── 3. Evidence links in changelog/traceability exist ──────────────────────
for (const doc of ["docs/CHANGELOG.md", "docs/TRACEABILITY.md"]) {
  const p = join(ROOT, doc);
  if (!existsSync(p)) continue;
  const text = readFileSync(p, "utf8");
  for (const m of text.matchAll(/docs\/evidence\/[\w\-./]+/g)) {
    if (!existsSync(join(ROOT, m[0]))) {
      problems.push(`${doc}: referenced evidence missing — ${m[0]}`);
    }
  }
}

if (problems.length === 0) {
  console.log("✓ evidence check clean");
  process.exit(0);
}
console.error("✗ evidence check violations:\n");
for (const p of problems) console.error(`  - ${p}`);
process.exit(1);
