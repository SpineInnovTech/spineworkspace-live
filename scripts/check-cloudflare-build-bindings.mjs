#!/usr/bin/env node
import { existsSync, readFileSync, readdirSync } from "node:fs";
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
  if (manifest.repository !== "SpineInnovLabs/spineworkspace-live") errors.push("Unexpected repository binding");
  if (!Array.isArray(manifest.bindings) || !manifest.bindings.length) return [...errors, "No native build bindings"];
  const requiredBindings = new Set(["gateway/test", "gateway/prod", "context-fetch/test", "context-fetch/prod", "pipeline/test", "pipeline/prod", "web/test", "web/prod", "connector/test", "connector/prod", "mcp-connector/test"]);
  const workers = new Set();
  for (const binding of manifest.bindings) {
    const { worker, service, environment, branch, rootDirectory, buildCommand, deployCommand, pathIncludes } = binding;
    const key = `${service}/${environment}`;
    if (!requiredBindings.delete(key)) errors.push(`${worker}: duplicate or unsupported service/environment binding`);
    if (workers.has(worker)) errors.push(`Duplicate worker binding: ${worker}`);
    workers.add(worker);
    if (!["gateway", "context-fetch", "pipeline", "web", "connector", "mcp-connector"].includes(service)) errors.push(`${worker}: unsupported service`);
    if (!["test", "prod"].includes(environment)) errors.push(`${worker}: explicit environment required`);
    if (branch !== (environment === "test" ? "dev" : "main")) errors.push(`${worker}: invalid build branch`);
    if (rootDirectory !== ".") errors.push(`${worker}: build must use repository root`);
    const expectedBuild = service === "web"
      ? `pnpm --filter @spineworkspace/web build:cf:${environment}`
      : `bash scripts/cloudflare-workers-build.sh ${service} ${environment} build`;
    const expectedDeploy = service === "web"
      ? `pnpm --filter @spineworkspace/web exec opennextjs-cloudflare ${environment === "prod" ? "upload" : "deploy"} --env ${environment}`
      : `bash scripts/cloudflare-workers-build.sh ${service} ${environment} ${environment === "prod" ? "upload" : "deploy"}`;
    if (buildCommand !== expectedBuild) errors.push(`${worker}: service-scoped build command required`);
    if (deployCommand !== expectedDeploy) errors.push(`${worker}: explicit TEST or inactive production command required`);
    for (const required of ["pnpm-lock.yaml", "pnpm-workspace.yaml", "package.json", ".npmrc", ".node-version"]) {
      if (!Array.isArray(pathIncludes) || !pathIncludes.includes(required)) errors.push(`${worker}: missing trigger ${required}`);
    }
    if (pathIncludes?.some(input => ["packages/**", "config/**", "scripts/**", "packages/*", "config/*", "scripts/*", "*"].includes(input))) {
      errors.push(`${worker}: unrelated shared changes must not trigger every Worker`);
    }
    if (!pathIncludes?.some(input => /^packages\/[a-z0-9-]+\/\*$/.test(input))) {
      errors.push(`${worker}: missing scoped workspace dependency paths`);
    }
    if (worker.startsWith("integratewise-")) errors.push(`${worker}: legacy IntegrateWise Worker cannot join Spine Workspace builds`);
    if (binding.trigger !== "git_push_scoped_paths") errors.push(`${worker}: expected GitHub path-change events, not cron or all-push builds`);
    if (binding.runtimeTrigger !== "events_only") errors.push(`${worker}: runtime triggers must be event-driven`);
    if (pathIncludes?.includes(".circleci/**")) errors.push(`${worker}: retired CircleCI trigger is not allowed`);
    const ownPath = service === "web" ? "apps/web/*" : `services/${service}/*`;
    if (!pathIncludes?.includes(ownPath)) errors.push(`${worker}: missing service trigger`);
  }
  for (const missing of requiredBindings) errors.push(`Missing native build binding: ${missing}`);
  return errors;
}

// Include all transitive workspace packages, not every unrelated package.
export function workspaceDependencyPaths(root, service) {
  const byName = new Map();
  for (const parent of ["packages", "services", "apps"]) {
    const parentDir = path.join(root, parent);
    if (!existsSync(parentDir)) continue;
    for (const entry of readdirSync(parentDir, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      const rel = `${parent}/${entry.name}`;
      const manifest = path.join(root, rel, "package.json");
      if (!existsSync(manifest)) continue;
      const pkg = JSON.parse(readFileSync(manifest, "utf8"));
      if (pkg.name) byName.set(pkg.name, { dir: rel, pkg });
    }
  }
  const rootName = service === "web" ? "@spineworkspace/web" : `@spineworkspace/${service}`;
  const visited = new Set();
  const found = new Set();
  const pending = [rootName];
  while (pending.length) {
    const pkgName = pending.pop();
    if (visited.has(pkgName)) continue;
    visited.add(pkgName);
    const current = byName.get(pkgName);
    if (!current) {
      // An unresolved workspace dependency must never silently narrow watch paths.
      if (pkgName !== rootName) throw new Error(`Unresolved workspace package: ${pkgName}`);
      throw new Error(`Cannot locate package ${rootName}`);
    }
    if (current.dir.startsWith("packages/")) found.add(`${current.dir}/*`);
    for (const [dep, range] of Object.entries({
      ...current.pkg.dependencies,
      ...current.pkg.optionalDependencies,
      ...current.pkg.devDependencies,
    })) {
      if (dep.startsWith("@spineworkspace/") && (byName.has(dep) || String(range).startsWith("workspace:"))) {
        pending.push(dep);
      }
    }
  }
  return [...found].sort();
}

function checkRepository(root) {
  const manifest = JSON.parse(readFileSync(path.join(root, "config/deployments/cloudflare-workers-builds.json"), "utf8"));
  const errors = validateBindings(manifest);
  if (circleCiConfigPresent(root)) errors.push("CircleCI configuration is still active");
  for (const binding of manifest.bindings) {
    try {
      const declared = new Set(binding.pathIncludes ?? []);
      for (const dep of workspaceDependencyPaths(root, binding.service)) {
        if (!declared.has(dep)) errors.push(`${binding.worker}: missing transitive workspace dependency watch path ${dep}`);
      }
    } catch (error) {
      errors.push(`${binding.worker}: ${error.message}`);
    }
  }

  const pkg = JSON.parse(readFileSync(path.join(root, "package.json"), "utf8"));
  if (manifest.packageManager !== pkg.packageManager) errors.push("Native package-manager pin differs from repository");
  if (manifest.nodeVersion !== readFileSync(path.join(root, ".node-version"), "utf8").trim()) errors.push("Native Node version differs from repository");
  for (const binding of manifest.bindings) {
    let actual;
    if (binding.service === "web") {
      const config = ts.parseConfigFileTextToJson("web", readFileSync(path.join(root, "apps/web/wrangler.jsonc"), "utf8"));
      if (config.error) errors.push("Invalid web Wrangler JSONC");
      actual = config.config?.env?.[binding.environment]?.name;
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
