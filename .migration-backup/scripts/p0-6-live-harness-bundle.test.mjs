#!/usr/bin/env node
/**
 * Run: node --test scripts/p0-6-live-harness-bundle.test.mjs
 */
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

test("live harness bundle exits 2 while preflight/D1 block live execution", () => {
  let code = 0;
  let out = "";
  try {
    out = execFileSync("node", ["scripts/p0-6-live-harness-bundle.mjs", "--json"], {
      cwd: root,
      encoding: "utf8",
    });
  } catch (e) {
    code = e.status ?? 1;
    out = e.stdout ?? "";
  }
  assert.equal(code, 2);
  const report = JSON.parse(out);
  assert.equal(report.ready_for_live_execution, false);
  assert.equal(report.harnesses.length, 3);
  assert.ok(report.harnesses.every((h) => h.ready_for_live_execution === false));
  assert.ok(report.shared_blockers.length > 0);
  assert.ok(report.operator_env);
});
