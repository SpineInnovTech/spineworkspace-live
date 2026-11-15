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
 *   node scripts/p0-6-capture-revisions.mjs --from-json docs/evidence/.../p0-6-runtime-revisions-live.json --verify
 *   node scripts/p0-6-capture-revisions.mjs --lane test --json --out docs/evidence/2026-10-07/p0-6-test-runtime-revisions.json
 */
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const freezePath = join(root, "docs/evidence/2026-10-02/P0-6-PREFLIGHT-FREEZE.yaml");
const jsonOut = process.argv.includes("--json");
const apply = process.argv.includes("--apply");
const verify = process.argv.includes("--verify");
const fromJsonIdx = process.argv.indexOf("--from-json");
const fromJsonPath =
  fromJsonIdx >= 0 ? process.argv[fromJsonIdx + 1] : null;
const fromEvidence = process.argv.includes("--from-evidence");
const laneIdx = process.argv.indexOf("--lane");
const lane = laneIdx >= 0 ? process.argv[laneIdx + 1] : "prod";
const outIdx = process.argv.indexOf("--out");
const outPath = outIdx >= 0 ? process.argv[outIdx + 1] : null;
const evidencePath = join(
  root,
  "docs/evidence/2026-10-02/p0-6-cloudflare-account-audit.json"
);

const PROD_SERVICE_MAP = [
  { freezeField: "runtime.gateway_revision", worker: "spineworkspace-gateway" },
  { freezeField: "runtime.pipeline_revision", worker: "spineworkspace-pipeline" },
  { freezeField: "runtime.hermes_revision", worker: "spineworkspace-hermes" },
  { freezeField: "runtime.context_fetch_revision", worker: "spineworkspace-context-fetch" },
  { freezeField: "runtime.mcp_revision", worker: "mcp-connector-prod" },
  { freezeField: "runtime.continuity_revision", worker: "spineworkspace-continuity" },
  { freezeField: "runtime.intelligence_revision", worker: "spineworkspace-intelligence" },
];

/** TEST lane workers — evidence JSON only; do not --apply into Customer Zero freeze yaml. */
const TEST_SERVICE_MAP = [
  { freezeField: null, worker: "gateway-test" },
  { freezeField: null, worker: "pipeline-test" },
  { freezeField: null, worker: "spineworkspace-spine-test" },
  { freezeField: null, worker: "spineworkspace-workbench-test" },
  { freezeField: null, worker: "context-fetch-test" },
  { freezeField: null, worker: "continuity-test" },
  { freezeField: null, worker: "integratewise-hermes-test" },
  { freezeField: null, worker: "govern-test" },
  { freezeField: null, worker: "mcp-connector-test" },
];

const SERVICE_MAP = lane === "test" ? TEST_SERVICE_MAP : PROD_SERVICE_MAP;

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

function parseSimpleYamlRuntime(content) {
  const values = {};
  let inRuntime = false;
  for (const line of content.split("\n")) {
    if (/^runtime:\s*$/.test(line)) {
      inRuntime = true;
      continue;
    }
    if (inRuntime && /^\S/.test(line) && !line.startsWith("runtime:")) {
      break;
    }
    if (!inRuntime) continue;
    const match = line.match(/^\s{2}([a-z0-9_]+):\s*([^\s#]+)/i);
    if (match) {
      const [, key, raw] = match;
      values[`runtime.${key}`] = raw === "null" ? null : raw;
    }
  }
  return values;
}

function capturesFromJson(path) {
  const abs = path.startsWith("/") ? path : join(root, path);
  const data = JSON.parse(readFileSync(abs, "utf8"));
  const workers = data.workers ?? data;
  return SERVICE_MAP.map((svc) => {
    const row = workers[svc.worker];
    const versionId = row?.version_id ?? row?.versionId ?? null;
    return {
      freeze_field: svc.freezeField,
      worker: svc.worker,
      ok: Boolean(versionId),
      version_id: versionId ? String(versionId) : null,
      error: versionId ? null : `missing in JSON (${svc.worker})`,
      source: data.source ?? "evidence_json",
    };
  });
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

if (fromJsonPath) {
  captures.push(...capturesFromJson(fromJsonPath));
} else if (fromEvidence) {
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
  if (lane === "test") {
    console.error("Refusing --apply for --lane test (use --out to archive TEST revisions only).");
    process.exit(2);
  }
  let freeze = readFileSync(freezePath, "utf8");
  for (const row of captured) {
    if (!row.freeze_field) continue;
    freeze = patchYamlField(freeze, row.freeze_field, row.version_id);
    applied.push(row.freeze_field);
  }
  writeFileSync(freezePath, freeze, "utf8");
}

if (outPath && captured.length > 0) {
  const absOut = outPath.startsWith("/") ? outPath : join(root, outPath);
  const workers = {};
  for (const row of captured) {
    workers[row.worker] = {
      version_id: row.version_id,
      created_on: row.created_on ?? null,
      source: row.source ?? null,
    };
  }
  const artifact = {
    lane,
    captured_at: new Date().toISOString(),
    account_id: accountId,
    source: "p0-6-capture-revisions",
    workers,
    captures,
  };
  writeFileSync(absOut, `${JSON.stringify(artifact, null, 2)}\n`, "utf8");
}

let verifyReport = null;
if (verify) {
  const freezeValues = parseSimpleYamlRuntime(readFileSync(freezePath, "utf8"));
  const mismatches = captures
    .filter((c) => c.ok)
    .filter((c) => freezeValues[c.freeze_field] !== c.version_id)
    .map((c) => ({
      field: c.freeze_field,
      freeze: freezeValues[c.freeze_field] ?? null,
      live: c.version_id,
    }));
  verifyReport = {
    verified: mismatches.length === 0 && captured.length === SERVICE_MAP.length,
    mismatches,
    source: fromJsonPath ?? (fromEvidence ? "evidence_audit" : "live_api"),
  };
}

const report = {
  program: "P0.6-capture-revisions",
  lane,
  captured: captured.length,
  required: SERVICE_MAP.length,
  out_path: outPath,
  auth_blocked: authBlocked,
  captures,
  applied_fields: applied,
  verify: verifyReport,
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
    const label = row.freeze_field ?? row.worker;
    const status = row.ok ? row.version_id : `FAIL (${row.error})`;
    console.log(`${label}: ${status}`);
  }
  console.log("");
  console.log(`captured: ${report.captured}/${report.required}`);
  if (apply) {
    console.log(`applied to freeze: ${applied.length} field(s)`);
  } else if (captured.length > 0) {
    console.log("Run with --apply to write runtime.* into P0-6-PREFLIGHT-FREEZE.yaml");
  }
  if (verifyReport) {
    console.log("");
    console.log(`verify: ${verifyReport.verified ? "PASS" : "FAIL"}`);
    for (const row of verifyReport.mismatches) {
      console.log(`  mismatch ${row.field}: freeze=${row.freeze} live=${row.live}`);
    }
  }
  if (authBlocked) {
    console.log("");
    console.log("Auth required: unset CLOUDFLARE_API_TOKEN is OK for local-only work;");
    console.log("operators must authenticate wrangler before live revision capture.");
    console.log("Or verify against MCP evidence: --from-json docs/evidence/2026-10-03/p0-6-runtime-revisions-live.json --verify");
  }
}

if (verify && verifyReport && !verifyReport.verified) {
  process.exit(1);
}

process.exit(authBlocked && captured.length === 0 && !fromJsonPath ? 2 : failed.length > 0 ? 1 : 0);
