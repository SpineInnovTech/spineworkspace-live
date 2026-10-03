#!/usr/bin/env node
/**
 * Run: node --test scripts/p0-6-release-readiness-audit.test.mjs
 */
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

test("release readiness audit exits 2 while not release-ready", () => {
  let code = 0;
  let out = "";
  try {
    out = execFileSync("node", ["scripts/p0-6-release-readiness-audit.mjs", "--json"], {
      cwd: root,
      encoding: "utf8",
    });
  } catch (e) {
    code = e.status ?? 1;
    out = e.stdout ?? "";
  }
  assert.equal(code, 2);
  const report = JSON.parse(out);
  assert.equal(report.release_ready, false);
  assert.equal(report.traceability_status, "In progress");
  assert.ok(report.unmet_requirements.length > 0);
  assert.ok(report.checks.some((c) => c.id === "preflight_freeze_populated" && !c.met));
  assert.ok(report.gap_register_summary.blocking_unknown_conflicting >= 2);
  assert.ok(
    report.gap_register_summary.p0_blocking.includes("G21") &&
      report.gap_register_summary.p0_blocking.includes("G42")
  );
});
