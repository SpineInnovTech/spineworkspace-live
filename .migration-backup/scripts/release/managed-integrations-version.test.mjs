import assert from "node:assert/strict";
import test from "node:test";
import { assertManagedIntegrationBindings, assertManagedIntegrationSecrets, preflightManagedIntegrations } from "./managed-integrations-version.mjs";
const databaseId = "782ba037-7c68-4ac8-ad0a-9e7f2ceab63a";
const bindingFixture = target => [
  { name: "MANAGED_CONNECTION_ENVIRONMENT", type: "plain_text", text: "production" },
  { name: target === "gateway" ? "DB" : "EDGE_DB", type: "d1", id: databaseId },
  { name: target === "gateway" ? "CONNECTOR" : "LOADER", type: "service", service: target === "gateway" ? "spineworkspace-connector" : "spineworkspace-loader" },
  { name: "GATEWAY_CONNECTOR_AUTH_SECRET", type: "secret_text" },
  ...(target === "connector" ? [{ name: "NANGO_SECRET_KEY", type: "secret_text" }] : []),
];
for (const target of ["gateway", "connector"]) {
  test(`${target} binds personal authorization to the reviewed production owners`, () => {
    const bindings = bindingFixture(target);
    assert.doesNotThrow(() => assertManagedIntegrationBindings(target, { resources: { bindings } }));
    for (const binding of bindings) {
      assert.throws(() => assertManagedIntegrationBindings(target, { resources: { bindings: bindings.filter(b => b !== binding) } }));
      for (const override of [{ type: "secret_store_secret" }, { text: "test", id: "other-db", service: "connector-test", type: "plain_text" }])
        assert.throws(() => assertManagedIntegrationBindings(target, { resources: { bindings: bindings.map(b => b === binding ? { ...b, ...override } : b) } }));
    }
    for (const extra of [{ name: "NANGO_BASE_URL", type: "plain_text", text: "https://other.example" },
      { name: "HUBSPOT_APPROVED_CONNECTIONS", type: "secret_text" },
      { name: "HUBSPOT_PERSONAL_CONNECTION_ENVIRONMENT", type: "plain_text", text: "production" }])
      assert.throws(() => assertManagedIntegrationBindings(target, { resources: { bindings: [...bindings, extra] } }));
  });
  test(`${target} preflight only reads settings and requires actual secret bindings`, async () => {
    let reads = 0;
    await preflightManagedIntegrations(target, async (method, path) => {
      assert.equal(method, "GET");
      assert.ok(path.endsWith(`/spineworkspace-${target}/settings`));
      reads++;
      return { bindings: bindingFixture(target) };
    }, "account", process.cwd(), { NANGO_PROD_API_KEY: "fixture-broker-secret-value", GATEWAY_CONNECTOR_AUTH_SECRET: "fixture-gateway-secret-value" });
    assert.equal(reads, target === "connector" ? 0 : 1);
    assert.throws(() => assertManagedIntegrationSecrets(target, []), /vault-backed secret_text/);
  });
}
