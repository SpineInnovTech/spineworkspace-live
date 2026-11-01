import assert from "node:assert/strict";
import test from "node:test";
import { assertGatewayAuthBinding } from "./gateway-version.mjs";

test("an active Gateway version must carry the Neon Auth issuer", () => {
  const valid = { resources: { bindings: [{ name: "NEON_AUTH_URL", type: "plain_text" }] } };
  assert.doesNotThrow(() => assertGatewayAuthBinding(valid));
  for (const version of [undefined, {}, { resources: { bindings: [] } },
    { resources: { bindings: [{ name: "NEON_AUTH_URL", type: "secret_text" }] } }]) {
    assert.throws(() => assertGatewayAuthBinding(version), /NEON_AUTH_URL/);
  }
});
