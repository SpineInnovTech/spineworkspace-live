#!/usr/bin/env node
/**
 * P0.6 Failure Matrix — local proof anchors + live-only registry.
 *
 * Maps each injected fault to existing automated proof where available.
 * Live-only faults are listed for C08/C09 execution on Customer Zero.
 *
 * Run: node --test scripts/p0-6-failure-matrix.test.mjs
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

/** Faults with local unit/integration anchors already in repo. */
const LOCAL_ANCHORS = [
  {
    fault: "Foreign tenant Work ID / continuity scope bleed",
    proof: "services/mcp-connector/src/continuity-bridge.test.ts",
    cert: "C09",
  },
  {
    fault: "Continuity advance without tenant predicate",
    proof: "services/pipeline/src/canonical/work-continuity-writer.test.ts",
    cert: "C09",
  },
  {
    fault: "Proposal ID masquerading as approval ID",
    proof: "services/intelligence/src/govern/approval-lineage.test.ts",
    cert: "C05",
  },
  {
    fault: "Untrusted identity keys on AI chat route",
    proof: "apps/web/app/api/ai/chat/route.test.ts",
    cert: "C03",
  },
  {
    fault: "Brainstorm direct operational write",
    proof: "apps/web/app/api/brainstorm/execute/route.test.ts",
    cert: "C05",
  },
  {
    fault: "Provider acknowledgement recorded as verified completion (R22)",
    proof: "scripts/validate/check-architecture-boundaries.mjs Rule R22",
    cert: "C06",
  },
  {
    fault: "Supermemory historical conflict → canonical Spine remains authoritative",
    proof: "services/continuity/src/supermemory-grounding-bridge.test.ts",
    cert: "C13",
  },
  {
    fault: "Twin Supermemory recall must stay non-authoritative",
    proof: "services/iw-agent-runtime/src/ecosystem/supermemory-recall.test.ts",
    cert: "C13",
  },
];

/** Faults requiring live Customer Zero injection (C08 failure matrix). */
const LIVE_ONLY_FAULTS = [
  "Context-fetch unavailable → explicit degraded/denied; no broad fallback",
  "Expired approval → deny execution",
  "Altered approved plan → deny execution",
  "Provider returns 200 but state unchanged → divergent, not completed",
  "Provider timeout but state changed → observation recovers actual outcome",
  "Outbox consumer unavailable → canonical durable, event recoverable",
  "Duplicate outcome event → one logical closure",
  "Duplicate verification → one logical completion",
  "Stale observation → cannot regress newer state",
  "Revoked connection → no silent credential fallback",
  "Supermemory historical conflict → canonical Spine remains authoritative",
];

test("P0.6 failure matrix — local anchors exist on disk", () => {
  for (const row of LOCAL_ANCHORS) {
    const path = join(root, row.proof.split(" ")[0]);
    assert.ok(readFileSync(path, "utf8").length > 0, `${row.fault} anchor missing: ${row.proof}`);
  }
});

test("P0.6 failure matrix — live-only faults registered for C08/C09/C13", () => {
  assert.ok(LIVE_ONLY_FAULTS.length >= 10);
  const evidence = readFileSync(
    join(root, "docs/evidence/2026-10-02/P0-6-RUNTIME-CERTIFICATION.md"),
    "utf8"
  );
  for (const fault of LIVE_ONLY_FAULTS) {
    const needle = fault.split(" →")[0].trim();
    assert.ok(
      evidence.includes(needle) || evidence.toLowerCase().includes(needle.toLowerCase()),
      `Evidence must document live fault: ${fault}`
    );
  }
});

test("P0.6 failure matrix — Supermemory cannot grant authority (C13 contract)", () => {
  const evidence = readFileSync(
    join(root, "docs/evidence/2026-10-02/P0-6-RUNTIME-CERTIFICATION.md"),
    "utf8"
  );
  assert.match(evidence, /Historical recall ≠ canonical fact/);
  assert.match(evidence, /Historical recall ≠ current authority/);
  assert.match(evidence, /Historical recall ≠ organizational-memory promotion/);
});
