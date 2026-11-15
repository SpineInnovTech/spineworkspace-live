#!/usr/bin/env node
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

function patchYamlField(content, dottedField, value) {
  const parts = dottedField.split(".");
  const leafKey = parts[parts.length - 1];
  const indent = parts.length > 1 ? "  ".repeat(parts.length - 1) : "";
  const re = new RegExp(`^(${indent}${leafKey}:\\s*)(?:null|[^\\n#]+)(.*)$`, "m");
  if (!re.test(content)) {
    throw new Error(`field not found in freeze yaml: ${dottedField}`);
  }
  const suffix = value === null ? "null" : String(value);
  return content.replace(re, `$1${suffix}$2`);
}

const sample = `runtime:
  gateway_revision: null
  context_fetch_revision: null # worker missing
`;

const patched = patchYamlField(sample, "runtime.gateway_revision", "abc-123");
assert.match(patched, /gateway_revision: abc-123/);
assert.match(patched, /context_fetch_revision: null # worker missing/);

const patchedComment = patchYamlField(
  patched,
  "runtime.context_fetch_revision",
  "def-456"
);
assert.match(patchedComment, /context_fetch_revision: def-456 # worker missing/);

const audit = JSON.parse(
  readFileSync(join(root, "docs/evidence/2026-10-02/p0-6-cloudflare-account-audit.json"), "utf8")
);
assert.equal(audit.required_workers["spineworkspace-gateway"].version_id.length > 0, true);
assert.equal(
  audit.required_workers["spineworkspace-context-fetch"].status,
  "deployed"
);

const verifyOut = execFileSync(
  "node",
  [
    "scripts/p0-6-capture-revisions.mjs",
    "--from-json",
    "docs/evidence/2026-10-03/p0-6-runtime-revisions-live.json",
    "--verify",
    "--json",
  ],
  { cwd: root, encoding: "utf8" }
);
const verifyReport = JSON.parse(verifyOut);
assert.equal(verifyReport.verify.verified, true);
assert.equal(verifyReport.captured, 7);

console.log("p0-6-capture-revisions.test.mjs — 5/5 pass");
