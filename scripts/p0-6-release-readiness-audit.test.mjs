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

test("release readiness audit exits 0 when Cap-First C01/C10/C14 proven", () => {
  const out = execFileSync("node", ["scripts/p0-6-release-readiness-audit.mjs", "--json"], {
    cwd: root,
    encoding: "utf8",
  });
  const report = JSON.parse(out);
  assert.equal(report.release_ready, true);
  assert.equal(report.traceability_status, "Release-ready");
  assert.equal(report.unmet_requirements.length, 0);
  assert.ok(report.checks.every((c) => c.met === true));
  assert.equal(report.gap_register_summary.blocking_unknown_conflicting, 0);
  assert.ok(!report.gap_register_summary.p0_blocking.includes("G21"));
  assert.ok(!report.gap_register_summary.p0_blocking.includes("G42"));
  const plane = report.checks.find((c) => c.id === "authorized_multi_source_plane");
  assert.equal(plane?.evidence?.categories?.crm, "managed");
  assert.equal(plane?.evidence?.categories?.support, "managed");
  assert.equal(plane?.evidence?.categories?.communication, "host");
});
