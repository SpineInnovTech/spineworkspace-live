#!/usr/bin/env node
import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import ts from "typescript";
import { unstable_readConfig } from "wrangler";

export function validateAgentRegistryIngress(config, lane) {
  if (config.workers_dev === false && config.preview_urls === false && !config.route && !config.routes?.length) return [];
  return [`agent-registry/${lane}: must be service-binding-only (disable workers.dev, preview URLs and public routes)`];
}

export function circleCiConfigPresent(root) {
  return ["config.yml", "config.yaml", "deploy.yml", "rollback.yml", "cci-agent-setup.yml"]
    .some(file => existsSync(path.join(root, ".circleci", file)));
}

// OpenNext applications: built from apps/<name>, configured by apps/<name>/wrangler.jsonc.
const FRONTEND_WORKERS = new Set(["web", "marketing", "admin", "agentic-home", "spine-fabric", "docs"]);
const REGISTERED_SERVICES = [
  "spine",
  "govern",
  "signals",
  "pipeline",
  "connector",
  "mcp-connector",
  "loader",
  "connector-sync",
  "knowledge",
  "continuity",
  "intelligence",
  "iw-agent-runtime",
  "hermes",
  "workflow",
  "mcp-pool",
  "context-fetch",
  "projection",
  "schema-ai",
  "agent-registry",
  "task-management",
  "webhook-ingress",
  "marketplace-installation",
  "integration-management-mcp",
  "provider-management-mcp",
  "twin-orchestrator",
  "mcp-gateway",
  "tenants",
  "gateway",
  "marketing",
  "web",
  "agentic-home",
  "spine-fabric",
  "docs",
];

// Applications registered after the separate TEST Worker fleet was retired (AGENTS.md, founder deployment correction
// 2026-10-28: "do not recreate it"). They bind production only; a TEST binding for them would create a new TEST Worker.
// `admin` is absent: the Admin UI is not a Workers Builds release unit (release review 2026-12-08 removed its
// upload target, which collided with the Admin API Worker `spineworkspace-admin`).
const PRODUCTION_ONLY_SERVICES = new Set(["agentic-home", "spine-fabric", "docs"]);

export function validateBindings(manifest) {
  const errors = [];
  if (manifest.schema !== "spineworkspace/cloudflare-workers-builds/v1") errors.push("Unsupported native binding schema");
  if (manifest.repository !== "iworg/spineworkspace-live") errors.push("Unexpected repository binding");
  if (!Array.isArray(manifest.bindings) || !manifest.bindings.length) return [...errors, "No native build bindings"];
  const requiredBindings = new Set(
    REGISTERED_SERVICES.flatMap((service) =>
      PRODUCTION_ONLY_SERVICES.has(service) ? [`${service}/prod`] : [`${service}/test`, `${service}/prod`]
    )
  );
  const workers = new Set();
  for (const binding of manifest.bindings) {
    const { worker, service, environment, branch, rootDirectory, buildCommand, deployCommand, pathIncludes } = binding;
    const key = `${service}/${environment}`;
    if (PRODUCTION_ONLY_SERVICES.has(service) && environment === "test") {
      errors.push(`${worker}: the TEST Worker fleet was retired; do not register a new TEST binding`);
    }
    if (!requiredBindings.delete(key)) errors.push(`${worker}: duplicate or unsupported service/environment binding`);
    if (workers.has(worker)) errors.push(`Duplicate worker binding: ${worker}`);
    workers.add(worker);
    if (!REGISTERED_SERVICES.includes(service)) errors.push(`${worker}: unsupported service`);
    if (!["test", "prod"].includes(environment)) errors.push(`${worker}: explicit environment required`);
    if (branch !== (environment === "test" ? "dev" : "main")) errors.push(`${worker}: invalid build branch`);
    if (rootDirectory !== ".") errors.push(`${worker}: build must use repository root`);
    const isFrontend = FRONTEND_WORKERS.has(service);
    const expectedBuild = isFrontend
      ? `pnpm --filter @spineworkspace/${service} build:cf:${environment}`
      : `bash scripts/cloudflare-workers-build.sh ${service} ${environment} build`;
    const expectedDeploy = isFrontend
      ? `pnpm --filter @spineworkspace/${service} exec opennextjs-cloudflare ${environment === "prod" ? "upload" : "deploy"} --env ${environment}`
      : `bash scripts/cloudflare-workers-build.sh ${service} ${environment} ${environment === "prod" ? "upload" : "deploy"}`;
    if (buildCommand !== expectedBuild) errors.push(`${worker}: service-scoped build command required`);
    if (deployCommand !== expectedDeploy) errors.push(`${worker}: explicit TEST or inactive production command required`);
    for (const required of ["packages/**", "config/**", "pnpm-lock.yaml", "pnpm-workspace.yaml", "package.json", ".npmrc", ".node-version", "scripts/**"]) {
      if (!Array.isArray(pathIncludes) || !pathIncludes.includes(required)) errors.push(`${worker}: missing trigger ${required}`);
    }
    if (pathIncludes?.includes(".circleci/**")) errors.push(`${worker}: retired CircleCI trigger is not allowed`);
    const ownPath = isFrontend ? `apps/${service}/**` : `services/${service}/**`;
    if (!pathIncludes?.includes(ownPath)) errors.push(`${worker}: missing service trigger`);
  }
  for (const missing of requiredBindings) errors.push(`Missing native build binding: ${missing}`);
  return errors;
}

// One production Worker identity, one owning config. An OpenNext app may never declare the same
// identity as a service or another app: the Admin UI once targeted the live Admin API Worker
// `spineworkspace-admin` (services/admin), so an upload of the UI would have overwritten the API.
// Release review 2026-12-08 (P0): app and service identities must be distinct, and this gate
// fails the build rather than letting a deploy do the damage.
export function validateDistinctWorkerIdentities(root) {
  const errors = [];
  const owners = new Map(); // identity -> Set of declaring config files
  const claim = (identity, file) => {
    if (!identity) return;
    if (!owners.has(identity)) owners.set(identity, new Set());
    owners.get(identity).add(file);
  };
  // The production lane a deploy would target: env.prod / env.production, falling back to the
  // top-level name for configs that deploy without an explicit production environment.
  const productionIdentity = (config) =>
    config?.env?.prod?.name ?? config?.env?.production?.name ?? config?.name ?? null;

  for (const base of ["apps", "services"]) {
    const directory = path.join(root, base);
    if (!existsSync(directory)) continue;
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      for (const fileName of ["wrangler.jsonc", "wrangler.json", "wrangler.toml"]) {
        const relative = path.posix.join(base, entry.name, fileName);
        const absolute = path.join(root, relative);
        if (!existsSync(absolute)) continue;
        const source = readFileSync(absolute, "utf8");
        if (fileName.endsWith(".toml")) {
          const top = source.match(/^name\s*=\s*"([^"]+)"/m)?.[1] ?? null;
          let lane = null;
          for (const line of source.split("\n")) {
            const header = line.match(/^\[env\.([A-Za-z0-9_-]+)\]/);
            if (header) {
              lane = header[1];
              continue;
            }
            if (/^\[/.test(line)) {
              lane = null; // any other table (including [env.x.vars]) ends the lane
              continue;
            }
            const name = line.match(/^name\s*=\s*"([^"]+)"/);
            if (name && (lane === "prod" || lane === "production")) {
              claim(name[1], relative);
              lane = null;
            }
          }
          claim(top, relative);
        } else {
          const parsed = ts.parseConfigFileTextToJson(relative, source);
          if (parsed.error) {
            errors.push(`Invalid ${relative} Wrangler JSONC`);
            continue;
          }
          claim(productionIdentity(parsed.config), relative);
        }
      }
    }
  }

  for (const [identity, files] of [...owners].sort(([a], [b]) => a.localeCompare(b))) {
    if (files.size > 1) {
      errors.push(
        `Worker identity "${identity}" is declared by ${[...files].sort().join(" and ")}; ` +
          `app and service production identities must be distinct`,
      );
    }
  }
  return errors;
}

function checkRepository(root) {
  const manifest = JSON.parse(readFileSync(path.join(root, "config/deployments/cloudflare-workers-builds.json"), "utf8"));
  const errors = [...validateBindings(manifest), ...validateDistinctWorkerIdentities(root)];
  const pkg = JSON.parse(readFileSync(path.join(root, "package.json"), "utf8"));
  for (const frontend of FRONTEND_WORKERS) {
    const wranglerSource = readFileSync(path.join(root, `apps/${frontend}/wrangler.jsonc`), "utf8");
    for (const environment of ["test", "prod"]) {
      const definitions = [...wranglerSource.matchAll(new RegExp(`^ {4}"${environment}"\\s*:`, "gm"))];
      if (definitions.length !== 1) errors.push(`${frontend} Wrangler must define env.${environment} exactly once (found ${definitions.length})`);
    }
  }
  if (manifest.packageManager !== pkg.packageManager) errors.push("Native package-manager pin differs from repository");
  if (manifest.nodeVersion !== readFileSync(path.join(root, ".node-version"), "utf8").trim()) errors.push("Native Node version differs from repository");
  for (const binding of manifest.bindings) {
    let actual;
    if (FRONTEND_WORKERS.has(binding.service)) {
      const config = ts.parseConfigFileTextToJson(binding.service, readFileSync(path.join(root, `apps/${binding.service}/wrangler.jsonc`), "utf8"));
      if (config.error) errors.push(`Invalid ${binding.service} Wrangler JSONC`);
      actual = config.config?.env?.[binding.environment]?.name;
    } else {
      const source = readFileSync(path.join(root, `services/${binding.service}/wrangler.toml`), "utf8");
      const section = source.split(new RegExp(`^\\[env\\.${binding.environment}\\]\\s*$`, "m"))[1];
      const body = section?.split(/^\[env\.[^.\]]+\]\s*$/m)[0];
      actual = body?.match(/^name\s*=\s*"([^"]+)"/m)?.[1];
    }
    if (actual !== binding.worker) errors.push(`${binding.service}/${binding.environment}: worker name differs from explicit Wrangler environment`);
  }
  const registryConfig = path.join(root, "services/agent-registry/wrangler.toml");
  for (const env of [undefined, "dev", "test", "prod"]) {
    const config = unstable_readConfig({ config: registryConfig, env }, { hideWarnings: true });
    errors.push(...validateAgentRegistryIngress(config, env ?? "default"));
  }
  if (errors.length) {
    for (const error of errors) console.error(error);
    process.exitCode = 1;
  } else console.log(`Cloudflare build binding specification passed (${manifest.bindings.length} workers); live connection not checked.`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  checkRepository(path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".."));
}
