#!/usr/bin/env node
/**
 * P0.6 operator environment diagnostics — presence checks only (never prints values).
 *
 * Surfaces which credentials/env vars are available for live certification work.
 * Does not authenticate MCP servers or perform OAuth.
 *
 * Usage:
 *   node scripts/p0-6-operator-env-check.mjs
 *   node scripts/p0-6-operator-env-check.mjs --json
 */
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const jsonOut = process.argv.includes("--json");

function present(name) {
  const v = process.env[name];
  return typeof v === "string" && v.trim().length > 0;
}

async function probeCloudflareToken() {
  if (!present("CLOUDFLARE_API_TOKEN")) {
    return { ok: false, reason: "CLOUDFLARE_API_TOKEN unset" };
  }
  try {
    const res = await fetch("https://api.cloudflare.com/client/v4/user/tokens/verify", {
      headers: { Authorization: `Bearer ${process.env.CLOUDFLARE_API_TOKEN}` },
    });
    const body = await res.json();
    if (!body.success) {
      return { ok: false, reason: body.errors?.[0]?.message ?? "token verify failed" };
    }
    return { ok: true, status: body.result?.status ?? "active" };
  } catch (e) {
    return { ok: false, reason: e instanceof Error ? e.message : "network error" };
  }
}

const vars = [
  {
    id: "cloudflare_api_token",
    env: "CLOUDFLARE_API_TOKEN",
    phase: "live_d1_and_deploy",
    required_for: ["p0-6-d1-freeze-candidates.mjs live query", "p0-6-capture-revisions.mjs", "wrangler deploy"],
  },
  {
    id: "infisical_token",
    env: "INFISICAL_TOKEN",
    phase: "vault_and_secrets",
    required_for: ["Infisical MCP / vault-check", "provider secret resolution"],
  },
  {
    id: "github_token",
    env: "GITHUB_TOKEN",
    phase: "optional_ci",
    required_for: ["GitHub webhook / vault enforcement audit"],
    optional: true,
  },
];

const varReport = vars.map((v) => ({
  ...v,
  present: present(v.env),
}));

let cfProbe = { ok: false, reason: "not probed" };
if (present("CLOUDFLARE_API_TOKEN")) {
  cfProbe = await probeCloudflareToken();
}

let wranglerAvailable = false;
try {
  execFileSync("wrangler", ["--version"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
  wranglerAvailable = true;
} catch {
  wranglerAvailable = false;
}

const requiredMissing = varReport.filter((v) => !v.optional && !v.present).map((v) => v.env);
const readyForLiveD1 = present("CLOUDFLARE_API_TOKEN") && cfProbe.ok;
const readyForVault = present("INFISICAL_TOKEN");

const report = {
  program: "P0.6-operator-env-check",
  checked_at: new Date().toISOString(),
  variables: varReport,
  cloudflare_token_verify: cfProbe,
  wrangler_cli: wranglerAvailable,
  ready_for_live_d1_query: readyForLiveD1,
  ready_for_vault: readyForVault,
  ready_for_operator_certification: readyForLiveD1 && readyForVault,
  missing_required: requiredMissing,
  mcp_notes: [
    "Cloudflare MCP execute can live-query D1 tenant_connections when CLOUDFLARE_API_TOKEN is unset — see scripts/p0-6-mcp-d1-query-snippet.mjs.",
    "WorkOS One Access MCP requires browser auth (needsAuth) — cannot auto-populate freeze.",
    "Composio managed-provider OAuth does not populate D1 tenant_connections — use Nango Path A.",
    "Live C01/C10/C14 traces require operator One Access JWT + populated freeze + D1 connections.",
  ],
  boundary: "Presence and token-verify only — never logs secret values.",
};

if (jsonOut) {
  console.log(JSON.stringify(report, null, 2));
} else {
  console.log("=== P0.6 operator environment check ===");
  for (const v of varReport) {
    const tag = v.optional ? "optional" : "required";
    console.log(`[${v.present ? "SET" : "MISSING"}] ${v.env} (${tag}) — ${v.phase}`);
  }
  console.log(`wrangler_cli: ${wranglerAvailable ? "available" : "missing"}`);
  console.log(
    `cloudflare_token_verify: ${cfProbe.ok ? "ok" : `blocked (${cfProbe.reason})`}`
  );
  console.log(`ready_for_live_d1_query: ${readyForLiveD1}`);
  console.log(`ready_for_vault: ${readyForVault}`);
  console.log(`ready_for_operator_certification: ${report.ready_for_operator_certification}`);
  if (requiredMissing.length > 0) {
    console.log("missing_required:");
    for (const m of requiredMissing) console.log(`  - ${m}`);
  }
}

process.exit(report.ready_for_operator_certification ? 0 : 2);
