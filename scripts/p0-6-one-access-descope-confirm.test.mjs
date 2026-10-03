#!/usr/bin/env node
/**
 * Run: node --test scripts/p0-6-one-access-descope-confirm.test.mjs
 */
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

test("Descope One Access confirm passes registry + freeze principal gate", () => {
  const out = execFileSync("node", ["scripts/p0-6-one-access-descope-confirm.mjs", "--json"], {
    cwd: root,
    encoding: "utf8",
  });
  const report = JSON.parse(out);
  assert.equal(report.ok, true);
  assert.equal(report.idp, "descope");
  assert.equal(report.workos_path.required, false);
  assert.equal(report.idp_registry.primary_idp, "descope");
  assert.equal(report.template.matches_founder_descope_subject, true);
});

test("preflight apply --via-descope accepts Descope-confirmed template", () => {
  const out = execFileSync(
    "node",
    [
      "scripts/p0-6-preflight-apply.mjs",
      "--from",
      "docs/evidence/2026-10-03/p0-6-preflight-freeze-operator-template.json",
      "--confirm-one-access",
      "--via-descope",
      "--dry-run",
    ],
    { cwd: root, encoding: "utf8" }
  );
  assert.match(out, /operator-confirmed/);
  assert.match(out, /Dry-run/);
});
