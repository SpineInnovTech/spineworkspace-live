#!/usr/bin/env node
/**
 * Push distilled marketing canon to Supermemory for agent continuity.
 * Requires SUPERMEMORY_API_KEY and optional SUPERMEMORY_CONTAINER_TAG (default: spineworkspace-marketing).
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";

const root = join(import.meta.dirname, "..", "..");
const apiKey = process.env.SUPERMEMORY_API_KEY;
const containerTag = process.env.SUPERMEMORY_CONTAINER_TAG ?? "spineworkspace-marketing";

if (!apiKey) {
  console.error("SUPERMEMORY_API_KEY not set — skipping sync. See docs/marketing/README.md");
  process.exit(0);
}

const briefPath = join(root, "docs/marketing/HOMEPAGE-BRIEF-2026-10-06.md");
const gatePath = join(root, "docs/marketing/MARKETING-CLAIM-VALIDATION-GATE.md");

const memories = [
  {
    content: readFileSync(briefPath, "utf8").slice(0, 12000),
    isStatic: true,
    metadata: { source: "docs/marketing/HOMEPAGE-BRIEF-2026-10-06.md", kind: "marketing-brief" },
  },
  {
    content: readFileSync(gatePath, "utf8"),
    isStatic: true,
    metadata: { source: "docs/marketing/MARKETING-CLAIM-VALIDATION-GATE.md", kind: "claim-gate" },
  },
  {
    content:
      "SpineWorkspace marketing: whole workspace (Work + Business Context + Twin + knowledge + approvals + continuity). Account Brief is one illustrative lens only. Host-first: reuse authorized host connections; Activation Hub is in-bench not pre-login. Doctrine: Context you own. AI you rent. Approval in between. Read docs/marketing/ before editing apps/marketing.",
    isStatic: true,
    metadata: { kind: "agent-orientation" },
  },
];

const res = await fetch("https://api.supermemory.ai/v4/memories", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${apiKey}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({ containerTag, memories }),
});

if (!res.ok) {
  const body = await res.text();
  console.error(`Supermemory sync failed (${res.status}):`, body.slice(0, 500));
  process.exit(1);
}

const data = await res.json();
console.log(`Supermemory: created ${data.memories?.length ?? 0} memories in container "${containerTag}"`);
