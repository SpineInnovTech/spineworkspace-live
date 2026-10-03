#!/usr/bin/env node
/**
 * Run: node --test scripts/p0-6-scaffold-live-evidence.test.mjs
 */
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

const TEMPLATE_PATHS = [
  "docs/evidence/2026-10-02/c01-multi-source-trace-template.json",
  "docs/evidence/2026-10-02/c10-host-install-trace-template.json",
  "docs/evidence/2026-10-02/c14-renewal-risk-trace-template.json",
];

test("scaffold-live-evidence writes all P0.6 trace templates", () => {
  execFileSync("node", ["scripts/p0-6-scaffold-live-evidence.mjs", "--apply"], {
    cwd: root,
    encoding: "utf8",
  });
  for (const rel of TEMPLATE_PATHS) {
    assert.ok(existsSync(join(root, rel)), `expected template ${rel}`);
  }
});

test("scaffold-live-evidence is idempotent", () => {
  const out = execFileSync("node", ["scripts/p0-6-scaffold-live-evidence.mjs", "--apply", "--json"], {
    cwd: root,
    encoding: "utf8",
  });
  const report = JSON.parse(out);
  assert.ok(report.templates.every((row) => row.action === "skip"));
});
