import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  SUPERMEMORY_CONTAINER_TAG,
  buildSupermemorySummaryCard,
  formatHandoffMarkdown,
  scanRedactionViolations,
} from "./agent-continuity.mjs";

describe("Development Agent Continuity CLI & Redaction Guardrails", () => {
  it("passes clean handoff markdown with zero redaction violations", () => {
    const md = formatHandoffMarkdown({
      host: "antigravity",
      timestamp: "2026-10-25T15:30:00Z",
      branch: "feat/marketing-product-site-domain-doors",
      headSha: "3f90b45ea2b2bd2145d4b26780f3439bc140cdfb",
      goal: "Verify cross-host continuity handoff",
      decisions: "Use repo-relative paths and Supermemory tag spineworkspace",
      gates: "pnpm check:architecture (31/31 pass)",
      openItems: "None",
    });
    assert.deepEqual(scanRedactionViolations(md), []);
    assert.ok(md.includes("`antigravity`"));
    assert.ok(md.includes("`spineworkspace`"));
  });

  it("blocks leaked secret tokens and raw home directory paths", () => {
    const withHome = "Edited file at /Users/alice/Github/spineworkspace-live/apps/web/page.tsx";
    assert.ok(scanRedactionViolations(withHome).includes("unredacted_home_path"));

    const withSecret = "Token was sk-proj1234567890abcdefghijklmnop";
    assert.ok(scanRedactionViolations(withSecret).includes("secret_pattern:openai_key"));
  });

  it("builds a curated Supermemory summary card conforming to Runtime Invariant #16", () => {
    const card = buildSupermemorySummaryCard({
      host: "kiro",
      timestamp: "2026-10-25T15:30:00Z",
      branch: "feat/continuity",
      headSha: "3f90b45ea2b2bd2145d4b26780f3439bc140cdfb",
      goal: "Unify dot-folder continuity",
      decisions: "Thin host projections + Supermemory curated card",
      gates: "31/31 pass",
      openItems: "Next agent continues from LATEST-HANDOFF.md",
    });
    assert.equal(card.containerTag, SUPERMEMORY_CONTAINER_TAG);
    assert.equal(card.customId, "dev-handoff-2026-10-25-kiro-3f90b45ea2b2");
    assert.equal(card.metadata.curated, true);
    assert.equal(card.metadata.host, "kiro");
  });
});
