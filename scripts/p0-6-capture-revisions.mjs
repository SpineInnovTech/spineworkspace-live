#!/usr/bin/env node
/**
 * Capture live Cloudflare Worker version ids into P0.6 pre-flight freeze runtime.* fields.
 *
 * Requires authenticated wrangler (CLOUDFLARE_API_TOKEN or wrangler login).
 * Does not invent provider bindings — only runtime revision ids from wrangler.
 *
 * Usage:
 *   node scripts/p0-6-capture-revisions.mjs
 *   node scripts/p0-6-capture-revisions.mjs --json
 *   node scripts/p0-6-capture-revisions.mjs --apply   # write runtime.* into freeze yaml
 */
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const freezePath = join(root, "docs/evidence/2026-10-02/P0-6-PREFLIGHT-FREEZE.yaml");
const jsonOut = process.argv.includes("--json");
const apply = process.argv.includes("--apply");
const fromEvidence = process.argv.includes("--from-evidence");
const evidencePath = join(
  root,
  "docs/evidence/2026-10-02/p0-6-cloudflare-account-audit.json"
);

const SERVICE_MAP = [
  { freezeField: "runtime.gateway_revision", worker: "spineworkspace-gateway" },
  { freezeField: "runtime.pipeline_revision", worker: "spineworkspace-pipeline" },
  { freezeField: "runtime.hermes_revision", worker: "spineworkspace-hermes" },
  { freezeField: "runtime.context_fetch_revision", worker: "spineworkspace-context-fetch" },
  { freezeField: "runtime.mcp_revision", worker: "mcp-connector-prod" },
  { freezeField: "runtime.continuity_revision", worker: "spineworkspace-continuity" },
  { freezeField: "runtime.intelligence_revision", worker: "spineworkspace-intelligence" },
];

const accountId =
  process.env.CLOUDFLARE_ACCOUNT_ID ?? "a1bbbb12a32cdbb68dd170b09fe8b5f3";
const apiToken = process.env.CLOUDFLARE_API_TOKEN;

async function listLatestVersionApi(workerName) {
  const url = `https://api.cloudflare.com/client/v4/accounts/${accountId}/workers/scripts/${workerName}/versions?per_page=5`;
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${apiToken}` },
  });
  const body = await res.json();
  if (!body.success) {
    const msg = body.errors?.map((e) => e.message).join("; ") ?? res.statusText;
    const missing = /does not exist|10007/i.test(msg);
    return {
      ok: false,
      version_id: null,
      error: missing ? `worker missing (${workerName})` : msg,
    };
  }
  const items = body.result?.items ?? [];
  if (!items.length) {
    return { ok: false, version_id: null, error: "no versions returned" };
  }
  const latest = [...items].sort((a, b) => (b.number ?? 0) - (a.number ?? 0))[0];
  const versionId = latest.id ?? null;
  if (!versionId) {
    return { ok: false, version_id: null, error: "version id missing in API response" };
  }
  return {
    ok: true,
    version_id: String(versionId),
    created_on: latest.metadata?.created_on ?? null,
    error: null,
    source: "cloudflare_api",
  };
}

function listLatestVersionWrangler(workerName) {
  try {
    const raw = execFileSync(
      "pnpm",
      ["exec", "wrangler", "versions", "list", "--name", workerName, "--json"],
      { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }
    );
    const parsed = JSON.parse(raw);
    const versions = Array.isArray(parsed)
      ? parsed
      : parsed.versions ?? parsed.result ?? [];
    if (!Array.isArray(versions) || versions.length === 0) {
      return { ok: false, version_id: null, error: "no versions returned" };
    }
    const sorted = [...versions].sort((a, b) => {
      const ta = Date.parse(a.created_on ?? a.created_at ?? 0);
      const tb = Date.parse(b.created_on ?? b.created_at ?? 0);
      return tb - ta;
    });
    const latest = sorted[0];
    const versionId = latest.id ?? latest.version_id ?? latest.tag ?? null;
    if (!versionId) {
      return { ok: false, version_id: null, error: "version id missing in wrangler response" };
    }
    return {
      ok: true,
      version_id: String(versionId),
      created_on: latest.created_on ?? latest.created_at ?? null,
      error: null,
    };
  } catch (e) {
    const msg = `${e.stdout ?? ""}${e.stderr ?? ""}${e.message ?? ""}`.trim();
    const authHint = /not authenticated|unauthorized|api token|10000|login required|oauth token/i.test(
      msg
    );
    return {
      ok: false,
      version_id: null,
      error: authHint
        ? "wrangler not authenticated — set CLOUDFLARE_API_TOKEN or run wrangler login"
        : msg.split("\n").slice(-3).join(" "),
    };
  }
}

function patchYamlField(content, dottedField, value) {
  const parts = dottedField.split(".");
  const leafKey = parts[parts.length - 1];
  const indent = parts.length > 1 ? "  ".repeat(parts.length - 1) : "";
  const re = new RegExp(`^(${indent}${leafKey}:\\s*)(?:null|[^\\n#]+)(.*)$`, "m");
  if (!re.test(content)) {
    throw new Error(`field not found in freeze yaml: ${dottedField}`);
  }
  const suffix = value === null ? "null" : String(value);
  return content.replace(re, `$1${suffix}$2`);
}

function capturesFromEvidence() {
  const audit = JSON.parse(readFileSync(evidencePath, "utf8"));
  return SERVICE_MAP.map((svc) => {
    const row = audit.required_workers?.[svc.worker];
    const versionId = row?.version_id ?? null;
    const missing = row?.status === "missing" || !versionId;
    return {
      freeze_field: svc.freezeField,
      worker: svc.worker,
      ok: !missing,
      version_id: versionId,
      error: missing ? row?.error ?? `worker missing (${svc.worker})` : null,
      source: "evidence_audit",
    };
  });
}

async function listLatestVersion(workerName) {
  if (apiToken) {
    const api = await listLatestVersionApi(workerName);
    if (api.ok) return api;
    const wrangler = listLatestVersionWrangler(workerName);
    if (wrangler.ok) return { ...wrangler, source: "wrangler" };
    return api;
  }
  const wrangler = listLatestVersionWrangler(workerName);
  if (wrangler.ok) return { ...wrangler, source: "wrangler" };
  return wrangler;
}

const captures = [];
let authBlocked = false;

if (fromEvidence) {
  captures.push(...capturesFromEvidence());
} else {
  for (const svc of SERVICE_MAP) {
    const result = await listLatestVersion(svc.worker);
    if (
      !result.ok &&
      /not authenticated|api token|unauthorized|login required/i.test(result.error ?? "")
    ) {
      authBlocked = true;
    }
    captures.push({
      freeze_field: svc.freezeField,
      worker: svc.worker,
      ...result,
    });
  }
}

const captured = captures.filter((c) => c.ok);
const failed = captures.filter((c) => !c.ok);

let applied = [];
if (apply && captured.length > 0) {
  let freeze = readFileSync(freezePath, "utf8");
  for (const row of captured) {
    freeze = patchYamlField(freeze, row.freeze_field, row.version_id);
    applied.push(row.freeze_field);
  }
  writeFileSync(freezePath, freeze, "utf8");
}

const report = {
  program: "P0.6-capture-revisions",
  captured: captured.length,
  required: SERVICE_MAP.length,
  auth_blocked: authBlocked,
  captures,
  applied_fields: applied,
  freeze_path: "docs/evidence/2026-10-02/P0-6-PREFLIGHT-FREEZE.yaml",
  boundary: [
    "Revision ids are runtime evidence only — operator must confirm deploy target matches certification SHA.",
    "Does not populate CRM/support/communication or trace lineage fields.",
  ],
};

if (jsonOut) {
  console.log(JSON.stringify(report, null, 2));
} else {
  console.log("=== P0.6 capture live worker revisions ===");
  for (const row of captures) {
    const status = row.ok ? row.version_id : `FAIL (${row.error})`;
    console.log(`${row.freeze_field}: ${status}`);
  }
  console.log("");
  console.log(`captured: ${report.captured}/${report.required}`);
  if (apply) {
    console.log(`applied to freeze: ${applied.length} field(s)`);
  } else if (captured.length > 0) {
    console.log("Run with --apply to write runtime.* into P0-6-PREFLIGHT-FREEZE.yaml");
  }
  if (authBlocked) {
    console.log("");
    console.log("Auth required: unset CLOUDFLARE_API_TOKEN is OK for local-only work;");
    console.log("operators must authenticate wrangler before live revision capture.");
  }
}

process.exit(authBlocked && captured.length === 0 ? 2 : failed.length > 0 ? 1 : 0);
