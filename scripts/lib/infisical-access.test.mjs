import { test } from "node:test";
import assert from "node:assert/strict";
import { resolveInfisicalToken, resolveInfisicalTokenSource, buildInfisicalEnvironment, classifyInfisicalFailure } from "./infisical-access.mjs";

test("recognizes the managed binding and preserves canonical precedence", () => {
  assert.equal(resolveInfisicalToken({ INFISICAL_API_TOEKN: "injected-placeholder" }), "injected-placeholder");
  assert.equal(resolveInfisicalToken({ INFISICAL_TOKEN: "canonical", INFISICAL_API_TOEKN: "alias" }), "canonical");
  assert.equal(resolveInfisicalToken({}), "");
  assert.equal(resolveInfisicalTokenSource({ INFISICAL_API_TOEKN: "injected-placeholder" }), "INFISICAL_API_TOEKN");
});

test("keeps proxy and CA settings while excluding unrelated service credentials", () => {
  const child = buildInfisicalEnvironment({
    PATH: "/bin", HTTPS_PROXY: "https://proxy.example", NODE_EXTRA_CA_CERTS: "/ca.pem",
    INFISICAL_API_TOEKN: "placeholder", CLOUDFLARE_API_TOKEN: "unrelated",
    INFISICAL_UNIVERSAL_AUTH_CLIENT_SECRET: "unused", INFISICAL_MASK_SECRET_VALUES: "false",
  }, "access-token", ["get-secret"]);
  assert.equal(child.HTTPS_PROXY, "https://proxy.example");
  assert.equal(child.NODE_EXTRA_CA_CERTS, "/ca.pem");
  assert.equal(child.INFISICAL_TOKEN, "placeholder");
  assert.equal(child.INFISICAL_MASK_SECRET_VALUES, "true");
  assert.equal(child.INFISICAL_ENABLED_TOOLS, "get-secret");
  assert.ok(!("CLOUDFLARE_API_TOKEN" in child));
  assert.ok(!("INFISICAL_UNIVERSAL_AUTH_CLIENT_SECRET" in child));
  assert.ok(!("INFISICAL_API_TOEKN" in child));
});

test("universal auth omits the unused token, including empty or stale aliases", () => {
  const child = buildInfisicalEnvironment({
    INFISICAL_TOKEN: "", INFISICAL_API_TOEKN: "stale",
    INFISICAL_UNIVERSAL_AUTH_CLIENT_ID: "client", INFISICAL_UNIVERSAL_AUTH_CLIENT_SECRET: "secret",
  }, "universal-auth", ["get-secret"]);
  assert.ok(!("INFISICAL_TOKEN" in child));
  assert.equal(child.INFISICAL_UNIVERSAL_AUTH_CLIENT_ID, "client");
  assert.equal(child.INFISICAL_UNIVERSAL_AUTH_CLIENT_SECRET, "secret");
});

test("distinguishes certificate expiry and URL text from authentication expiry", () => {
  assert.equal(classifyInfisicalFailure("certificate has expired"), "transport_failed");
  assert.equal(classifyInfisicalFailure("[URL=https://app.infisical.com/EXPIRED_TOKEN] [StatusCode=403] forbidden"), "access_denied");
  assert.equal(classifyInfisicalFailure("[StatusCode=403] Token has expired"), "credential_expired");
});
test("reports credential failures without including remote text or secrets", () => {
  const cases = [["403: JWTExpired, sensitive-value", "credential_expired"], ["401 invalid token sensitive-value", "authentication_rejected"], ["403 insufficient permissions", "access_denied"], ["404 not found", "resource_not_found"], ["ECONNRESET sensitive-value", "transport_failed"], ["unknown sensitive-value", "vault_access_failed"]];
  for (const [message, expected] of cases) {
    const result = classifyInfisicalFailure(new Error(message));
    assert.equal(result, expected);
    assert.ok(!result.includes("sensitive-value"));
  }
});
