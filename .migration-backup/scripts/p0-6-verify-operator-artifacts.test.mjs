#!/usr/bin/env node
/**
 * Run: node --test scripts/p0-6-verify-operator-artifacts.test.mjs
 */
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

test("verify-operator-artifacts passes when scaffold templates exist", () => {
  execFileSync("node", ["scripts/p0-6-scaffold-live-evidence.mjs", "--apply"], {
    cwd: root,
    encoding: "utf8",
  });
  const out = execFileSync("node", ["scripts/p0-6-verify-operator-artifacts.mjs", "--json"], {
    cwd: root,
    encoding: "utf8",
  });
  const report = JSON.parse(out);
  assert.equal(report.summary.fail, 0);
  assert.ok(report.checks.some((c) => c.id === "C01" && c.ok));
  assert.ok(report.checks.some((c) => c.id === "G45" && c.ok));
});
