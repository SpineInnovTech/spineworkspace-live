#!/usr/bin/env node
/**
 * Gateway development-environment guard.
 *
 * Verified against Wrangler's own resolution (`wrangler deploy --env dev
 * --dry-run`): `vars`, `kv_namespaces`, `d1_databases`, `hyperdrive`,
 * `services` and `ai` are NOT inherited by named environments. Wrangler warns
 * about each one and resolves the dev Worker with no bindings at all.
 *
 * That produces two distinct defects this guard reports:
 *
 *   1. `[env.dev]` declares only a `name`, so `spineworkspace-gateway-dev`
 *      resolves with zero vars and zero bindings and cannot serve a request.
 *   2. The top-level block carries the production Worker name and production
 *      resources, so a bare `wrangler deploy` (no `--env`) publishes the
 *      production Worker against production data.
 *
 * The guard is a prerequisite for any `--env dev` publication. It does not
 * provision resources and does not replace the release approval boundary.
 */

import { readFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

export const GATEWAY_WRANGLER_PATH = "services/gateway/wrangler.toml";

/** Binding kinds a Gateway environment must declare to serve a request. */
export const REQUIRED_BINDING_KINDS = [
  "kv_namespaces",
  "d1_databases",
  "hyperdrive",
  "services",
  "ai",
];

/** Vars a Gateway environment must declare to boot and validate tokens. */
export const REQUIRED_VARS = [
  "ENVIRONMENT",
  "NEON_AUTH_URL",
  "OAUTH_ISSUER",
  "OAUTH_RESOURCE",
  "ALLOWED_ORIGINS",
  "TENANT_HEADER",
  "CANONICAL_REGISTRATION_TARGET",
  "EFFECTIVE_CONFIG_AUTHORITY",
  "EFFECTIVE_CONFIG_USE_EMBEDDED",
];

/** Vars that must never match production, or the environment shares prod identity. */
export const IDENTITY_VARS = [
  "NEON_AUTH_URL",
  "OAUTH_ISSUER",
  "OAUTH_RESOURCE",
  "CANONICAL_REGISTRATION_TARGET",
];

/** Binding kinds whose entries identify a concrete backing resource. */
export const RESOURCE_IDENTITY = {
  services: (values) =>
    values.service ? `${values.service}${values.entrypoint ? `#${values.entrypoint}` : ""}` : null,
  kv_namespaces: (values) => values.id ?? null,
  d1_databases: (values) => values.database_id ?? null,
  hyperdrive: (values) => values.id ?? null,
  r2_buckets: (values) => values.bucket_name ?? null,
  queues: (values) => values.queue ?? null,
  durable_objects: (values) => values.class_name ?? null,
};

function parseScalar(raw) {
  const value = raw.trim();
  if (value.startsWith('"') && value.endsWith('"')) return value.slice(1, -1);
  if (value.startsWith("'") && value.endsWith("'")) return value.slice(1, -1);
  if (value === "true") return true;
  if (value === "false") return false;
  return value;
}

/**
 * Minimal TOML reader for the shapes this file uses: table headers, arrays of
 * tables, and scalar key/value pairs. Anything it does not understand is
 * ignored rather than guessed.
 */
export function parseWranglerConfig(toml) {
  const top = { name: null, vars: {}, resources: [], declaredKinds: new Set() };
  const environments = new Map();

  const environment = (name) => {
    if (!environments.has(name)) {
      environments.set(name, { name: null, vars: {}, resources: [], declaredKinds: new Set() });
    }
    return environments.get(name);
  };

  let scope = top;
  let currentKind = null;
  let currentEntry = null;

  for (const rawLine of toml.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;

    const arrayHeader = line.match(/^\[\[\s*([^\]]+?)\s*\]\]$/);
    const tableHeader = line.match(/^\[\s*([^\]]+?)\s*\]$/);
    if (arrayHeader || tableHeader) {
      const name = (arrayHeader ?? tableHeader)[1];
      const parts = name.split(".").map((part) => part.trim());
      const isEnvironment = parts[0] === "env" && parts.length >= 2;
      const environmentName = isEnvironment ? parts[1] : null;
      const kind = isEnvironment ? parts.slice(2).join(".") : name;

      scope = environmentName ? environment(environmentName) : top;
      currentKind = kind;
      currentEntry = null;

      if (kind) scope.declaredKinds.add(kind);
      if (arrayHeader && kind) {
        currentEntry = { kind, values: {} };
        scope.resources.push(currentEntry);
      }
      continue;
    }

    const assignment = line.match(/^([A-Za-z0-9_]+)\s*=\s*(.+)$/);
    if (!assignment) continue;
    const [, key, rawValue] = assignment;

    if (currentEntry) currentEntry.values[key] = parseScalar(rawValue);
    else if (currentKind === "vars") scope.vars[key] = parseScalar(rawValue);
    else if ((currentKind === "" || currentKind === null) && key === "name") {
      scope.name = parseScalar(rawValue);
    }
  }

  return { top, environments };
}

/**
 * Effective configuration for one environment. Named environments do not
 * inherit the top-level binding blocks, which is why this returns only the
 * environment's own entries.
 */
export function resolveEnvironmentConfig(toml, environmentName) {
  const { top, environments } = parseWranglerConfig(toml);
  const environment = environments.get(environmentName);
  if (!environment) return null;
  return {
    name: environment.name ?? null,
    vars: { ...environment.vars },
    resources: [...environment.resources],
    kinds: new Set(environment.declaredKinds),
  };
}

function identityOf(resource) {
  const resolve = RESOURCE_IDENTITY[resource.kind];
  if (!resolve) return null;
  const identity = resolve(resource.values);
  return identity ? { kind: resource.kind, identity, binding: resource.values.binding ?? null } : null;
}

function productionIdentities(prodConfig) {
  const identities = new Map();
  for (const resource of prodConfig?.resources ?? []) {
    const resolved = identityOf(resource);
    if (!resolved) continue;
    if (!identities.has(resolved.kind)) identities.set(resolved.kind, new Map());
    identities.get(resolved.kind).set(resolved.identity, resolved.binding);
  }
  return identities;
}

/** Binding kinds and vars the environment never declares. */
export function findMissingRequirements(devConfig, environmentName = "dev") {
  const missing = [];
  for (const kind of REQUIRED_BINDING_KINDS) {
    if (!devConfig.kinds.has(kind)) {
      missing.push({ kind, detail: `no [[env.${environmentName}.${kind}]] block` });
    }
  }
  for (const key of REQUIRED_VARS) {
    if (!(key in devConfig.vars)) {
      missing.push({ kind: "vars", detail: `no ${key} in [env.${environmentName}.vars]` });
    }
  }
  return missing;
}

/** Every way the environment still reaches production. */
export function findProductionLeaks(devConfig, prodConfig) {
  const leaks = [];
  const prod = productionIdentities(prodConfig);

  for (const resource of devConfig.resources) {
    const resolved = identityOf(resource);
    if (!resolved) continue;
    const prodBinding = prod.get(resolved.kind)?.get(resolved.identity);
    if (prodBinding === undefined) continue;
    leaks.push({
      kind: resolved.kind,
      detail: `binding "${resolved.binding}" resolves to the production ${resolved.kind} used by "${prodBinding}"`,
    });
  }

  for (const key of IDENTITY_VARS) {
    const devValue = devConfig.vars[key];
    const prodValue = prodConfig?.vars?.[key];
    if (typeof devValue !== "string" || typeof prodValue !== "string") continue;
    if (devValue !== prodValue) continue;
    leaks.push({ kind: "vars", detail: `var "${key}" is identical to production` });
  }

  if (devConfig.name && prodConfig?.name && devConfig.name === prodConfig.name) {
    leaks.push({ kind: "worker", detail: `Worker name "${devConfig.name}" is the production name` });
  }

  return leaks;
}

/**
 * The top-level block is the production Worker: a bare `wrangler deploy` with
 * no `--env` publishes it against production resources.
 */
export function findBareDeployHazard(toml) {
  const { top, environments } = parseWranglerConfig(toml);
  const prod = environments.get("prod");
  if (!top.name || !prod?.name || top.name !== prod.name) return [];
  const prodIdentities = productionIdentities({ resources: prod.resources });
  const shared = top.resources.filter((resource) => {
    const resolved = identityOf(resource);
    return resolved ? prodIdentities.get(resolved.kind)?.has(resolved.identity) : false;
  });
  if (shared.length === 0) return [];
  return [
    {
      kind: "worker",
      detail: `top-level config is the production Worker "${top.name}" with ${shared.length} production binding(s); a bare \`wrangler deploy\` publishes production`,
    },
  ];
}

export function formatReport(environmentName, { missing, leaks, hazards }) {
  const lines = [];
  if (missing.length === 0 && leaks.length === 0 && hazards.length === 0) {
    return `ENVIRONMENT OK (${environmentName}): required bindings declared and no production resource referenced.`;
  }

  lines.push(`ENVIRONMENT NOT READY (${environmentName})`);
  lines.push("");
  if (missing.length > 0) {
    lines.push(`Missing requirements (${missing.length}) — the Worker cannot serve a request:`);
    for (const item of missing) lines.push(`  - [${item.kind}] ${item.detail}`);
    lines.push("");
  }
  if (leaks.length > 0) {
    lines.push(`Production references (${leaks.length}) — this environment would touch production:`);
    for (const item of leaks) lines.push(`  - [${item.kind}] ${item.detail}`);
    lines.push("");
  }
  if (hazards.length > 0) {
    lines.push(`Deployment hazards (${hazards.length}):`);
    for (const item of hazards) lines.push(`  - [${item.kind}] ${item.detail}`);
    lines.push("");
  }
  lines.push("Do not publish this environment. Provision isolated development");
  lines.push("resources, declare them under [env.dev], and re-run this guard.");
  return lines.join("\n");
}

export function evaluateGatewayDevEnvironment(toml, environmentName = "dev") {
  const devConfig = resolveEnvironmentConfig(toml, environmentName);
  const prodConfig = resolveEnvironmentConfig(toml, "prod");
  if (!devConfig) {
    return {
      missing: [{ kind: "env", detail: `no [env.${environmentName}] block` }],
      leaks: [],
      hazards: findBareDeployHazard(toml),
    };
  }
  return {
    missing: findMissingRequirements(devConfig, environmentName),
    leaks: findProductionLeaks(devConfig, prodConfig),
    hazards: findBareDeployHazard(toml),
  };
}

function argumentValue(argv, name) {
  const index = argv.indexOf(name);
  return index === -1 ? undefined : argv[index + 1];
}

function main() {
  const argv = process.argv.slice(2);
  const root = path.resolve(argumentValue(argv, "--root") ?? process.cwd());
  const environmentName = argumentValue(argv, "--environment") ?? "dev";
  const toml = readFileSync(path.join(root, GATEWAY_WRANGLER_PATH), "utf8");

  const result = evaluateGatewayDevEnvironment(toml, environmentName);
  console.log(formatReport(environmentName, result));

  const failed = result.missing.length + result.leaks.length + result.hazards.length > 0;
  if (failed) process.exitCode = 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main();
}
