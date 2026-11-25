#!/usr/bin/env node
/** Fail fast when mock gateway lacks console upstream routes (Playwright prereq). */
const base = (process.env.IW_GATEWAY_URL?.trim() || "http://127.0.0.1:8786").replace(/\/+$/, "");
const authHeaders = {
  authorization: "Bearer customer-zero-local",
  "x-tenant-id": "tenant-demo",
};

async function mustNot404(path, label) {
  const res = await fetch(`${base}${path}`, { headers: authHeaders });
  if (res.status === 404) {
    const body = await res.json().catch(() => ({}));
    if (body?.error === "not_found") {
      console.error(`mock gateway missing ${label}; run IW_MOCK_GATEWAY_FORCE_RESTART=1 bash .cursor/cloud-agent-start.sh`);
      process.exit(1);
    }
  }
}

await mustNot404("/api/v1/governance-console/traces", "governance-console routes");
await mustNot404("/api/v1/access/grants", "access/grants");
await mustNot404("/api/v1/activation/runs?limit=1", "activation/runs");
await mustNot404("/api/v1/configuration-lifecycle/versions", "configuration-lifecycle/versions");
await mustNot404("/api/v1/workspace/discovery", "workspace/discovery");
await mustNot404("/api/v1/knowledge/search?q=renewal&limit=5", "knowledge/search");
await mustNot404("/api/v1/continuity-console", "continuity-console");
await mustNot404("/api/v1/onboarding/schema", "onboarding/schema");
await mustNot404("/api/v1/mcp-inventory", "mcp-inventory");
await mustNot404("/api/v1/developers", "developers");
await mustNot404("/api/v1/cognitive/twin/signals", "cognitive/twin/signals");
await mustNot404("/api/v1/cognitive/memories", "cognitive/memories");
await mustNot404("/api/v1/knowledge/documents", "knowledge/documents");
await mustNot404("/api/v1/pipeline-console", "pipeline-console");
await mustNot404("/api/v1/context-graph", "context-graph");
await mustNot404("/api/v1/intelligence-console", "intelligence-console");
await mustNot404("/api/v1/billing/usage/tenant-demo", "billing/usage");