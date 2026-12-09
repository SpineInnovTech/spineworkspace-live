import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runReleaseTargetAccess, targetsFromConfigs, ASSERTION_KEYS } from "./check-release-target-access.mjs";

const account = "0123456789abcdef0123456789abcdef";
const config = {
  accountId: account, targets: { workers: ["gateway-test"], d1: ["database-test"], kv: ["namespace-test"], queues: ["signals-test"] },
  vault: { projectId: "test-project", environment: "configured-vault-folder", path: "/test-metadata", slug: "test-vault" },
};
const env = { CLOUDFLARE_API_TOKEN: "sensitive-cloudflare-placeholder", CLOUDFLARE_ACCOUNT_ID: account, INFISICAL_TOKEN: "sensitive-vault-placeholder" };
function fixture(overrides = {}) {
  const calls = [];
  const fetchImpl = async (url, options) => {
    calls.push({ url, options });
    const path = new URL(url).pathname;
    const result = path.endsWith("/verify") ? { status: "active" }
      : path.endsWith("workers/scripts") ? [{ id: "gateway-test" }]
      : path.endsWith("d1/database") ? [{ uuid: "database-test" }]
      : path.endsWith("storage/kv/namespaces") ? [{ id: "namespace-test" }]
      : [{ queue_name: "signals-test" }];
    return Response.json({ success: true, result });
  };
  const probes = [];
  const probe = async (key, vault) => { probes.push({ key, vault }); return "vault_access_verified"; };
  return { calls, probes, args: { config, env, fetchImpl, probe, ...overrides } };
}

test("uses only GET metadata endpoints and configured vault targets", async () => {
  const f = fixture();
  const report = await runReleaseTargetAccess(f.args);
  assert.equal(report.status, "preflight_passed");
  assert.equal(report.environment, "prod");
  assert.equal(report.credential_context, "process_environment");
  assert.equal(report.read_only, true);
  assert.match(report.boundary, /secret equality/);
  assert.match(report.boundary, /Hyperdrive, R2, Vectorize/);
  assert.deepEqual(f.probes.map(item => item.key), ASSERTION_KEYS);
  assert.ok(f.probes.every(item => item.vault === config.vault));
  assert.ok(f.calls.every(({ url, options }) => url.startsWith(`https://api.cloudflare.com/client/v4/accounts/${account}/`) && options.method === "GET" && options.redirect === "error"));
  assert.ok(!JSON.stringify(report).includes("sensitive-"));
});

test("missing bootstrap credentials fail rather than silently passing", async () => {
  const f = fixture({ env: {} });
  const report = await runReleaseTargetAccess(f.args);
  assert.equal(report.status, "preflight_blocked");
  assert.equal(report.cloudflare.status, "missing_authentication");
  assert.ok(Object.values(report.vault.keys).every(value => value === "missing_authentication"));
  assert.equal(f.calls.length, 0); assert.equal(f.probes.length, 0);
});

test("account mismatch makes no Cloudflare request", async () => {
  const f = fixture({ env: { ...env, CLOUDFLARE_ACCOUNT_ID: "different-account" } });
  const report = await runReleaseTargetAccess(f.args);
  assert.equal(report.cloudflare.status, "account_mismatch");
  assert.equal(f.calls.length, 0);
});

test("supports user-scoped tokens after account verification rejects", async () => {
  const f = fixture(); const original = f.args.fetchImpl;
  f.args.fetchImpl = (url, options) => url.includes(`/accounts/${account}/tokens/verify`)
    ? new Response(null, { status: 403 }) : original(url, options);
  assert.equal((await runReleaseTargetAccess(f.args)).status, "preflight_passed");
  assert.ok(f.calls.some(item => item.url.endsWith("/user/tokens/verify")));
});

test("inactive token and provider errors remain bounded and never expose response text", async () => {
  const f = fixture({ fetchImpl: async () => new Response("sensitive-api-error-token", { status: 401 }),
    probe: async () => "sensitive-server-error-token" });
  const report = await runReleaseTargetAccess(f.args);
  assert.equal(report.status, "preflight_blocked");
  assert.equal(report.cloudflare.status, "http_401");
  assert.ok(Object.values(report.vault.keys).every(value => value === "vault_access_failed"));
  assert.ok(!JSON.stringify(report).includes("sensitive-"));
  const expired = await runReleaseTargetAccess(fixture({ fetchImpl: async () => Response.json({ success: true, result: { status: "active", expires_on: "2000-01-01T00:00:00Z" } }) }).args);
  assert.equal(expired.cloudflare.status, "credential_not_active");
});

test("an absent resource or assertion key keeps the result blocked", async () => {
  const f = fixture({ config: { ...config, targets: { ...config.targets, workers: ["missing-test"] } },
    probe: async key => key === "SERVICE_SECRET" ? "resource_not_found" : "vault_access_verified" });
  const report = await runReleaseTargetAccess(f.args);
  assert.equal(report.status, "preflight_blocked");
  assert.deepEqual(report.cloudflare.resources.workers.missing, ["missing-test"]);
  assert.equal(report.vault.keys.SERVICE_SECRET, "resource_not_found");
});

test("follows resource pagination before reporting a missing resource", async () => {
  const f = fixture(); const original = f.args.fetchImpl; const pages = [];
  f.args.fetchImpl = (url, options) => {
    const parsed = new URL(url);
    if (!parsed.pathname.endsWith("d1/database")) return original(url, options);
    const page = Number(parsed.searchParams.get("page")); pages.push(page);
    return Response.json({ success: true, result: page === 1 ? [{ uuid: "other" }] : [{ uuid: "database-test" }], result_info: { total_pages: 2 } });
  };
  assert.equal((await runReleaseTargetAccess(f.args)).status, "preflight_passed");
  assert.deepEqual(pages, [1, 2]);
});

test("malformed or incomplete inventories cannot establish presence or absence", async () => {
  const f = fixture(); const original = f.args.fetchImpl;
  f.args.fetchImpl = (url, options) => url.endsWith("workers/scripts")
    ? Response.json({ success: true, result: [{ id: "gateway-test" }], result_info: { total_pages: 2 } })
    : original(url, options);
  const report = await runReleaseTargetAccess(f.args);
  assert.equal(report.status, "preflight_blocked");
  assert.equal(report.cloudflare.resources.workers.status, "incomplete_inventory");
  assert.equal(report.cloudflare.resources.workers.missing, undefined);
});

test("derives production bindings from the release lane without inheriting root resources", () => {
  const derived = targetsFromConfigs({ gateway: { account_id: account, d1_databases: [{ database_id: "root-only-id" }], env: { prod: {
    name: "spineworkspace-gateway", services: [{ service: "spineworkspace-spine" }], d1_databases: [{ database_id: "database-prod" }],
    queues: { consumers: [{ queue: "signals", dead_letter_queue: "signals-dlq" }] },
  } } } });
  assert.deepEqual(derived.targets.workers, ["spineworkspace-gateway", "spineworkspace-spine"]);
  assert.deepEqual(derived.targets.d1, ["database-prod"]);
  assert.deepEqual(derived.targets.queues, ["signals", "signals-dlq"]);
  assert.deepEqual(derived.configurationIssues, []);
  for (const name of ["gateway-test", "gateway-dev", "gateway-staging"]) {
    assert.throws(() => targetsFromConfigs({ gateway: { account_id: account, env: { prod: { name } } } }), /invalid_release_target/);
  }
  assert.throws(() => targetsFromConfigs({ gateway: { account_id: account, env: { test: { name: "gateway-test" } } } }), /invalid_release_target/);
});

test("resolves mcp-gateway production lane as env.production, matching the release planner", () => {
  const derived = targetsFromConfigs({ "mcp-gateway": { account_id: account, env: {
    staging: { name: "spine-mcp-gateway-staging", kv_namespaces: [{ id: "kv-staging" }] },
    production: { name: "spineworkspace-mcp-gateway", services: [{ binding: "SPINE", service: "spineworkspace-spine" }], kv_namespaces: [{ id: "kv-production" }] },
  } } });
  assert.deepEqual(derived.targets.workers, ["spineworkspace-mcp-gateway", "spineworkspace-spine"]);
  assert.deepEqual(derived.targets.kv, ["kv-production"]);
  assert.deepEqual(derived.configurationIssues, []);
});

test("existing dispatch keeps the release preflight read-only without deployment environment overrides", () => {
  const workflow = readFileSync(new URL("../../.github/workflows/secrets-vault.yml", import.meta.url), "utf8");
  const job = workflow.slice(workflow.indexOf("  release-preflight:"));
  assert.match(job, /inputs.operation == 'release-preflight'/);
  assert.match(job, /github.ref == 'refs\/heads\/dev'/);
  assert.match(job, /permissions:\n      contents: read/);
  assert.doesNotMatch(job, /^    environment:/m);
  assert.match(job, /INFISICAL_TOKEN: \$\{\{ secrets.INFISICAL_TOKEN \}\}/);
  assert.doesNotMatch(job, /secret_value|INFISICAL_API_TOEKN|wrangler deploy|vault-set/);
  assert.match(job, /node --test scripts\/validate\/check-release-target-access.test.mjs/);
  assert.ok(job.indexOf("Install the existing masked") < job.indexOf("CLOUDFLARE_API_TOKEN:"));
});


test("reuses the managed bootstrap alias without looking it up inside the vault", async () => {
  const f = fixture({ env: { ...env, INFISICAL_TOKEN: "", INFISICAL_API_TOEKN: "sensitive-managed-placeholder" } });
  const report = await runReleaseTargetAccess(f.args);
  assert.equal(report.status, "preflight_passed");
  assert.equal(report.vault.credential_source, "INFISICAL_API_TOEKN");
  assert.ok(!f.probes.some(item => item.key.includes("INFISICAL")));
  assert.ok(!JSON.stringify(report).includes("sensitive-"));
});


test("reports production bindings to retired non-production Workers instead of certifying them", async () => {
  const derived = targetsFromConfigs({ gateway: { account_id: account, env: { prod: { name: "spineworkspace-gateway", services: [{ binding: "STORE", service: "obsolete-store-staging" }] } } } });
  assert.deepEqual(derived.configurationIssues, [{ worker: "spineworkspace-gateway", binding: "STORE", service: "obsolete-store-staging", issue: "production_binding_targets_non_production_worker" }]);
  const report = await runReleaseTargetAccess(fixture({ config: { ...config, configurationIssues: derived.configurationIssues } }).args);
  assert.equal(report.status, "preflight_blocked");
  assert.equal(report.configuration_issues[0].service, "obsolete-store-staging");
});
