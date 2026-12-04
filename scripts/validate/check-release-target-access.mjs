#!/usr/bin/env node
// GET-only production release-target access diagnostics. Output is an allowlist;
// never print API bodies. The TEST Worker fleet was retired on 2026-11-03
// (docs/operations/circleci-daily-release-policy.md): the release lane is
// production, so this preflight reads the production targets the planner releases.
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { buildInfisicalEnvironment, resolveInfisicalToken, resolveInfisicalTokenSource } from "../lib/infisical-access.mjs";
import { releaseEnvironment, validateReleaseTargetConfigs } from "../release/circleci-release-plan.mjs";

const execute = promisify(execFile);
const root = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
export const ASSERTION_KEYS = Object.freeze([
  "GATEWAY_CONNECTOR_AUTH_SECRET", "CONTEXT_FETCH_ASSERTION_SECRET",
  "SERVICE_SECRET", "APPROVAL_SIGNING_SECRET", "OAUTH_HS256_SECRET",
]);
const VAULT_STATUSES = new Set([
  "vault_access_verified", "credential_expired", "authentication_rejected", "access_denied",
  "resource_not_found", "transport_failed", "vault_access_failed", "mcp_connection_failed",
  "unexpected_tool_permissions", "missing_authentication",
]);
const INVENTORIES = {
  workers: { path: "workers/scripts", key: "id", paginated: false },
  d1: { path: "d1/database", key: "uuid", paginated: true },
  kv: { path: "storage/kv/namespaces", key: "id", paginated: true },
  queues: { path: "queues", key: "queue_name", paginated: true },
};

export function targetsFromConfigs(configs) {
  const accounts = new Set();
  const configurationIssues = [];
  const targets = { workers: new Set(), d1: new Set(), kv: new Set(), queues: new Set() };
  const nonProduction = /-(test|dev|staging)$/;
  for (const [target, config] of Object.entries(configs)) {
    // Resolve lanes exactly as the release planner does (mcp-gateway uses
    // env.production; services/* use env.prod; tenants uses env.production).
    const laneKey = releaseEnvironment(target, "prod");
    const lane = config.env?.[laneKey];
    if (typeof lane?.name !== "string" || !lane.name || nonProduction.test(lane.name)) throw new Error("invalid_release_target");
    const account = lane.account_id ?? config.account_id;
    if (account) accounts.add(account);
    targets.workers.add(lane.name);
    // Service bindings are non-inheritable; include external dependencies too.
    for (const item of lane.services ?? []) {
      targets.workers.add(item.service);
      if (typeof item.service === "string" && nonProduction.test(item.service)) {
        configurationIssues.push({ worker: lane.name, binding: item.binding, service: item.service, issue: "production_binding_targets_non_production_worker" });
      }
    }
    for (const item of lane.d1_databases ?? []) targets.d1.add(item.database_id);
    for (const item of lane.kv_namespaces ?? []) targets.kv.add(item.id);
    for (const item of lane.queues?.producers ?? []) targets.queues.add(item.queue);
    for (const item of lane.queues?.consumers ?? []) {
      targets.queues.add(item.queue);
      if (item.dead_letter_queue) targets.queues.add(item.dead_letter_queue);
    }
  }
  if (accounts.size !== 1) throw new Error("ambiguous_cloudflare_account");
  const accountId = [...accounts][0];
  if (!/^[a-f0-9]{32}$/.test(accountId)) throw new Error("invalid_cloudflare_account");
  for (const values of Object.values(targets)) {
    if ([...values].some(value => typeof value !== "string" || !value)) throw new Error("invalid_release_binding");
  }
  return { accountId, configurationIssues, releaseTargetCount: Object.keys(configs).length, targets: Object.fromEntries(Object.entries(targets).map(([key, value]) => [key, [...value].sort()])) };
}

async function cloudflareRead(fetchImpl, token, path) {
  try {
    const response = await fetchImpl(`https://api.cloudflare.com/client/v4${path}`, {
      method: "GET", headers: { Authorization: `Bearer ${token}` }, redirect: "error",
      signal: AbortSignal.timeout(20_000),
    });
    if (!response.ok) return { ok: false, status: `http_${response.status}` };
    const body = await response.json();
    if (body.success !== true) return { ok: false, status: "api_rejected" };
    return { ok: true, result: body.result, info: body.result_info };
  } catch { return { ok: false, status: "transport_or_payload_failed" }; }
}

async function cloudflarePreflight(config, env, fetchImpl) {
  if (!env.CLOUDFLARE_API_TOKEN) return { status: "missing_authentication" };
  if (env.CLOUDFLARE_ACCOUNT_ID !== config.accountId) return { status: "account_mismatch" };
  const accountPath = `/accounts/${config.accountId}`;
  let verified = await cloudflareRead(fetchImpl, env.CLOUDFLARE_API_TOKEN, `${accountPath}/tokens/verify`);
  // Cloudflare has distinct verification endpoints for account and user tokens.
  if (!verified.ok) verified = await cloudflareRead(fetchImpl, env.CLOUDFLARE_API_TOKEN, "/user/tokens/verify");
  if (!verified.ok) return { status: verified.status };
  const metadata = verified.result;
  if (metadata?.status !== "active" ||
      (metadata.expires_on && !(Date.parse(metadata.expires_on) > Date.now())) ||
      (metadata.not_before && !(Date.parse(metadata.not_before) <= Date.now()))) return { status: "credential_not_active" };
  const resources = {};
  for (const [kind, inventory] of Object.entries(INVENTORIES)) {
    const found = new Set();
    let failure;
    for (let page = 1; page <= 100; page++) {
      const suffix = inventory.paginated ? `?page=${page}&per_page=100` : "";
      const response = await cloudflareRead(fetchImpl, env.CLOUDFLARE_API_TOKEN, `${accountPath}/${inventory.path}${suffix}`);
      if (!response.ok) { failure = response.status; break; }
      if (!Array.isArray(response.result) || response.result.some(item => typeof item?.[inventory.key] !== "string")) {
        failure = "invalid_inventory"; break;
      }
      for (const item of response.result) found.add(item[inventory.key]);
      const totalPages = response.info?.total_pages;
      if (totalPages != null && (!Number.isInteger(totalPages) || totalPages < 0)) { failure = "invalid_pagination"; break; }
      if (!inventory.paginated && totalPages > 1) { failure = "incomplete_inventory"; break; }
      if (totalPages != null ? page >= totalPages : (!inventory.paginated || response.result.length < 100)) break;
      if (page === 100) failure = "inventory_page_limit";
    }
    resources[kind] = failure ? { status: failure } : {
      status: "read_verified", expected: config.targets[kind].length,
      missing: config.targets[kind].filter(id => !found.has(id)),
    };
  }
  const ready = Object.values(resources).every(item => item.status === "read_verified" && item.missing.length === 0);
  return { status: ready ? "read_verified" : "resources_blocked", resources };
}

export async function probeVaultKey(key, vault, env) {
  const childEnv = {
    ...buildInfisicalEnvironment(env, "access-token", ["get-secret"]),
    INFISICAL_PROJECT_ID: vault.projectId, INFISICAL_ENV: vault.environment, INFISICAL_PATH: vault.path,
    INFISICAL_HOST_URL: "https://app.infisical.com",
    INFISICAL_MCP_ROOT: env.INFISICAL_MCP_ROOT || "/workspace/.tools/infisical-mcp",
  };
  try {
    let stdout;
    try {
      ({ stdout } = await execute(process.execPath, [resolve(root, "scripts/validate/check-infisical-access.mjs"), "--secret", key], {
        env: childEnv, timeout: 30_000, maxBuffer: 4096,
      }));
    } catch (error) { stdout = error.stdout; }
    const result = JSON.parse(stdout || "{}");
    return VAULT_STATUSES.has(result.status) ? result.status : "vault_access_failed";
  } catch { return "vault_access_failed"; }
}

export async function runReleaseTargetAccess({ config, env, fetchImpl = fetch, probe = probeVaultKey }) {
  const cloudflare = await cloudflarePreflight(config, env, fetchImpl);
  const keys = {};
  // Reuse the existing bootstrap aliases locally; GitHub supplies INFISICAL_TOKEN.
  for (const key of ASSERTION_KEYS) {
    const status = resolveInfisicalToken(env) ? await probe(key, config.vault, env) : "missing_authentication";
    keys[key] = VAULT_STATUSES.has(status) ? status : "vault_access_failed";
  }
  const vaultReady = Object.values(keys).every(status => status === "vault_access_verified");
  return {
    status: cloudflare.status === "read_verified" && vaultReady && !config.configurationIssues?.length ? "preflight_passed" : "preflight_blocked",
    captured_at: new Date().toISOString(), environment: "prod", release_target_count: config.releaseTargetCount ?? null, coverage: ["workers", "d1", "kv", "queues", "named_vault_keys"], credential_context: env.GITHUB_ACTIONS === "true" ? "github_repository" : "process_environment", read_only: true,
    configuration_issues: config.configurationIssues ?? [], cloudflare, vault: { target: config.vault, credential_source: resolveInfisicalTokenSource(env) ?? null, keys },
    boundary: "Key presence and named metadata reads only; Hyperdrive, R2, Vectorize, secret equality, deployed bindings, schema, write permission, CircleCI credential propagation and customer acceptance remain unverified. Presence of a production target does not show it serves the candidate.",
  };
}

async function main() {
  try {
    const { readReleaseTargetConfigs, SERVICES } = await import("../release/circleci-release-plan.mjs");
    const { resolveSpineVaultContext } = await import("../../packages/config/src/vault-context.ts");
    // Explicit YAML target, independent of ambient SPINE_ENV/INFISICAL_ENV.
    const context = resolveSpineVaultContext({ spineEnv: "prod", configRoot: root, deployment: "" });
    const configs = readReleaseTargetConfigs(SERVICES, root);
    // Refuse to inventory a release set the planner itself would reject.
    if (validateReleaseTargetConfigs(configs, "prod").length) throw new Error("invalid_release_target");
    const config = { ...targetsFromConfigs(configs), vault: context.infisical };
    const report = await runReleaseTargetAccess({ config, env: process.env });
    console.log(JSON.stringify(report, null, 2));
    process.exitCode = report.status === "preflight_passed" ? 0 : 1;
  } catch {
    console.log(JSON.stringify({ status: "preflight_configuration_failed", read_only: true }));
    process.exitCode = 1;
  }
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) await main();
