import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

import { loadRegistry, renderReport, REPORT_PATH, slug } from "./registry.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const reg = loadRegistry(ROOT);
const of = (app) => reg.screens.filter((s) => s.application === app);

test("every cited design, route and contract exists, and every ID is unique", () => {
  assert.deepEqual(reg.errors, []);
});

test("keeps the founder's inventory counts (2026-12-02)", () => {
  const domains = Object.fromEntries(
    [...new Set(of("WB").filter((s) => s.domain).map((s) => s.domain))].map((d) => [d, of("WB").filter((s) => s.domain === d).length])
  );
  assert.deepEqual(domains, {
    D01: 19, D02: 23, D03: 21, D04: 37, D05: 20, D06: 21, D07: 22, D08: 27, D09: 21, D10: 23, D11: 19, D12: 21, D13: 22,
  });
  assert.equal(Object.values(domains).reduce((a, b) => a + b, 0), 296);
  assert.equal(of("WB").filter((s) => !s.domain).length, 107);
  assert.equal(of("AUTH").filter((s) => s.id.startsWith("AUTH-")).length, 20);
  assert.equal(of("AUTH").filter((s) => s.id.startsWith("ONB-")).length, 33);
  assert.equal(of("MKT").filter((s) => /^MKT-D\d\d$/.test(s.id)).length, 13);
  assert.equal(reg.shell.length, 20);
  assert.equal(reg.states.length, 24);
  assert.equal(reg.journeys.length, 12);
});

test("uses the founder's ID forms", () => {
  assert.ok(reg.screens.some((s) => s.id === "WB-D04-ACCOUNT360"));
  assert.ok(reg.screens.some((s) => s.id === "AUTH-02" && s.name === "Sign In"));
  assert.equal(slug("Win/Loss Analysis"), "WIN-LOSS-ANALYSIS");
  assert.equal(slug("ARR & MRR"), "ARR-AND-MRR");
});

test("never claims what it cannot prove", () => {
  for (const s of reg.screens) {
    assert.equal(s.binding, "pending-verification", s.id);
    assert.equal(s.authenticatedTest, "pending-verification", s.id);
    assert.equal(s.deployment, "pending-verification", s.id);
  }
  assert.ok(of("FAB").every((s) => s.route !== "present"), "Spine Fabric has no application of its own yet");
  assert.ok(of("WB").filter((s) => s.domain).every((s) => s.route === "external"));
});

test("the committed report is current", () => {
  assert.equal(readFileSync(path.join(ROOT, REPORT_PATH), "utf8"), renderReport(reg));
});
