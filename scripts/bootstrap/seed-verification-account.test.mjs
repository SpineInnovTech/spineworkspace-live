import assert from "node:assert/strict";
import test from "node:test";
import { seedVerificationAccount, validateBootstrapConfig } from "./seed-verification-account.mjs";

test("refuses production environment and missing password env var", () => {
  const prod = validateBootstrapConfig({
    SPINE_ENV: "prod",
    SPINE_VERIFICATION_PASSWORD: "fixture-only-password",
    NEON_AUTH_URL: "https://auth.dev.fixture",
  });
  assert.equal(prod.ok, false);
  assert.equal(prod.error, "refused_production_environment");

  const noPwd = validateBootstrapConfig({
    SPINE_ENV: "dev",
    NEON_AUTH_URL: "https://auth.dev.fixture",
  });
  assert.equal(noPwd.ok, false);
  assert.equal(noPwd.error, "missing_password_env");
});

test("provisions or verifies dev account without logging secrets", async () => {
  let calls = 0;
  const result = await seedVerificationAccount({
    env: {
      SPINE_ENV: "dev",
      NODE_ENV: "development",
      SPINE_VERIFICATION_EMAIL: "demo@spineworkspace.com",
      SPINE_VERIFICATION_PASSWORD: "fixture-dev-password",
      NEON_AUTH_URL: "https://auth.dev.fixture",
    },
    fetchImpl: async (url) => {
      calls += 1;
      if (String(url).endsWith("/sign-up/email")) {
        return new Response(JSON.stringify({ error: "already_exists" }), { status: 409 });
      }
      return new Response(JSON.stringify({ user: { email: "demo@spineworkspace.com" } }), { status: 200 });
    },
  });
  assert.equal(calls, 2);
  assert.equal(result.ok, true);
  assert.equal(result.action, "verified_existing");
  assert.equal(result.email, "demo@spineworkspace.com");
});
