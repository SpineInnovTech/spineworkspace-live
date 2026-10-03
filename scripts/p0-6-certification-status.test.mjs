#!/usr/bin/env node
/**
 * Run: node --test scripts/p0-6-certification-status.test.mjs
 */
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

test("certification status reflects gap register CSV (G46 Partial, not Conflicting)", () => {
  const out = execFileSync("node", ["scripts/p0-6-certification-status.mjs", "--json"], {
    cwd: root,
    encoding: "utf8",
  });
  const report = JSON.parse(out);
  assert.equal(report.release_ready, false);
  const g46 = report.gap_blockers.find((g) => g.gap === "G46");
  assert.ok(g46, "G46 entry present");
  assert.equal(g46.status, "Partial");
  assert.notEqual(g46.status, "Conflicting");
  const g21 = report.gap_blockers.find((g) => g.gap === "G21");
  const g42 = report.gap_blockers.find((g) => g.gap === "G42");
  assert.equal(g21?.status, "Unknown");
  assert.equal(g42?.status, "Unknown");
});
