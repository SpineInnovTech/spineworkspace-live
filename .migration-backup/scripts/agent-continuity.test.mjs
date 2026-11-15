import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  SUPERMEMORY_CONTAINER_TAG,
  SUPERMEMORY_NAMESPACE,
  buildSupermemorySummaryCard,
  formatHandoffMarkdown,
  pushHandoffToSupermemory,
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
    assert.equal(card.namespace, SUPERMEMORY_NAMESPACE);
    assert.equal(SUPERMEMORY_CONTAINER_TAG, SUPERMEMORY_NAMESPACE);
    assert.equal(card.id, "dev-handoff-2026-10-25-kiro-3f90b45ea2b2");
    assert.equal(card.taskType, "memory");
    assert.equal(card.dreaming, "instant");
    assert.equal(card.metadata.curated, true);
    assert.equal(card.metadata.host, "kiro");
  });

  it("pushHandoffToSupermemory skips without API key", async () => {
    const doc = buildSupermemorySummaryCard({
      host: "cursor",
      timestamp: "2026-10-26T00:00:00Z",
      branch: "dev",
      headSha: "abc123",
      goal: "g",
      decisions: "d",
      gates: "ok",
      openItems: "none",
    });
    const result = await pushHandoffToSupermemory(doc, undefined);
    assert.equal(result.skipped, true);
  });

  it("pushHandoffToSupermemory posts v5 document ingest", async () => {
    const doc = buildSupermemorySummaryCard({
      host: "cursor",
      timestamp: "2026-10-26T00:00:00Z",
      branch: "dev",
      headSha: "abc123def456",
      goal: "g",
      decisions: "d",
      gates: "ok",
      openItems: "none",
    });
    let capturedUrl = "";
    let capturedBody = null;
    const mockFetch = async (url, init) => {
      capturedUrl = url;
      capturedBody = JSON.parse(init.body);
      return {
        ok: true,
        json: async () => ({ id: doc.id, status: "queued" }),
      };
    };
    const result = await pushHandoffToSupermemory(doc, "test-key", mockFetch);
    assert.equal(result.ok, true);
    assert.ok(capturedUrl.includes("/ns/spineworkspace/document"));
    assert.equal(capturedBody.id, doc.id);
    assert.equal(capturedBody.taskType, "memory");
    assert.equal(capturedBody.dreaming, "instant");
  });
});
