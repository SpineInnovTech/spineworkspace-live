#!/usr/bin/env node
/**
 * Run: node --test scripts/lib/parse-gap-register.test.mjs
 */
import assert from "node:assert/strict";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import { getBlockingGaps, parseGapRegister } from "./parse-gap-register.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "../..");
const gapCsv = join(root, "docs/evidence/2026-10-02/SpineWorkspace_Gap_Register.csv");

test("parseGapRegister loads G46 as Partial and blocking P0 gaps G21/G42", () => {
  const rows = parseGapRegister(gapCsv);
  assert.ok(rows.length >= 54);
  const g46 = rows.find((r) => r.id === "G46");
  assert.equal(g46?.status, "Partial");
  const p0Blocking = getBlockingGaps(rows, { priority: "P0" });
  const ids = p0Blocking.map((r) => r.id);
  assert.ok(ids.includes("G21"));
  assert.ok(ids.includes("G42"));
  assert.ok(!ids.includes("G46"));
});
