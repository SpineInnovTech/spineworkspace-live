#!/usr/bin/env node
/**
 * Run: node --test scripts/p0-6-preflight-blockers.test.mjs
 */
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

test("preflight blockers aggregate exits 2 while freeze incomplete", () => {
  let exitCode = 0;
  let out = "";
  try {
    out = execFileSync(
      "node",
      [
        "scripts/p0-6-preflight-blockers.mjs",
        "--json",
        "--from-d1-json",
        "docs/evidence/2026-10-03/p0-6-d1-freeze-candidates.json",
      ],
      { cwd: root, encoding: "utf8" }
    );
  } catch (e) {
    exitCode = e.status ?? 1;
    out = e.stdout ?? "";
  }
  assert.equal(exitCode, 2);
  const report = JSON.parse(out);
  assert.equal(report.preflight_populated, false);
  assert.ok(report.missing_count > 0);
  // CRM still lacks host/managed auth → at least one D1/plane CRM signal remains.
  assert.ok(
    report.d1_certification_blockers.some((b) => String(b).toLowerCase().includes("crm")) ||
      report.authorized_source_plane?.categories?.crm == null
  );
  // Support/comm host|managed ready → D1 blockers for those categories are suppressed.
  if (report.authorized_source_plane?.categories?.support) {
    assert.ok(Array.isArray(report.d1_blockers_suppressed_by_host_managed));
  }
  assert.equal(report.ready_for_live_harness, false);
  assert.ok(report.operator_actions.some((a) => a.priority === "P0"));
  assert.ok(report.capability_first_boundary?.includes("host discovery"));
  assert.ok(report.authorized_source_plane);
  const crmAction = report.operator_actions.find((a) =>
    a.action.includes("Authorize CRM")
  );
  assert.ok(crmAction?.path_b_host?.includes("p0-6-capture-host-estate"));
  assert.ok(report.replay.some((step) => step.includes("p0-6-capture-host-estate")));
  assert.ok(report.replay.some((step) => step.includes("p0-6-authorized-source-plane")));
});

test("preflight hints --summary --json stays compact", () => {
  const out = execFileSync(
    "node",
    ["scripts/p0-6-preflight-hints.mjs", "--summary", "--json"],
    { cwd: root, encoding: "utf8" }
  );
  assert.ok(out.length < 200_000, "summary json should be smaller than full hints dump");
  const report = JSON.parse(out);
  assert.ok(report.summary);
  assert.ok(Array.isArray(report.summary.crm));
  assert.ok(report.suggested_freeze_mapping);
});
