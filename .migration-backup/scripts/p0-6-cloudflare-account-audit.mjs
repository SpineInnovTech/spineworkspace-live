#!/usr/bin/env node
/**
 * Audit SpineWorkspace Cloudflare account for P0.6 certification workers.
 *
 * Uses CLOUDFLARE_API_TOKEN when set; otherwise exits 2 with operator guidance.
 * Does not print secrets.
 *
 * Usage:
 *   node scripts/p0-6-cloudflare-account-audit.mjs
 *   node scripts/p0-6-cloudflare-account-audit.mjs --json
 */
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const jsonOut = process.argv.includes("--json");
const writeEvidence = process.argv.includes("--write-evidence");
const accountId =
  process.env.CLOUDFLARE_ACCOUNT_ID ?? "a1bbbb12a32cdbb68dd170b09fe8b5f3";
const token = process.env.CLOUDFLARE_API_TOKEN;

const REQUIRED = [
  "spineworkspace-gateway",
  "spineworkspace-pipeline",
  "spineworkspace-hermes",
  "spineworkspace-context-fetch",
  "mcp-connector-prod",
  "spineworkspace-continuity",
  "spineworkspace-intelligence",
  "iw-agent-runtime",
];

const FREEZE_MAP = {
  "spineworkspace-gateway": "runtime.gateway_revision",
  "spineworkspace-pipeline": "runtime.pipeline_revision",
  "spineworkspace-hermes": "runtime.hermes_revision",
  "spineworkspace-context-fetch": "runtime.context_fetch_revision",
  "mcp-connector-prod": "runtime.mcp_revision",
  "spineworkspace-continuity": "runtime.continuity_revision",
  "spineworkspace-intelligence": "runtime.intelligence_revision",
};

async function cf(path, query = {}) {
  const qs = new URLSearchParams(
    Object.entries(query).filter(([, v]) => v !== undefined && v !== null)
  ).toString();
  const url = `https://api.cloudflare.com/client/v4${path}${qs ? `?${qs}` : ""}`;
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const body = await res.json();
  if (!body.success) {
    const msg = body.errors?.map((e) => e.message).join("; ") ?? res.statusText;
    throw new Error(msg);
  }
  return body;
}

function releaseSha() {
  return execFileSync("git", ["rev-parse", "HEAD"], {
    cwd: root,
    encoding: "utf8",
  }).trim();
}

if (!token) {
  const msg = {
    program: "P0.6-cloudflare-account-audit",
    auth: "missing CLOUDFLARE_API_TOKEN",
    operator: [
      "Set CLOUDFLARE_API_TOKEN (Workers Scripts Edit) and re-run.",
      "Cloud Agent alternative: authenticate Cloudflare MCP and use execute tool.",
    ],
  };
  if (jsonOut) console.log(JSON.stringify(msg, null, 2));
  else {
    console.log("=== P0.6 Cloudflare account audit ===");
    console.log("BLOCKED: CLOUDFLARE_API_TOKEN not set");
    console.log("Authenticate wrangler or export token, then re-run.");
  }
  process.exit(2);
}

const workers = {};
const missing = [];

for (const name of REQUIRED) {
  try {
    await cf(`/accounts/${accountId}/workers/scripts/${name}`);
    const versions = await cf(
      `/accounts/${accountId}/workers/scripts/${name}/versions`,
      { per_page: 5 }
    );
    const items = versions.result?.items ?? [];
    const latest = [...items].sort((a, b) => (b.number ?? 0) - (a.number ?? 0))[0];
    workers[name] = latest
      ? {
          status: "deployed",
          version_id: latest.id,
          version_number: latest.number,
          created_on: latest.metadata?.created_on ?? null,
          freeze_field: FREEZE_MAP[name] ?? null,
        }
      : { status: "deployed", version_id: null, error: "no versions" };
  } catch (e) {
    const notFound = /does not exist|10007/i.test(String(e.message ?? e));
    workers[name] = {
      status: notFound ? "missing" : "error",
      error: String(e.message ?? e),
      freeze_field: FREEZE_MAP[name] ?? null,
    };
    if (notFound) missing.push(name);
  }
}

const report = {
  program: "P0.6-cloudflare-account-audit",
  captured_at: new Date().toISOString(),
  account_id: accountId,
  release_sha: releaseSha(),
  required_workers: workers,
  missing,
  deploy_blockers: missing.map(
    (n) => `${n} not deployed — see p0-6-preview-deploy-plan.mjs`
  ),
};

if (writeEvidence) {
  const out = join(root, "docs/evidence/2026-10-02/p0-6-cloudflare-account-audit.json");
  writeFileSync(out, `${JSON.stringify(report, null, 2)}\n`, "utf8");
}

if (jsonOut) {
  console.log(JSON.stringify(report, null, 2));
} else {
  console.log("=== P0.6 Cloudflare account audit ===");
  for (const name of REQUIRED) {
    const row = workers[name];
    const tail = row.version_id
      ? row.version_id
      : row.status === "missing"
        ? "MISSING"
        : `ERROR (${row.error})`;
    console.log(`${name}: ${tail}`);
  }
  console.log("");
  console.log(`missing: ${missing.length ? missing.join(", ") : "(none)"}`);
  if (writeEvidence) {
    console.log("Wrote docs/evidence/2026-10-02/p0-6-cloudflare-account-audit.json");
  }
}

process.exit(missing.length > 0 ? 1 : 0);
