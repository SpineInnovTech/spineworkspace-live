import assert from "node:assert/strict";
import test from "node:test";
import { assertGatewayAuthBinding, assertGatewayRateLimitBinding } from "./gateway-version.mjs";

test("an active Gateway version must carry the Neon Auth issuer", () => {
  const valid = { resources: { bindings: [{ name: "NEON_AUTH_URL", type: "plain_text" }] } };
  assert.doesNotThrow(() => assertGatewayAuthBinding(valid));
  for (const version of [undefined, {}, { resources: { bindings: [] } },
    { resources: { bindings: [{ name: "NEON_AUTH_URL", type: "secret_text" }] } }]) {
    assert.throws(() => assertGatewayAuthBinding(version), /NEON_AUTH_URL/);
  }
});

test("an active Gateway version carries the reviewed native authenticated throttle", () => {
  const binding = { name: "TENANT_RATE_LIMITER", type: "ratelimit", namespace_id: "7941003", simple: { limit: 100, period: 60 } };
  const version = candidate => ({ resources: { bindings: [candidate] } });
  assert.doesNotThrow(() => assertGatewayRateLimitBinding(version(binding)));
  for (const invalid of [undefined, {}, { ...binding, type: "kv_namespace" },
    { ...binding, namespace_id: "7941002" }, { ...binding, simple: { limit: 1000, period: 60 } },
    { ...binding, simple: { limit: 100, period: 10 } }]) {
    assert.throws(() => assertGatewayRateLimitBinding(version(invalid)), /TENANT_RATE_LIMITER/);
  }
});
