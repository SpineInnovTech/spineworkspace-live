#!/usr/bin/env node
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import ts from "typescript";

export function circleCiConfigPresent(root) {
  return ["config.yml", "config.yaml", "deploy.yml", "rollback.yml", "cci-agent-setup.yml"]
    .some(file => existsSync(path.join(root, ".circleci", file)));
}

export function validateBindings(manifest) {
  const errors = [];
  if (manifest.schema !== "spineworkspace/cloudflare-workers-builds/v1") errors.push("Unsupported native binding schema");
  if (manifest.repository !== "SpineInnovTech/spineworkspace-live") errors.push("Unexpected repository binding");
  if (!Array.isArray(manifest.bindings) || !manifest.bindings.length) return [...errors, "No native build bindings"];
  const requiredBindings = new Set(["gateway/dev", "gateway/prod", "context-fetch/prod", "pipeline/prod", "web/dev", "web/prod"]);
  const workers = new Set();
  for (const binding of manifest.bindings) {
    const { worker, service, environment, branch, rootDirectory, buildCommand, deployCommand, pathIncludes } = binding;
    const key = `${service}/${environment}`;
    if (!requiredBindings.delete(key)) errors.push(`${worker}: duplicate or unsupported service/environment binding`);
    if (workers.has(worker)) errors.push(`Duplicate worker binding: ${worker}`);
    workers.add(worker);
    if (!["gateway", "context-fetch", "pipeline", "web"].includes(service)) errors.push(`${worker}: unsupported service`);
    if (!["dev", "prod"].includes(environment)) errors.push(`${worker}: explicit environment required`);
    if (branch !== (environment === "dev" ? "dev" : "main")) errors.push(`${worker}: invalid build branch`);
    if (rootDirectory !== ".") errors.push(`${worker}: build must use repository root`);
    const expectedBuild = service === "web"
      ? `pnpm run test:workbench-recovery && ${environment === "dev" ? "pnpm --filter @spineworkspace/contracts build && " : ""}pnpm --filter @spineworkspace/web ${environment === "prod" ? "build:cf:prod" : "exec opennextjs-cloudflare build"}`
      : `bash scripts/cloudflare-workers-build.sh ${service} ${environment} build`;
    const expectedDeploy = service === "web"
      ? `pnpm --filter @spineworkspace/web exec ${environment === "prod" ? "wrangler deploy --env prod --dry-run" : "opennextjs-cloudflare deploy"}`
      : `bash scripts/cloudflare-workers-build.sh ${service} ${environment} ${environment === "prod" ? "upload" : "deploy"}`;
    if (buildCommand !== expectedBuild) errors.push(`${worker}: service-scoped build command required`);
    if (deployCommand !== expectedDeploy) errors.push(`${worker}: explicit dev or inactive production command required; frontend production is validate-only`);
    for (const required of ["packages/**", "config/**", "pnpm-lock.yaml", "pnpm-workspace.yaml", "package.json", ".npmrc", ".node-version", "scripts/**"]) {
      if (!Array.isArray(pathIncludes) || !pathIncludes.includes(required)) errors.push(`${worker}: missing trigger ${required}`);
    }
    if (pathIncludes?.includes(".circleci/**")) errors.push(`${worker}: retired CircleCI trigger is not allowed`);
    const ownPath = service === "web" ? "apps/web/**" : `services/${service}/**`;
    if (!pathIncludes?.includes(ownPath)) errors.push(`${worker}: missing service trigger`);
  }
  for (const missing of requiredBindings) errors.push(`Missing native build binding: ${missing}`);
  return errors;
}

function checkRepository(root) {
  const manifest = JSON.parse(readFileSync(path.join(root, "config/deployments/cloudflare-workers-builds.json"), "utf8"));
  const errors = validateBindings(manifest);
  const pkg = JSON.parse(readFileSync(path.join(root, "package.json"), "utf8"));
  const webWranglerSource = readFileSync(path.join(root, "apps/web/wrangler.jsonc"), "utf8");
  const productionDefinitions = [...webWranglerSource.matchAll(/^ {4}"prod"\s*:/gm)];
  if (productionDefinitions.length !== 1) errors.push("Web Wrangler must define env.prod exactly once");
  const parsedWeb = ts.parseConfigFileTextToJson("web", webWranglerSource);
  if (parsedWeb.error) errors.push("Invalid web Wrangler JSONC");
  if (!parsedWeb.config?.name?.endsWith("-dev")) errors.push("Web top-level configuration must own its dev Worker");
  if (!parsedWeb.config?.env?.prod?.name) errors.push("Web Wrangler must define env.prod");
  if (parsedWeb.config?.env?.test) errors.push("Retired web test environment must not be active");
  if (manifest.packageManager !== pkg.packageManager) errors.push("Native package-manager pin differs from repository");
  if (manifest.nodeVersion !== readFileSync(path.join(root, ".node-version"), "utf8").trim()) errors.push("Native Node version differs from repository");
  for (const binding of manifest.bindings) {
    let actual;
    if (binding.service === "web") {
      const config = ts.parseConfigFileTextToJson("web", readFileSync(path.join(root, "apps/web/wrangler.jsonc"), "utf8"));
      if (config.error) errors.push("Invalid web Wrangler JSONC");
      actual = binding.environment === "dev" ? config.config?.name : config.config?.env?.prod?.name;
    } else {
      const source = readFileSync(path.join(root, `services/${binding.service}/wrangler.toml`), "utf8");
      const section = source.split(new RegExp(`^\\[env\\.${binding.environment}\\]\\s*$`, "m"))[1];
      const body = section?.split(/^\[env\.[^.\]]+\]\s*$/m)[0];
      actual = body?.match(/^name\s*=\s*"([^"]+)"/m)?.[1];
    }
    if (actual !== binding.worker) errors.push(`${binding.service}/${binding.environment}: worker name differs from explicit Wrangler environment`);
  }
  if (errors.length) {
    for (const error of errors) console.error(error);
    process.exitCode = 1;
  } else console.log(`Cloudflare build binding specification passed (${manifest.bindings.length} workers); live connection not checked.`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  checkRepository(path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."));
}
