import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import {
  GATEWAY_WRANGLER_PATH,
  REQUIRED_BINDING_KINDS,
  REQUIRED_VARS,
  evaluateGatewayDevEnvironment,
  findBareDeployHazard,
  findMissingRequirements,
  findProductionLeaks,
  parseWranglerConfig,
  resolveEnvironmentConfig,
} from "./dev-isolation-guard.mjs";

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

const PROD_BLOCK = `
[env.prod]
name = "spineworkspace-gateway"

[env.prod.vars]
ENVIRONMENT = "prod"
NEON_AUTH_URL = "https://prod-auth.example/auth"
OAUTH_ISSUER = "https://auth.example"
OAUTH_RESOURCE = "https://mcp.example"
ALLOWED_ORIGINS = "https://app.example"
TENANT_HEADER = "x-tenant-id"
CANONICAL_REGISTRATION_TARGET = "hyperdrive:aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa:platform.tenants:v1"
EFFECTIVE_CONFIG_AUTHORITY = "compiled"
EFFECTIVE_CONFIG_USE_EMBEDDED = "true"

[[env.prod.kv_namespaces]]
binding = "SESSIONS"
id = "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb"

[[env.prod.d1_databases]]
binding = "DB"
database_name = "spine-cache"
database_id = "11111111-1111-1111-1111-111111111111"

[[env.prod.hyperdrive]]
binding = "HYPERDRIVE"
id = "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"

[[env.prod.services]]
binding = "SPINE"
service = "spineworkspace-spine"

[env.prod.ai]
binding = "AI"
`;

const ISOLATED_DEV_BLOCK = `
[env.dev]
name = "spineworkspace-gateway-dev"

[env.dev.vars]
ENVIRONMENT = "dev"
NEON_AUTH_URL = "https://dev-auth.example/auth"
OAUTH_ISSUER = "https://auth.dev.example"
OAUTH_RESOURCE = "https://mcp.dev.example"
ALLOWED_ORIGINS = "http://localhost:3099"
TENANT_HEADER = "x-tenant-id"
CANONICAL_REGISTRATION_TARGET = "hyperdrive:cccccccccccccccccccccccccccccccc:platform.tenants:v1"
EFFECTIVE_CONFIG_AUTHORITY = "compiled"
EFFECTIVE_CONFIG_USE_EMBEDDED = "true"

[[env.dev.kv_namespaces]]
binding = "SESSIONS"
id = "dddddddddddddddddddddddddddddddd"

[[env.dev.d1_databases]]
binding = "DB"
database_name = "spine-cache-dev"
database_id = "22222222-2222-2222-2222-222222222222"

[[env.dev.hyperdrive]]
binding = "HYPERDRIVE"
id = "cccccccccccccccccccccccccccccccc"

[[env.dev.services]]
binding = "SPINE"
service = "spineworkspace-spine-dev"

[env.dev.ai]
binding = "AI"
`;

test("top-level [vars] after [env.dev] stays top-level, matching TOML scoping", () => {
  const toml = `
name = "spineworkspace-gateway"

[env.dev]
name = "spineworkspace-gateway-dev"

[vars]
ENVIRONMENT = "dev"
`;
  const { top, environments } = parseWranglerConfig(toml);
  assert.equal(top.vars.ENVIRONMENT, "dev");
  assert.deepEqual(environments.get("dev").vars, {});
});

test("named environments do not inherit top-level binding blocks", () => {
  const toml = `
name = "spineworkspace-gateway"

[[kv_namespaces]]
binding = "SESSIONS"
id = "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb"

[env.dev]
name = "spineworkspace-gateway-dev"
`;
  const dev = resolveEnvironmentConfig(toml, "dev");
  assert.equal(dev.resources.length, 0);
  assert.equal(dev.kinds.has("kv_namespaces"), false);
});

test("an empty [env.dev] shell is reported as missing every requirement", () => {
  const toml = `name = "spineworkspace-gateway"\n[env.dev]\nname = "spineworkspace-gateway-dev"\n`;
  const dev = resolveEnvironmentConfig(toml, "dev");
  const missing = findMissingRequirements(dev);
  const missingKinds = missing.filter((item) => item.kind !== "vars").map((item) => item.kind);
  const missingVars = missing.filter((item) => item.kind === "vars").length;

  assert.deepEqual(missingKinds.sort(), [...REQUIRED_BINDING_KINDS].sort());
  assert.equal(missingVars, REQUIRED_VARS.length);
});

test("dev bindings that resolve to production resources are reported", () => {
  const toml = `
name = "spineworkspace-gateway"
${PROD_BLOCK}
[env.dev]
name = "spineworkspace-gateway-dev"

[env.dev.vars]
ENVIRONMENT = "dev"
NEON_AUTH_URL = "https://prod-auth.example/auth"

[[env.dev.kv_namespaces]]
binding = "SESSIONS"
id = "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb"

[[env.dev.d1_databases]]
binding = "DB"
database_name = "spine-cache"
database_id = "11111111-1111-1111-1111-111111111111"

[[env.dev.hyperdrive]]
binding = "HYPERDRIVE"
id = "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"

[[env.dev.services]]
binding = "SPINE"
service = "spineworkspace-spine"
`;
  const dev = resolveEnvironmentConfig(toml, "dev");
  const prod = resolveEnvironmentConfig(toml, "prod");
  const leaks = findProductionLeaks(dev, prod);

  const kinds = leaks.map((leak) => leak.kind);
  assert.ok(kinds.includes("kv_namespaces"));
  assert.ok(kinds.includes("d1_databases"));
  assert.ok(kinds.includes("hyperdrive"));
  assert.ok(kinds.includes("services"));
  assert.ok(leaks.some((leak) => leak.detail.includes("NEON_AUTH_URL")));
});

test("an isolated dev environment reports no missing requirements and no leaks", () => {
  const toml = `name = "spineworkspace-gateway"\n${PROD_BLOCK}\n${ISOLATED_DEV_BLOCK}`;
  const result = evaluateGatewayDevEnvironment(toml, "dev");
  assert.deepEqual(result.missing, []);
  assert.deepEqual(result.leaks, []);
});

test("a top-level block that is the production Worker is reported as a bare-deploy hazard", () => {
  const toml = `
name = "spineworkspace-gateway"

[[kv_namespaces]]
binding = "SESSIONS"
id = "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb"
${PROD_BLOCK}
`;
  const hazards = findBareDeployHazard(toml);
  assert.equal(hazards.length, 1);
  assert.match(hazards[0].detail, /bare `wrangler deploy` publishes production/);
});

test("the real Gateway config resolves a dev Worker name distinct from production", () => {
  const toml = readFileSync(path.join(REPO_ROOT, GATEWAY_WRANGLER_PATH), "utf8");
  const dev = resolveEnvironmentConfig(toml, "dev");
  const prod = resolveEnvironmentConfig(toml, "prod");

  assert.ok(dev, "expected an [env.dev] block");
  assert.ok(prod, "expected an [env.prod] block");
  assert.equal(dev.name, "spineworkspace-gateway-dev");
  assert.notEqual(dev.name, prod.name);
});

test("the real Gateway config reports only known requirement kinds", () => {
  const toml = readFileSync(path.join(REPO_ROOT, GATEWAY_WRANGLER_PATH), "utf8");
  const result = evaluateGatewayDevEnvironment(toml, "dev");

  for (const item of result.missing) {
    assert.ok(
      item.kind === "vars" || REQUIRED_BINDING_KINDS.includes(item.kind),
      `unexpected missing kind: ${item.kind}`
    );
  }
  for (const item of result.leaks) {
    assert.equal(typeof item.detail, "string");
  }
});
