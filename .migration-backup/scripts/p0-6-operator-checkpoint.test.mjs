#!/usr/bin/env node
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

let stdout = "";
try {
  stdout = execFileSync("node", ["scripts/p0-6-operator-checkpoint.mjs", "--json"], {
    cwd: root,
    encoding: "utf8",
  });
} catch (e) {
  assert.equal(e.status, 2, "checkpoint exits 2 until release_ready");
  stdout = e.stdout?.toString() ?? "";
}

const report = JSON.parse(stdout);
assert.equal(report.program, "P0.6-operator-checkpoint");
assert.equal(report.release_ready, false);
assert.ok(Array.isArray(report.operator_next));
assert.ok(report.capability_first.includes("Host → Managed"));
assert.ok(report.composio_boundary.includes("ConnectionBinding"));

const evidence = JSON.parse(
  readFileSync(join(root, "docs/evidence/2026-10-03/p0-6-operator-checkpoint.json"), "utf8")
);
assert.equal(evidence.program, "P0.6-operator-checkpoint");

console.log("p0-6-operator-checkpoint.test.mjs — pass");
