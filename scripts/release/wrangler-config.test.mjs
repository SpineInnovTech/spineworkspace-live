import test from "node:test";
import assert from "node:assert/strict";

import { bindings, entryPoint, parseConfig, routes, stripJsonc, vars, workerName } from "./wrangler-config.mjs";

const TOML = `
name = "spineworkspace-gateway"
main = "src/index.ts"
[[services]]
binding = "PIPELINE"
service = "spineworkspace-pipeline"
[env.test]
name = "gateway-test"
[[env.test.services]]
binding = "PIPELINE"
service = "pipeline-test"
`;

const JSONC = `{
  // application config
  "name": "spineworkspace-platform-local",
  "main": ".open-next/worker.js",
  "assets": { "directory": ".open-next/assets", "binding": "ASSETS" },
  "services": [{ "binding": "PIPELINE", "service": "spineworkspace-pipeline" }],
  "env": {
    "prod": { "name": "spineworkspace-platform", "routes": [{ "pattern": "platform.spineworkspace.com", "custom_domain": true }] },
  },
}`;

test("TOML and JSONC resolve the same properties", () => {
  const toml = parseConfig(TOML, "wrangler.toml");
  const jsonc = parseConfig(JSONC, "wrangler.jsonc");
  assert.equal(workerName(toml, "test"), "gateway-test");
  assert.equal(workerName(toml, "dev"), "spineworkspace-gateway");
  assert.equal(entryPoint(toml), "src/index.ts");
  assert.equal(workerName(jsonc, "prod"), "spineworkspace-platform");
  assert.equal(entryPoint(jsonc), ".open-next/worker.js");
  assert.equal(routes(jsonc, "prod")[0].pattern, "platform.spineworkspace.com");
});

test("bindings inherit from the top level and are overridden per environment", () => {
  const toml = parseConfig(TOML, "wrangler.toml");
  assert.equal(bindings(toml, "dev").services[0].service, "spineworkspace-pipeline");
  assert.equal(bindings(toml, "test").services[0].service, "pipeline-test");
  const jsonc = parseConfig(JSONC, "wrangler.jsonc");
  assert.equal(bindings(jsonc, "prod").services[0].binding, "PIPELINE");
});

test("an environment without a name does not silently inherit the top-level identity", () => {
  const config = parseConfig(JSONC, "wrangler.jsonc");
  assert.equal(workerName(config, "test"), null);
});

test("vars merge, and JSONC comments and trailing commas are stripped", () => {
  const config = parseConfig('{ "vars": { "A": "1" }, "env": { "prod": { "vars": { "B": "2" } } }, }', "wrangler.jsonc");
  assert.deepEqual(vars(config, "prod"), { A: "1", B: "2" });
  assert.equal(stripJsonc('{ "a": "http://x//y" }').includes("http://x//y"), true);
});
