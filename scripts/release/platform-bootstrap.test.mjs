import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import worker from "./platform-bootstrap.worker.mjs";

test("first Platform installation is inert and has no public routing or data bindings", async () => {
  const config = JSON.parse(readFileSync(new URL("./platform-bootstrap.wrangler.jsonc", import.meta.url), "utf8"));
  assert.equal(config.name, "spineworkspace-platform");
  assert.equal(config.account_id, "3b815e3cd31a7ce892c2c65ea8873387");
  assert.deepEqual(config.routes, []);
  assert.equal(config.workers_dev, false);
  assert.equal(config.preview_urls, false);
  for (const key of ["vars", "services", "d1_databases", "kv_namespaces", "secrets_store_secrets"])
    assert.equal(Object.hasOwn(config, key), false);
  const response = await worker.fetch(new Request("https://example.invalid/private"));
  assert.equal(response.status, 503);
  assert.equal(response.headers.get("cache-control"), "no-store");
});
