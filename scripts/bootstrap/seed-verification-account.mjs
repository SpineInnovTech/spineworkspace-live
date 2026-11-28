#!/usr/bin/env node
/**
 * Dev/test-only verification account bootstrap (no hardcoded passwords in source).
 *
 * Provisions the temporary E2E verification account (default: demo@spineworkspace.com)
 * against a dev/test Neon Auth / Gateway target using an operator-supplied password
 * from `SPINE_VERIFICATION_PASSWORD`. Hard-refuses production environments.
 *
 * Usage:
 *   SPINE_ENV=dev SPINE_VERIFICATION_PASSWORD='...' NEON_AUTH_URL='...' \
 *     node scripts/bootstrap/seed-verification-account.mjs
 */
import { pathToFileURL } from "node:url";

export const DEFAULT_VERIFICATION_EMAIL = "demo@spineworkspace.com";

export function validateBootstrapConfig(env = process.env) {
  const spineEnv = (env.SPINE_ENV ?? "dev").trim().toLowerCase();
  const nodeEnv = (env.NODE_ENV ?? "development").trim().toLowerCase();
  if (spineEnv === "prod" || spineEnv === "production" || nodeEnv === "production") {
    return {
      ok: false,
      error: "refused_production_environment",
      message: "Refusing to seed a temporary verification account in production.",
    };
  }
  const email = (env.SPINE_VERIFICATION_EMAIL ?? DEFAULT_VERIFICATION_EMAIL).trim().toLowerCase();
  const password = env.SPINE_VERIFICATION_PASSWORD ?? "";
  if (!email || !email.includes("@")) {
    return { ok: false, error: "invalid_email", message: "SPINE_VERIFICATION_EMAIL must be valid." };
  }
  if (password.length < 8) {
    return {
      ok: false,
      error: "missing_password_env",
      message: "Set SPINE_VERIFICATION_PASSWORD (>= 8 chars) in the shell environment; passwords are never hardcoded in source.",
    };
  }
  const authUrl = (env.NEON_AUTH_URL ?? env.NEON_AUTH_BASE_URL ?? "").trim().replace(/\/+$/, "");
  if (!authUrl) {
    return {
      ok: false,
      error: "missing_neon_auth_url",
      message: "Set NEON_AUTH_URL to the dev/test Neon Auth base URL.",
    };
  }
  return {
    ok: true,
    config: {
      spineEnv,
      email,
      password,
      name: (env.SPINE_VERIFICATION_NAME ?? "Spine Verification Admin").trim(),
      authUrl,
    },
  };
}

export async function seedVerificationAccount({
  env = process.env,
  fetchImpl = fetch,
} = {}) {
  const validated = validateBootstrapConfig(env);
  if (!validated.ok) return validated;

  const { authUrl, email, password, name, spineEnv } = validated.config;

  const signUpRes = await fetchImpl(`${authUrl}/sign-up/email`, {
    method: "POST",
    headers: { "content-type": "application/json", accept: "application/json" },
    body: JSON.stringify({ email, password, name }),
  });

  if (signUpRes.ok) {
    return {
      ok: true,
      action: "created",
      environment: spineEnv,
      email,
      authUrl,
    };
  }

  // If the account already exists, verify credentials via sign-in without printing any token.
  const signInRes = await fetchImpl(`${authUrl}/sign-in/email`, {
    method: "POST",
    headers: { "content-type": "application/json", accept: "application/json" },
    body: JSON.stringify({ email, password }),
  });

  if (signInRes.ok) {
    return {
      ok: true,
      action: "verified_existing",
      environment: spineEnv,
      email,
      authUrl,
    };
  }

  return {
    ok: false,
    error: "auth_provision_failed",
    message: `Dev/test verification seed failed (sign-up HTTP ${signUpRes.status}, sign-in HTTP ${signInRes.status}).`,
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  seedVerificationAccount().then((result) => {
    if (!result.ok) {
      console.error(`seed-verification-account: ${result.error} — ${result.message}`);
      process.exit(1);
    }
    console.log(
      JSON.stringify({
        ok: true,
        action: result.action,
        environment: result.environment,
        email: result.email,
      })
    );
  });
}
