import assert from "node:assert/strict";
import test from "node:test";
import { readReleaseTargetConfigs } from "./circleci-release-plan.mjs";
import { assertTenantsSource, assertTenantsBindings, assertGatewayTenantsBindings, preflightTenants, TENANTS_DATABASES } from "./tenants-version.mjs";
const configs = readReleaseTargetConfigs(["tenants", "gateway"]);
const sha = "a".repeat(40);
const version = () => ({ annotations: { "workers/message": `production-candidate-${sha}` }, resources: { bindings: [
  { name: "DB", type: "d1", database_id: TENANTS_DATABASES.prod },
  { name: "NEON_AUTH_URL", type: "plain_text", text: configs.gateway.env.prod.vars.NEON_AUTH_URL },
  { name: "CONTEXT_GATEWAY_ASSERTION_SECRET", type: "secret_text" },
] } });
test("Tenants uses its production lane and isolated test database without inventing a prod lane", () => {
  assert.equal(assertTenantsSource(configs).worker, "spineworkspace-tenants");
  assert.equal(assertTenantsSource(configs, "test").databaseId, TENANTS_DATABASES.test);
  // One production Worker, two descriptions: the guarded release reads [env.production] (releaseEnvironment), and
  // Workers Builds uploads from [env.prod] (scripts/cloudflare-workers-build.sh requires it; added in 4d63a1d9c).
  // Neither may invent a different production lane, so the two must stay identical.
  assert.deepEqual(configs.tenants.env.prod, configs.tenants.env.production);
});
test("exact deployed D1, issuer, secret metadata and release SHA are independently checked", () => {
  assert.doesNotThrow(() => assertTenantsBindings(version(), configs, sha));
  for (const name of ["DB", "NEON_AUTH_URL", "CONTEXT_GATEWAY_ASSERTION_SECRET"]) {
    const missing = version();
    missing.resources.bindings = missing.resources.bindings.filter(item => item.name !== name);
    assert.throws(() => assertTenantsBindings(missing, configs, sha));
  }
  for (const mutate of [
    v => v.resources.bindings[0].database_id = TENANTS_DATABASES.test,
    v => v.resources.bindings[1].text = "https://different.invalid/auth",
    v => v.resources.bindings[2].type = "plain_text",
    v => v.annotations["workers/message"] = `production-candidate-${"b".repeat(40)}`,
  ]) { const bad = version(); mutate(bad); assert.throws(() => assertTenantsBindings(bad, configs, sha)); }
});
test("preflight reads only metadata, rejects absent owner/Gateway secrets and never provisions them", async () => {
  const calls = [], request = async (method, path) => {
    calls.push({ method, path });
    return { bindings: path.includes("spineworkspace-gateway") ? [
      { name: "TENANTS_GATEWAY_ASSERTION_SECRET", type: "secret_text" },
      { name: "TENANTS", type: "service", service: "spineworkspace-tenants" },
      { name: "DB", type: "d1", database_id: TENANTS_DATABASES.prod },
    ] : [{ name: "CONTEXT_GATEWAY_ASSERTION_SECRET", type: "secret_text" }] };
  };
  const result = await preflightTenants({ request, configs });
  assert.equal(result.requiredSecretMetadataVerified, true);
  assert.equal(result.assertionValueMatchVerified, false);
  assert.equal(calls.length, 2);
  assert.ok(calls.every(call => call.method === "GET" && call.path.endsWith("/settings")));
  await assert.rejects(preflightTenants({ request: async () => ({ bindings: [] }), configs }), /binding/);
});
test("published Gateway cannot silently target a different owner or omit its assertion secret", () => {
  const bindings = [
    { name: "TENANTS_GATEWAY_ASSERTION_SECRET", type: "secret_text" },
    { name: "TENANTS", type: "service", service: "spineworkspace-tenants" },
    { name: "DB", type: "d1", database_id: TENANTS_DATABASES.prod },
  ];
  assert.doesNotThrow(() => assertGatewayTenantsBindings({ resources: { bindings } }));
  for (const index of [0, 1, 2])
    assert.throws(() => assertGatewayTenantsBindings({ resources: { bindings: bindings.filter((_, i) => i !== index) } }));
  assert.throws(() => assertGatewayTenantsBindings({ resources: { bindings: [bindings[0], { ...bindings[1], service: "spineworkspace-tenants-test" }, bindings[2]] } }), /exact standalone/);
});
test("source mismatch cannot be hidden by existing remote settings", async () => {
  const bad = structuredClone(configs);
  bad.gateway.env.prod.services.find(item => item.binding === "TENANTS").service = "spineworkspace-tenants-test";
  await assert.rejects(preflightTenants({ request: async () => { throw new Error("must not call remote"); }, configs: bad }), /exact standalone/);
});
test("duplicate named database bindings cannot disguise another environment target", () => {
  for (const [service, lane] of [["tenants", "production"], ["gateway", "prod"]]) {
    const bad = structuredClone(configs);
    bad[service].env[lane].d1_databases.push({ binding: "DB", database_id: TENANTS_DATABASES.test });
    assert.throws(() => assertTenantsSource(bad), /D1 target|database differs/);
  }
});
