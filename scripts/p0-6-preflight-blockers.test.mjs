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
  assert.ok(report.d1_certification_blockers.length > 0);
  assert.equal(report.ready_for_live_harness, false);
  assert.ok(report.operator_actions.some((a) => a.priority === "P0"));
  assert.ok(report.managed_provider_boundary?.includes("tenant_connections"));
  const crmAction = report.operator_actions.find((a) =>
    a.action.includes("Connect authorized CRM")
  );
  assert.ok(crmAction?.path_a?.includes("p0-6-nango-connect-guide"));
  assert.ok(report.replay.some((step) => step.includes("p0-6-mcp-d1-query-snippet")));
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
