import assert from "node:assert/strict";
import { existsSync, mkdtempSync, readFileSync, rmSync, statSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import test from "node:test";
import { uploadConnectorCandidate, preflightConnectorCandidate, connectorUploadFailure, assertConnectorPublicationAuthority, connectorCandidateSecrets, assertConnectorRollbackSecrets } from "./connector-candidate.mjs";
import { frontendReleaseMessage } from "./frontend-version.mjs";
import { readReleaseTargetConfigs } from "./circleci-release-plan.mjs";
const env = {
  CI: "true", CIRCLE_BRANCH: "main", CIRCLE_WORKFLOW_ID: "fixture", RELEASE_MODE: "release",
  CLOUDFLARE_ACCOUNT_ID: "3b815e3cd31a7ce892c2c65ea8873387",
  NANGO_PROD_API_KEY: "synthetic-broker-candidate-secret", GATEWAY_CONNECTOR_AUTH_SECRET: "synthetic-assertion-candidate-secret",
};
const sha = "a".repeat(40), tag = "fixture-candidate", versionId = "12345678-1234-1234-1234-123456789012";
const bindings = [
  { name: "MANAGED_CONNECTION_ENVIRONMENT", type: "plain_text", text: "production" },
  { name: "EDGE_DB", type: "d1", id: "782ba037-7c68-4ac8-ad0a-9e7f2ceab63a" },
  { name: "LOADER", type: "service", service: "spineworkspace-loader" },
  { name: "GATEWAY_CONNECTOR_AUTH_SECRET", type: "secret_text" }, { name: "NANGO_SECRET_KEY", type: "secret_text" },
];
for (const scenario of ["success", "upload-fails", "binding-fails"]) {
  test(`Connector stages credentials only with candidate code and removes its temporary file: ${scenario}`, async () => {
    const temporaryRoot = mkdtempSync(join(tmpdir(), "candidate-test-"));
    let secretFile, uploaded = false;
    try {
      const operation = uploadConnectorCandidate({ tag, sha, env, temporaryRoot,
        runUpload: async args => {
          assert.deepEqual(args.slice(0, 4), ["exec", "wrangler", "versions", "upload"]);
          assert.equal(args.includes("deploy"), false);
          assert.equal(args.includes("--keep-vars"), false);
          secretFile = args[args.indexOf("--secrets-file") + 1];
          assert.equal(statSync(secretFile).mode & 0o777, 0o600);
          assert.deepEqual(Object.keys(JSON.parse(readFileSync(secretFile, "utf8"))).sort(), ["GATEWAY_CONNECTOR_AUTH_SECRET", "NANGO_SECRET_KEY"]);
          assert.equal(args.includes(env.NANGO_PROD_API_KEY), false);
          uploaded = true;
          if (scenario === "upload-fails") throw new Error("fixture upload failure");
        },
        request: async (method, path) => {
          assert.equal(uploaded, true);
          assert.equal(method, "GET");
          if (path.endsWith("/versions")) return { items: [{ id: versionId, annotations: { "workers/tag": tag, "workers/message": frontendReleaseMessage(sha) } }] };
          assert.ok(path.endsWith(`/versions/${versionId}`));
          return { resources: { bindings: scenario === "binding-fails" ? [] : bindings } };
        },
      });
      if (scenario === "success") assert.equal(await operation, versionId);
      else await assert.rejects(operation);
      assert.equal(existsSync(secretFile), false);
    } finally { rmSync(temporaryRoot, { recursive: true, force: true }); }
  });
}
test("candidate upload refuses unprotected publication or missing secret input", async () => {
  for (const override of [{ CI: "false" }, { CIRCLE_BRANCH: "dev" }, { RELEASE_VALIDATE_ONLY: "true" }, { RELEASE_MODE: "ci" }, { CLOUDFLARE_ACCOUNT_ID: "other" }, { CIRCLE_WORKFLOW_ID: "" }])
    assert.throws(() => assertConnectorPublicationAuthority({ ...env, ...override }), /protected production/);
  for (const name of ["NANGO_PROD_API_KEY", "GATEWAY_CONNECTOR_AUTH_SECRET"])
    assert.throws(() => connectorCandidateSecrets({ ...env, [name]: "" }), new RegExp(name));
  await assert.rejects(uploadConnectorCandidate({ tag, sha, env: { ...env, CI: "false" }, request: () => assert.fail("network reached"), runUpload: () => assert.fail("upload reached") }));
});
test("the pinned Wrangler accepts the actual candidate upload command without credentials or publication", async () => {
  assert.equal(readReleaseTargetConfigs(["connector"]).connector.keep_vars, true);
  await preflightConnectorCandidate({ sha });
  const executor = readFileSync(new URL("./circleci-production.sh", import.meta.url), "utf8");
  const preflight = executor.indexOf('node scripts/release/connector-candidate.mjs preflight "$SHA"');
  assert.ok(preflight > 0 && preflight < executor.indexOf('declare -a PUBLISHED=()'));
});
test("preflight strips live authorization and removes synthetic credentials after failure", async () => {
  let secretFile;
  await assert.rejects(preflightConnectorCandidate({ sha, env: { ...env, CLOUDFLARE_API_TOKEN: "private-cloud-token" },
    runUpload: async (args, childEnv) => {
      assert.equal(args.includes("--dry-run"), true);
      assert.equal(childEnv.CLOUDFLARE_API_TOKEN, "");
      assert.equal(childEnv.NANGO_PROD_API_KEY, undefined);
      assert.equal(childEnv.GATEWAY_CONNECTOR_AUTH_SECRET, undefined);
      secretFile = args[args.indexOf("--secrets-file") + 1];
      assert.equal(statSync(secretFile).mode & 0o777, 0o600);
      assert.equal(readFileSync(secretFile, "utf8").includes(env.NANGO_PROD_API_KEY), false);
      throw new Error("fixture rejection");
    },
  }), /fixture rejection/);
  assert.equal(existsSync(secretFile), false);
});
test("upload diagnostics identify argument and API failures without returning secret-bearing output", () => {
  const secret = "private-value-must-never-escape";
  const invalid = connectorUploadFailure({ stdout: secret, stderr: `Unknown arguments: keep-vars, ${secret}` });
  assert.match(invalid.message, /unsupported Wrangler argument/);
  assert.equal(invalid.message.includes(secret), false);
  const denied = connectorUploadFailure({ stderr: `Authentication error ${secret} [code: 10000]` });
  assert.match(denied.message, /authentication rejected \(Cloudflare code 10000\)/);
  assert.equal(denied.message.includes(secret), false);
});
test("rollback cannot silently retain the newly introduced Nango binding on old Connector code", () => {
  const receipt = { schema: "spineworkspace/connector-secret-predecessor/v1", versionId, bindings: [] };
  assert.doesNotThrow(() => assertConnectorRollbackSecrets(receipt, versionId, []));
  assert.throws(() => assertConnectorRollbackSecrets(receipt, versionId, [{ name: "NANGO_SECRET_KEY", type: "secret_text" }]), /do not force/);
  assert.throws(() => assertConnectorRollbackSecrets(receipt, "another-version", []));
});
