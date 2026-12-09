#!/usr/bin/env node
/**
 * check-commit-proof — verifies that a commit message carries its proof footer.
 *
 * The repo's convention: every commit must prove its claim, and the proof
 * burden scales with blast radius.
 *
 *   L0 Mechanical      — typo/format/comment/docs-only. Proof may be `n/a`.
 *   L1 Local behavior  — pure function, schema type, mapper, UI component,
 *                        test fix. Proof required + Boundary + Trace.
 *   L2 Product/runtime — DB write, auth, queue/event, signal, Work, UI
 *                        projection, external action. L1 + changelog entry
 *                        + evidence artifact.
 *   L3 Release/security— deploy, auth change, migration, provider, data
 *                        change, policy. L2 + release evidence + rollback.
 *
 * Footer (block or inline Proof lines both accepted):
 *
 *   Proof: <check command + real result> | Proof: n/a — <reason>
 *   Boundary: <what this does NOT prove>          (required for L1+)
 *   Trace: SPINE-KPI → SPINE-SIG                  (required for L1+)
 *   Evidence: docs/evidence/YYYY-MM-DD/<file> | n/a
 *
 * `Evidence:` paths must exist in the repo when not `n/a`.
 *
 * Usage:
 *   node scripts/validate/check-commit-proof.mjs            # check HEAD
 *   node scripts/validate/check-commit-proof.mjs <ref>      # check a commit ref
 *   node scripts/validate/check-commit-proof.mjs --file <p> # commit-msg hook
 *
 * Exit 0 = valid. Exit 1 = violation.
 */

import { execSync } from "node:child_process";
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";

const args = process.argv.slice(2);
let message;

if (args[0] === "--file") {
  message = readFileSync(args[1], "utf8");
} else {
  const ref = args[0] || "HEAD";
  message = execSync(`git log -1 "--format=%B" ${ref}`, { encoding: "utf8" });
}

// Strip comment lines (commit-msg hook files carry '#' comments).
const content = message
  .split("\n")
  .filter((line) => !line.startsWith("#"))
  .join("\n");

const subject = content.split("\n").find((l) => l.trim()) ?? "";
const problems = [];
const advisories = [];

// ── Conventional prefix ────────────────────────────────────────────────────
if (!/^(feat|fix|docs|style|refactor|perf|test|build|ci|chore|revert)(\(.+\))?!?:/.test(subject)) {
  problems.push(
    `subject lacks a conventional prefix — got "${subject.slice(0, 60)}"`
  );
}

// ── Proof entries ──────────────────────────────────────────────────────────
const bulletMatches =
  content.match(/^Proof:[ \t]*\n((?:[ \t]*- .*\n?)+)/m)?.[1]?.match(/^[ \t]*- /gm) ?? [];
const inlineMatches = content.match(/^Proof:[ \t]+\S.*$/gm) ?? [];
const proofEntries = bulletMatches.length + inlineMatches.length;

if (proofEntries === 0) {
  problems.push("no Proof entries — every commit must record what was verified");
}

// L0 detection: every proof entry is an explicit n/a / no-behavior statement.
const proofTexts = [
  ...inlineMatches.map((l) => l.replace(/^Proof:[ \t]+/, "")),
];
const allNa =
  proofEntries > 0 &&
  bulletMatches.length === 0 &&
  proofTexts.every((t) => /\b(n\/a|no runtime behavior|docs?-only|documentation-only)\b/i.test(t));

// ── Boundary + Trace (required for L1+) ────────────────────────────────────
const hasBoundary = /^Boundary:[ \t]*\S/m.test(content);
const hasTrace = /^Trace:[ \t]*\S/m.test(content);

if (!allNa) {
  if (!hasBoundary) {
    problems.push("missing `Boundary:` — state what this change does NOT prove");
  }
  if (!hasTrace) {
    problems.push("missing `Trace:` — name the product path (e.g. SPINE-KPI → SPINE-SIG)");
  }
} else {
  if (!hasBoundary) advisories.push("no `Boundary:` — recommended even for L0 changes");
  if (!hasTrace) advisories.push("no `Trace:` — recommended even for L0 changes (e.g. SPINE-DOC)");
}

// ── Evidence path must exist when referenced ───────────────────────────────
const evidenceMatch = content.match(/^Evidence:[ \t]*(.+)$/m);
const evidenceLine = evidenceMatch?.[1]?.trim();
if (evidenceLine && !/^n\/a\b/i.test(evidenceLine)) {
  const repoRoot = execSync("git rev-parse --show-toplevel", { encoding: "utf8" }).trim();
  if (!existsSync(join(repoRoot, evidenceLine))) {
    problems.push(`Evidence path does not exist: ${evidenceLine}`);
  }
} else if (!evidenceLine) {
  advisories.push("no `Evidence:` line — link an artifact or write `Evidence: n/a`");
} else {
  // Emergency exception: `Evidence: n/a` for an incident/rollback/urgent fix
  // must carry a traceable incident ID — it creates a pending evidence
  // obligation, not a permanent exemption. Follow-up evidence commit required.
  if (/incident|rollback|emergency|urgent|hotfix|INC-/i.test(evidenceLine + content)) {
    if (!/INC-[A-Z0-9-]+/i.test(evidenceLine + " " + content)) {
      problems.push(
        "emergency/incident evidence exception requires an incident ID (e.g. `Evidence: n/a — incident reference: INC-2026-09-15-01`)"
      );
    } else {
      advisories.push(
        "incident evidence exception — follow-up evidence commit required; traceability row stays In progress until attached"
      );
    }
  }
}

if (problems.length === 0) {
  console.log(
    `✓ commit proof valid — ${proofEntries} verification entr${proofEntries === 1 ? "y" : "ies"}${allNa ? " (L0 mechanical)" : ""}`
  );
  for (const a of advisories) console.warn(`  advisory: ${a}`);
  process.exit(0);
}

console.error(`✗ commit proof invalid:\n`);
for (const p of problems) console.error(`  - ${p}`);
for (const a of advisories) console.error(`  advisory: ${a}`);
console.error(`
Footer format:

  Proof: <check command + real result>        (or: Proof: n/a — <reason>, L0 only)
  Proof: - <check> — <result>                 (block form also accepted)
  Boundary: <what this does NOT prove>
  Trace: SPINE-KPI → SPINE-SIG
  Evidence: docs/evidence/YYYY-MM-DD/<file>   (or n/a)`);
process.exit(1);
