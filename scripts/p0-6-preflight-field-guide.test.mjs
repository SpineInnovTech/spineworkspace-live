#!/usr/bin/env node
/**
 * P0.6 pre-flight field guide + hints anchors.
 *
 * Run: node --test scripts/p0-6-preflight-field-guide.test.mjs
 */
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

test("preflight field guide reports missing fields when freeze incomplete", () => {
  let exitCode = 0;
  try {
    execFileSync("node", ["scripts/p0-6-preflight-field-guide.mjs", "--json"], {
      cwd: root,
      encoding: "utf8",
    });
  } catch (e) {
    exitCode = e.status ?? 1;
  }
  assert.equal(exitCode, 2);
});

test("preflight hints resolve auth_graph.auth_bindings for support candidates", () => {
  const out = execFileSync("node", ["scripts/p0-6-preflight-hints.mjs", "--json"], {
    cwd: root,
    encoding: "utf8",
  });
  const report = JSON.parse(out);
  const support = report.suggested_freeze_mapping?.support ?? [];
  const hubspot = support.find((row) => row.provider === "hubspot");
  assert.ok(hubspot, "expected hubspot support hint from auth_graph.auth_bindings");
  assert.ok(
    hubspot.connection_id_candidates.includes("ab_b847ce18d967"),
    "expected hubspot auth_binding_id in candidates"
  );
});

test("preflight validate points operators to field guide", () => {
  let out = "";
  try {
    out = execFileSync("node", ["scripts/p0-6-preflight-validate.mjs"], {
      cwd: root,
      encoding: "utf8",
    });
  } catch (e) {
    out = `${e.stdout ?? ""}${e.stderr ?? ""}`;
    assert.equal(e.status, 2);
  }
  assert.match(out, /preflight-field-guide\.mjs/);
});
