#!/usr/bin/env node
/**
 * Run: node --test scripts/p0-6-operator-env-check.test.mjs
 */
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

test("operator env check exits 2 when required vars missing in cloud agent", () => {
  let code = 0;
  let out = "";
  try {
    out = execFileSync("node", ["scripts/p0-6-operator-env-check.mjs", "--json"], {
      cwd: root,
      encoding: "utf8",
      env: { ...process.env, CLOUDFLARE_API_TOKEN: "", INFISICAL_TOKEN: "" },
    });
  } catch (e) {
    code = e.status ?? 1;
    out = e.stdout ?? "";
  }
  assert.equal(code, 2);
  const report = JSON.parse(out);
  assert.equal(report.ready_for_operator_certification, false);
  assert.ok(report.missing_required.includes("CLOUDFLARE_API_TOKEN"));
  assert.ok(report.missing_required.includes("INFISICAL_TOKEN"));
  assert.ok(Array.isArray(report.mcp_notes));
});
