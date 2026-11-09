import assert from "node:assert/strict";
import { existsSync, readFileSync, statSync } from "node:fs";
import test from "node:test";
import { bootstrapPlatform } from "./bootstrap-platform-production.mjs";
import { CloudflareHttpError } from "./frontend-routes.mjs";
const sha = "a".repeat(40), versionId = "12345678-1234-1234-1234-123456789012";
const env = { CI: "true", GITHUB_ACTIONS: "true", GITHUB_EVENT_NAME: "workflow_dispatch", GITHUB_REPOSITORY: "SpineInnovTech/spineworkspace-live",
  GITHUB_REF: "refs/heads/main", GITHUB_SHA: sha, RELEASE_EXPECTED_SHA: sha, CONFIRM_PRODUCTION: "true", RELEASE_CANDIDATE_EVIDENCE: "fixture evidence",
  GITHUB_RUN_ID: "123", GITHUB_RUN_ATTEMPT: "1", CLOUDFLARE_ACCOUNT_ID: "3b815e3cd31a7ce892c2c65ea8873387",
  GITHUB_WORKFLOW_REF: "SpineInnovTech/spineworkspace-live/.github/workflows/bootstrap-platform-production.yml@refs/heads/main",
  IW_ONBOARDING_SECRET: "synthetic-shared-signing-secret-for-fixture-only" };
function fixture({ status = 404, exposed = false, drift = false } = {}) {
  let calls = 0, file, deployed = false;
  const host = { hostname: "platform.spineworkspace.com", service: "spineworkspace-web", environment: "production", enabled: true, previews_enabled: false };
  return { get file() { return file; }, get calls() { return calls; },
    request: async (method, path) => {
      assert.equal(method, "GET");
      if (path.endsWith("/domains")) return [{ ...host, ...(deployed && drift ? { service: "foreign" } : {}) }];
      if (path.endsWith("/settings")) { if (status !== 200) throw new CloudflareHttpError(status); return {}; }
      if (path.includes("/deployments")) return { deployments: [{ created_on: "2026-11-09T00:00:00Z", versions: [{ version_id: versionId, percentage: 100 }] }] };
      if (path.includes("/versions/")) return { annotations: { "workers/tag": `bootstrap-${sha.slice(0, 12)}-123` }, resources: { bindings: [{ name: "IW_ONBOARDING_SECRET", type: "secret_text" }] } };
      if (path.endsWith("/subdomain")) return { enabled: exposed, previews_enabled: false };
      throw new Error("unexpected request");
    },
    deploy: async args => {
      calls++;
      assert.deepEqual(args.slice(0, 5), ["exec", "wrangler", "deploy", "-c", "scripts/release/platform-bootstrap.wrangler.jsonc"]);
      file = args[args.indexOf("--secrets-file") + 1];
      assert.equal(statSync(file).mode & 0o777, 0o600);
      assert.deepEqual(Object.keys(JSON.parse(readFileSync(file, "utf8"))), ["IW_ONBOARDING_SECRET"]);
      assert.equal(args.includes(env.IW_ONBOARDING_SECRET), false);
      deployed = true;
    },
  };
}
test("protected bootstrap records a real inert version without changing the Web host", async () => {
  const f = fixture();
  const receipt = await bootstrapPlatform({ env, sha, request: f.request, deploy: f.deploy });
  assert.equal(receipt.bootstrapVersionId, versionId);
  assert.equal(receipt.previousVersionId, null);
  assert.equal(receipt.applicationPublished, false);
  assert.deepEqual(receipt.customDomains, []);
  assert.equal(f.calls, 1);
  assert.equal(existsSync(f.file), false);
  assert.equal(JSON.stringify(receipt).includes(env.IW_ONBOARDING_SECRET), false);
});
for (const status of [200, 403, 500]) test(`bootstrap refuses overwrite or non404 failure ${status} before mutation`, async () => {
  const f = fixture({ status });
  await assert.rejects(bootstrapPlatform({ env, sha, request: f.request, deploy: f.deploy }));
  assert.equal(f.calls, 0);
});
test("bootstrap refuses network ambiguity, wrong source, and unprotected workflow", async () => {
  for (const override of [{ CI: "false" }, { GITHUB_REF: "refs/heads/dev" }, { GITHUB_SHA: "b".repeat(40) }, { CONFIRM_PRODUCTION: "false" }, { GITHUB_WORKFLOW_REF: "other" }])
    await assert.rejects(bootstrapPlatform({ env: { ...env, ...override }, sha, request: () => assert.fail("network reached"), deploy: () => assert.fail("deployment reached") }));
  const f = fixture();
  await assert.rejects(bootstrapPlatform({ env, sha, request: async (method, path) => {
    if (path.endsWith("/settings")) throw new Error("network failure");
    return f.request(method, path);
  }, deploy: f.deploy }), /network failure/);
  assert.equal(f.calls, 0);
});
for (const options of [{ exposed: true }, { drift: true }]) test(`bootstrap does not claim readiness when exposure drifts ${JSON.stringify(options)}`, async () => {
  const f = fixture(options);
  await assert.rejects(bootstrapPlatform({ env, sha, request: f.request, deploy: f.deploy }), /exposure changed/);
  assert.equal(existsSync(f.file), false);
});
