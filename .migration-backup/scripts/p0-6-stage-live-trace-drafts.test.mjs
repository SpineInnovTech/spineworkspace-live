#!/usr/bin/env node
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

// Smoke: script runs against real template (CRM may be blocked → exit 2 OK)
try {
  execFileSync("node", ["scripts/p0-6-stage-live-trace-drafts.mjs", "--json"], {
    cwd: root,
    encoding: "utf8",
  });
} catch (e) {
  assert.equal(e.status, 2);
  const report = JSON.parse(e.stdout);
  assert.equal(report.ownership_model, "discover-host-and-managed-only");
  assert.equal(report.staged.support_ready, true);
  assert.equal(report.staged.communication_ready, true);
  assert.equal(report.staged.crm_ready, false);
}

console.log("p0-6-stage-live-trace-drafts.test.mjs — pass");
