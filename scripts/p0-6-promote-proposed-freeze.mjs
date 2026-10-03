#!/usr/bin/env node
/**
 * Promote freeze template proposed_value → value for plane-ready bindings.
 *
 * Capability-First: copies host/managed recommendations into `value` so the
 * operator only needs One Access confirm + apply. Never sets
 * confirmed_by_one_access. Never invents IW Nango connection ids.
 *
 * Usage:
 *   node scripts/p0-6-promote-proposed-freeze.mjs
 *   node scripts/p0-6-promote-proposed-freeze.mjs --json
 *   node scripts/p0-6-promote-proposed-freeze.mjs --from <template.json> --write
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const jsonOut = process.argv.includes("--json");
const doWrite = process.argv.includes("--write");
const fromIdx = process.argv.indexOf("--from");
const fromPath =
  fromIdx >= 0
    ? process.argv[fromIdx + 1]
    : join(root, "docs/evidence/2026-10-03/p0-6-preflight-freeze-operator-template.json");

const abs = fromPath.startsWith("/") ? fromPath : join(root, fromPath);
if (!existsSync(abs)) {
  console.error(`missing template: ${abs}`);
  process.exit(2);
}

const tpl = JSON.parse(readFileSync(abs, "utf8"));
const fields = tpl.fields && typeof tpl.fields === "object" ? tpl.fields : {};

const PROMOTE_KEYS = [
  "host.type",
  "host.installation_id",
  "support.provider",
  "support.connection_id",
  "communication.provider",
  "communication.artifact_id",
  "crm.provider",
  "crm.connection_id",
  "workspace",
  "user",
];

const promoted = [];
const skipped = [];

for (const key of PROMOTE_KEYS) {
  const entry = fields[key];
  if (!entry || typeof entry !== "object") {
    skipped.push({ key, reason: "missing_field" });
    continue;
  }
  const proposed = entry.proposed_value;
  if (proposed === null || proposed === undefined || proposed === "") {
    skipped.push({ key, reason: entry.proposal_blocked ?? "no_proposed_value" });
    continue;
  }
  if (entry.value === proposed) {
    skipped.push({ key, reason: "already_matches" });
    continue;
  }
  entry.value = proposed;
  entry.promoted_from = "proposed_value";
  entry.promoted_at = new Date().toISOString();
  promoted.push({ key, value: proposed, reason: entry.proposal_reason ?? null });
}

tpl.promoted_fields = promoted.map((p) => p.key);
tpl.promotion_note =
  "proposed_value copied to value for plane-ready bindings. confirmed_by_one_access remains false until One Access operator confirm.";
// Hard gate — never auto-confirm
tpl.confirmed_by_one_access = false;
tpl.ownership_model = tpl.ownership_model ?? "discover-host-and-managed-only";

const report = {
  program: "P0.6-promote-proposed-freeze",
  template: abs.replace(root + "/", ""),
  ownership_model: "discover-host-and-managed-only",
  promoted,
  skipped,
  confirmed_by_one_access: false,
  write: doWrite,
  next:
    promoted.length > 0
      ? [
          "Operator: verify promoted values against One Access",
          "Set confirmed_by_one_access=true in template",
          "node scripts/p0-6-preflight-apply.mjs --from <template> --confirm-one-access",
        ]
      : [
          "No proposed_value ready to promote — complete CRM host re-auth or managed OAuth",
          "node scripts/p0-6-refresh-capability-plane.mjs",
        ],
  boundary:
    "Never sets confirmed_by_one_access. Never invents IW Nango OAuth ids.",
};

if (doWrite) {
  writeFileSync(abs, `${JSON.stringify(tpl, null, 2)}\n`);
  report.wrote = abs.replace(root + "/", "");
}

const evidencePath = join(
  root,
  "docs/evidence/2026-10-03/p0-6-promote-proposed-freeze.json"
);
writeFileSync(evidencePath, `${JSON.stringify(report, null, 2)}\n`);

if (jsonOut) {
  console.log(JSON.stringify(report, null, 2));
} else {
  console.log("=== P0.6 promote proposed freeze ===");
  console.log(`promoted: ${promoted.length}`);
  for (const p of promoted) console.log(`  ${p.key} → ${p.value}`);
  if (skipped.length) {
    console.log("skipped:");
    for (const s of skipped) console.log(`  ${s.key}: ${s.reason}`);
  }
  console.log(`confirmed_by_one_access: false`);
  console.log(`write: ${doWrite}`);
  console.log(`evidence: docs/evidence/2026-10-03/p0-6-promote-proposed-freeze.json`);
}

process.exit(promoted.length > 0 || skipped.some((s) => s.reason === "already_matches") ? 0 : 2);
