#!/usr/bin/env node
/**
 * Run: node --test scripts/p0-6-record-live-trace.test.mjs
 */
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

test("record-live-trace rejects pending_live and missing required fields", () => {
  const dir = mkdtempSync(join(tmpdir(), "p06-trace-"));
  const bad = join(dir, "bad.json");
  writeFileSync(
    bad,
    JSON.stringify({
      certification: "C01",
      status: "pending_live",
      sources: { crm: {}, support: {}, communication: {} },
      trace_lineage: {},
      operator_sign_off: {},
      provenance: { fixture_used: false },
    })
  );
  try {
    execFileSync("node", ["scripts/p0-6-record-live-trace.mjs", "--cert", "C01", "--from", bad], {
      cwd: root,
      encoding: "utf8",
    });
    assert.fail("expected validation failure");
  } catch (e) {
    assert.equal(e.status, 1);
  }
});

test("record-live-trace accepts valid C01 payload in dry-run", () => {
  const dir = mkdtempSync(join(tmpdir(), "p06-trace-"));
  const good = join(dir, "good.json");
  writeFileSync(
    good,
    JSON.stringify({
      certification: "C01",
      gap: "G21",
      status: "recorded_live",
      account_id: "acct_test",
      sources: {
        crm: { provider: "apollo", connection_id: "ab_test", artifact_ref: "ref", ingested_at: "2026-10-03T00:00:00Z" },
        support: { provider: "hubspot", connection_id: "ab_support", artifact_ref: "ref", ingested_at: "2026-10-03T00:00:00Z" },
        communication: { provider: "gmail", artifact_id: "msg_1", ingested_at: "2026-10-03T00:00:00Z" },
      },
      trace_lineage: { trace_id: "trace-1", correlation_id: "corr-1", work_id: "work-1" },
      provenance: { fixture_used: false, freshness_observed: true, authorized_path: "loader" },
      operator_sign_off: { completed_at: "2026-10-03T00:00:00Z", notes: "test" },
    })
  );
  const out = execFileSync(
    "node",
    ["scripts/p0-6-record-live-trace.mjs", "--cert", "C01", "--from", good, "--dry-run", "--json"],
    { cwd: root, encoding: "utf8" }
  );
  const report = JSON.parse(out);
  assert.equal(report.valid, true);
  assert.match(report.output_path, /c01-multi-source-trace-/);
});
