#!/usr/bin/env node
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

let out;
try {
  out = execFileSync(
    "node",
    [
      "scripts/p0-6-d1-freeze-candidates.mjs",
      "--from-json",
      "docs/evidence/2026-10-03/p0-6-d1-freeze-candidates.json",
      "--json",
    ],
    { cwd: root, encoding: "utf8" }
  );
} catch (e) {
  assert.equal(e.status, 1, "expected exit 1 when certification blockers present");
  out = e.stdout?.toString() ?? "";
}

const report = JSON.parse(out);
assert.equal(report.tenant, "iw-customer-zero");
assert.equal(report.d1_connections.length, 5);
assert.equal(report.candidates.workspace.values[0], "iw-customer-zero");
assert.equal(report.candidates.crm.certification_blocker, true);
assert.equal(report.candidates.communication.certification_blocker, true);
assert.ok(report.certification_blockers.length >= 3);

console.log("p0-6-d1-freeze-candidates.test.mjs — 6/6 pass");
