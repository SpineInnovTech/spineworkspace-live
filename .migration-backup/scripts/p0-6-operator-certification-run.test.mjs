#!/usr/bin/env node
/**
 * Run: node --test scripts/p0-6-operator-certification-run.test.mjs
 */
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

test("operator certification run reports not release-ready with phased output", () => {
  let code = 0;
  let out = "";
  try {
    out = execFileSync("node", ["scripts/p0-6-operator-certification-run.mjs", "--json"], {
      cwd: root,
      encoding: "utf8",
      timeout: 120_000,
    });
  } catch (e) {
    code = e.status ?? 1;
    out = e.stdout ?? "";
  }
  assert.ok(code === 1 || code === 2);
  const report = JSON.parse(out);
  assert.equal(report.release_ready, false);
  assert.ok(report.phases.length >= 4);
  assert.ok(report.phases.some((p) => p.id === "local-certification" && p.ok));
  assert.ok(report.phases.some((p) => p.id === "release-readiness-audit"));
  assert.equal(report.ready_for_live_execution, false);
  assert.ok(report.phases.every((p) => !("raw" in p)), "phases must not embed full raw subprocess output");
});

test("operator certification run --json output is valid JSON under size budget", () => {
  let out = "";
  try {
    out = execFileSync("node", ["scripts/p0-6-operator-certification-run.mjs", "--json"], {
      cwd: root,
      encoding: "utf8",
      timeout: 120_000,
    });
  } catch (e) {
    out = e.stdout ?? "";
  }
  assert.ok(out.length > 0 && out.length < 200_000, `unexpected output size: ${out.length}`);
  const report = JSON.parse(out);
  assert.equal(report.program, "P0.6-operator-certification-run");
});
