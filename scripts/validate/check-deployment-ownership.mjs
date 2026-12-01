#!/usr/bin/env node
/**
 * Deployment ownership: one central Platform, frontends on any compatible tool.
 *
 * config/deployments/deployment-ownership.json declares every deployable unit,
 * its tier, and every mechanism that can deploy it. This check keeps that
 * declaration true to the repository: the release registry, vercel.json, the
 * Workers Builds inventory, Wrangler configs, apps and publishing workflows.
 *
 * Rules:
 * - Platform units are deployed only by the central governed release path:
 *   exactly one primary for production, never a frontend tool, and never an
 *   automatic push publisher unless it is retired.
 * - Frontends (workbench, control-app, site, transport) may be deployed by any
 *   declared frontend tool, with at most one automatic deployer per platform
 *   and environment.
 * - Every Wrangler config, app and publishing workflow has a declared owner,
 *   and every declared path, job and target still exists.
 *
 * Repository files only: dashboard and tool settings stay declared, not verified.
 */

import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

import { publishesDeployment } from "./check-deployment-policy.mjs";

export const MANIFEST = "config/deployments/deployment-ownership.json";
export const SCHEMA = "spineworkspace/deployment-ownership/v1";
export const TIERS = new Set(["platform", "workbench", "control-app", "site", "transport"]);
export const STATUSES = new Set([
  "primary",
  "fallback",
  "bootstrap",
  "active",
  "legacy",
  "retired",
  "declared",
]);
export const TRIGGERS = new Set(["push", "manual", "publish"]);
export const ENVIRONMENTS = new Set(["preview", "test", "development", "production"]);
export const TOOL_STATUSES = new Set(["in-use", "allowed"]);

// Statuses a platform unit accepts: the central release path and its history.
const PLATFORM_STATUSES = new Set(["primary", "fallback", "bootstrap", "legacy", "retired"]);
const WRANGLER_CONFIG = /(^|\/)wrangler(\.[A-Za-z0-9_-]+)?\.(toml|json|jsonc)$/;
// Mirrors pnpm-workspace.yaml exclusions; docs/ holds reference copies only.
const NOT_DEPLOYABLE = [
  /^docs\//,
  /-backup-/,
  /^apps\/web\.old\//,
  /^apps\/web-frontend-reference\//,
];

const repositoryRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");

const nonEmpty = (value) => typeof value === "string" && value.trim().length > 0;
const list = (items) => items.join(", ");

export function validateOwnership(manifest, repo) {
  const errors = [];
  const warnings = [];
  const fail = (message) => errors.push(message);

  if (manifest?.schema !== SCHEMA) fail(`unsupported schema: expected ${SCHEMA}`);
  if (manifest?.repository !== "SpineInnovTech/spineworkspace-live")
    fail("unexpected source repository");

  const checkEvidence = (owner, reference) => {
    if (!nonEmpty(reference)) return fail(`${owner}: empty evidence reference`);
    const [file, anchor] = reference.split("#");
    if (!repo.exists(file)) return fail(`${owner}: evidence ${file} does not exist`);
    const job = anchor?.match(/^jobs\.(.+)$/)?.[1];
    if (file === ".circleci/config.yml" && job && !repo.circleJobs.has(job))
      fail(`${owner}: CircleCI job ${job} does not exist`);
  };

  // The shared gate runs for every unit, whichever tool deploys it.
  const gate = manifest?.sharedGate;
  if (!nonEmpty(gate?.authority) || !Array.isArray(gate?.mirrors))
    fail("sharedGate needs an authority and mirrors");
  else
    for (const reference of [gate.authority, ...gate.mirrors])
      checkEvidence("sharedGate", reference);

  const tools = new Map();
  for (const tool of manifest?.frontendTools ?? []) {
    if (!nonEmpty(tool?.id)) {
      fail("frontend tool without id");
      continue;
    }
    if (tools.has(tool.id)) fail(`duplicate frontend tool: ${tool.id}`);
    if (!TOOL_STATUSES.has(tool.status)) fail(`${tool.id}: unknown tool status ${tool.status}`);
    tools.set(tool.id, tool);
  }

  const units = new Map();
  for (const unit of manifest?.units ?? []) {
    if (!nonEmpty(unit?.id)) {
      fail("unit without id");
      continue;
    }
    if (units.has(unit.id)) fail(`duplicate unit: ${unit.id}`);
    units.set(unit.id, unit);
    if (!TIERS.has(unit.tier)) fail(`${unit.id}: unknown tier ${unit.tier}`);
    if (unit.external) {
      if (unit.tier === "platform")
        fail(
          `${unit.id}: the Platform stays central; an external unit cannot be in the platform tier`
        );
      if (!nonEmpty(unit.source)) fail(`${unit.id}: an external unit must name its source`);
      continue;
    }
    if (!nonEmpty(unit.path) || !repo.exists(unit.path))
      fail(`${unit.id}: path ${unit.path} does not exist`);
    if (unit.config !== undefined && !repo.exists(unit.config))
      fail(`${unit.id}: config ${unit.config} does not exist`);
  }

  const releaseTargets = new Map(repo.releaseTargets.map((target) => [target.name, target]));
  const deployers = new Map();
  for (const deployer of manifest?.deployers ?? []) {
    if (!nonEmpty(deployer?.id)) {
      fail("deployer without id");
      continue;
    }
    const id = deployer.id;
    if (deployers.has(id)) fail(`duplicate deployer: ${id}`);
    if (!nonEmpty(deployer.platform)) fail(`${id}: platform required`);
    if (!TRIGGERS.has(deployer.trigger)) fail(`${id}: unknown trigger ${deployer.trigger}`);
    if (!STATUSES.has(deployer.status)) fail(`${id}: unknown status ${deployer.status}`);
    if (deployer.tool !== undefined && !tools.has(deployer.tool))
      fail(`${id}: tool ${deployer.tool} is not a declared frontend tool`);
    if (!Array.isArray(deployer.evidence) || deployer.evidence.length === 0)
      fail(`${id}: evidence required`);
    else for (const reference of deployer.evidence) checkEvidence(id, reference);

    const environments = Array.isArray(deployer.environments) ? deployer.environments : [];
    for (const environment of environments)
      if (!ENVIRONMENTS.has(environment)) fail(`${id}: unknown environment ${environment}`);

    const targets =
      deployer.targets === "release-registry" ? [...releaseTargets.keys()] : deployer.targets;
    if (!Array.isArray(targets)) {
      fail(`${id}: targets must be a list or "release-registry"`);
      continue;
    }
    if (deployer.status !== "retired" && (targets.length === 0 || environments.length === 0))
      fail(`${id}: an unretired deployer needs targets and environments`);
    for (const target of targets)
      if (!units.has(target)) fail(`${id}: target ${target} is not a declared unit`);
    deployers.set(id, { ...deployer, environments, targetList: targets });
  }

  // Release registry ⇄ units.
  for (const [name, target] of releaseTargets) {
    const unit = units.get(name);
    if (!unit) {
      fail(`release target ${name} has no unit`);
      continue;
    }
    if (!unit.releaseTarget) fail(`${name}: registered release target must set releaseTarget`);
    if (unit.config !== target.config)
      fail(`${name}: unit config ${unit.config} differs from release config ${target.config}`);
  }
  for (const unit of units.values())
    if (unit.releaseTarget && !releaseTargets.has(unit.id))
      fail(
        `${unit.id}: releaseTarget is set but scripts/release/circleci-release-plan.mjs does not register it`
      );

  // Root Vercel project ⇄ vercel.json.
  const filter = repo.vercel?.git?.deploymentEnabled ?? {};
  const services = Object.values(repo.vercel?.services ?? {});
  const rootProject = [...deployers.values()].filter(
    (deployer) => deployer.vercelConfig === "vercel.json"
  );
  if (rootProject.length !== 1) fail("exactly one deployer must own the root vercel.json project");
  else {
    const vercel = rootProject[0];
    const enabled = Object.keys(filter)
      .filter((branch) => branch !== "**" && filter[branch] === true)
      .sort();
    const declared = Object.keys(vercel.branches ?? {}).sort();
    if (filter["**"] !== false || JSON.stringify(enabled) !== JSON.stringify(declared))
      fail(
        `${vercel.id}: branches [${list(declared)}] differ from vercel.json git.deploymentEnabled [${list(enabled)}]`
      );
    for (const environment of Object.values(vercel.branches ?? {}))
      if (!vercel.environments.includes(environment))
        fail(`${vercel.id}: branch environment ${environment} is not listed`);
    for (const service of services) {
      const unit = [...units.values()].find((candidate) => candidate.path === service.root);
      if (!unit) fail(`vercel.json service rooted at ${service.root} has no unit`);
      else if (!vercel.targetList.includes(unit.id))
        fail(`${vercel.id}: missing target ${unit.id} deployed by vercel.json`);
    }
    for (const target of vercel.targetList)
      if (!services.some((service) => service.root === units.get(target)?.path))
        fail(
          `${vercel.id}: targets ${target}, but vercel.json has no service rooted at ${units.get(target)?.path}`
        );
  }

  // Workers Builds inventory ⇄ its deployer.
  const bindings = repo.workersBuilds?.bindings ?? [];
  const buildsReference = "config/deployments/cloudflare-workers-builds.json";
  const builds = [...deployers.values()].find((deployer) =>
    (deployer.evidence ?? []).some((reference) => reference.split("#")[0] === buildsReference)
  );
  if (bindings.length > 0 && !builds)
    fail(`${buildsReference} lists bindings but no deployer declares them`);
  for (const binding of builds ? bindings : [])
    if (!builds.targetList.includes(binding.service))
      fail(`${builds.id}: missing Workers Builds service ${binding.service}`);

  // Every Wrangler config has exactly one owner.
  const configOwners = new Map();
  for (const unit of units.values()) if (unit.config) configOwners.set(unit.config, unit.id);
  for (const entry of manifest?.unmanaged?.wranglerConfigs ?? []) {
    if (!nonEmpty(entry?.config) || !nonEmpty(entry?.reason)) {
      fail("unmanaged Wrangler entry needs config and reason");
      continue;
    }
    if (configOwners.has(entry.config))
      fail(`${entry.config}: listed as unmanaged but owned by ${configOwners.get(entry.config)}`);
    else if (!repo.wranglerConfigs.includes(entry.config))
      fail(`${entry.config}: unmanaged entry for a Wrangler config that is not in the repository`);
    configOwners.set(entry.config, "unmanaged");
  }
  for (const config of repo.wranglerConfigs)
    if (!configOwners.has(config))
      fail(
        `${config}: Wrangler config has no owner; add a unit or an unmanaged entry with a reason`
      );

  // Every app has exactly one owner.
  const appOwners = new Set(
    [...units.values()].filter((unit) => !unit.external).map((unit) => unit.path)
  );
  for (const entry of manifest?.unmanaged?.apps ?? []) {
    if (!nonEmpty(entry?.path) || !nonEmpty(entry?.reason)) {
      fail("unmanaged app entry needs path and reason");
      continue;
    }
    if (appOwners.has(entry.path)) fail(`${entry.path}: listed as unmanaged but owned by a unit`);
    else if (!repo.apps.includes(entry.path))
      fail(`${entry.path}: unmanaged entry for an app that is not in the repository`);
    appOwners.add(entry.path);
  }
  for (const app of repo.apps)
    if (!appOwners.has(app))
      fail(`${app}: app has no owner; add a unit or an unmanaged entry with a reason`);

  // Every workflow that can publish is a declared deployer.
  const declaredWorkflows = new Set(
    [...deployers.values()].flatMap((deployer) =>
      (deployer.evidence ?? [])
        .map((reference) => reference.split("#")[0])
        .filter((file) => file.startsWith(".github/workflows/"))
    )
  );
  for (const workflow of repo.workflows)
    if (workflow.publishes && !declaredWorkflows.has(workflow.file))
      fail(`${workflow.file} can publish, but no deployer declares it`);

  // Lanes: one unit on one platform in one environment.
  const lanes = new Map();
  for (const deployer of deployers.values())
    for (const target of deployer.targetList)
      for (const environment of deployer.environments) {
        const key = `${target}|${deployer.platform}|${environment}`;
        if (!lanes.has(key)) lanes.set(key, []);
        lanes.get(key).push(deployer);
      }

  for (const [key, laneDeployers] of lanes) {
    const [target, platform, environment] = key.split("|");
    const label = `${target} on ${platform}/${environment}`;
    if (units.get(target)?.tier === "platform") {
      for (const deployer of laneDeployers) {
        if (deployer.tool)
          fail(
            `${deployer.id}: the Platform stays central; frontend tool ${deployer.tool} cannot deploy ${target}`
          );
        else if (!PLATFORM_STATUSES.has(deployer.status))
          fail(
            `${deployer.id}: ${target} accepts only the central release path (primary, fallback, bootstrap, legacy or retired)`
          );
        const prodBindings = bindings.filter((binding) => binding.environment === "prod");
        const isGatedWorkersBuilds =
          deployer.id === "cloudflare-workers-builds" &&
          deployer.platform === "cloudflare" &&
          prodBindings.length > 0 &&
          prodBindings.every((binding) => /\bupload\b/.test(binding.deployCommand ?? ""));
        if (deployer.trigger === "push" && deployer.status !== "retired" && !isGatedWorkersBuilds)
          fail(`${deployer.id}: ${target} cannot be published automatically on push`);
      }
      const primaries = laneDeployers.filter((deployer) => deployer.status === "primary");
      if (environment === "production" && primaries.length !== 1)
        fail(`${label}: needs exactly one primary deployer, found ${primaries.length}`);
    }
    const automatic = laneDeployers.filter(
      (deployer) => deployer.trigger === "push" && deployer.status !== "retired"
    );
    if (automatic.length > 1)
      fail(
        `${label}: ${automatic.length} automatic deployers (${list(automatic.map((deployer) => deployer.id))}); keep one`
      );
    const primaries = laneDeployers.filter((deployer) => deployer.status === "primary");
    if (primaries.length > 1)
      fail(
        `${label}: ${primaries.length} primary deployers (${list(primaries.map((deployer) => deployer.id))})`
      );
  }

  // Open items: valid today, but not settled.
  for (const deployer of deployers.values()) {
    const where = deployer.evidence?.[0];
    if (deployer.status === "legacy")
      warnings.push(
        `${deployer.id} (${where}) is legacy but can still publish ${list(deployer.targetList)} to ${list(deployer.environments)}; retire it or record why it stays.`
      );
    if (deployer.status === "retired" && deployer.configured === "dashboard")
      warnings.push(
        `${deployer.id} is retired in source; confirm on ${deployer.platform} that its connections are disconnected.`
      );
    if (deployer.status === "declared")
      warnings.push(
        `${deployer.id} is declared from ${where}; its live ${deployer.platform} settings are not verified.`
      );
  }
  for (const unit of units.values()) {
    const platforms = new Set();
    for (const deployer of deployers.values())
      if (
        deployer.targetList.includes(unit.id) &&
        deployer.environments.includes("production") &&
        !["legacy", "retired"].includes(deployer.status)
      )
        platforms.add(deployer.platform);
    if (platforms.size > 1)
      warnings.push(
        `${unit.id} is deployed to production on ${list([...platforms].sort())}; keep custom-domain ownership with one platform.`
      );
  }

  const tiers = [...units.values()].reduce(
    (count, unit) => {
      count[unit.tier === "platform" ? "platform" : "frontend"] += 1;
      return count;
    },
    { platform: 0, frontend: 0 }
  );
  return {
    errors,
    warnings,
    summary: {
      units: units.size,
      platformUnits: tiers.platform,
      frontendUnits: tiers.frontend,
      deployers: deployers.size,
      unmanagedWranglerConfigs: manifest?.unmanaged?.wranglerConfigs?.length ?? 0,
      unmanagedApps: manifest?.unmanaged?.apps?.length ?? 0,
    },
  };
}

function trackedFiles(root) {
  try {
    return execFileSync("git", ["ls-files", "-z", "--cached", "--others", "--exclude-standard"], {
      cwd: root,
      encoding: "utf8",
      maxBuffer: 64 * 1024 * 1024,
      stdio: ["ignore", "pipe", "ignore"],
    })
      .split("\0")
      .filter(Boolean);
  } catch {
    const files = [];
    const skip = new Set([
      ".git",
      "node_modules",
      ".pnpm-store",
      ".next",
      ".open-next",
      ".wrangler",
      ".turbo",
      "dist",
    ]);
    const walk = (directory) => {
      for (const entry of readdirSync(path.join(root, directory), { withFileTypes: true })) {
        if (skip.has(entry.name)) continue;
        const relative = directory ? `${directory}/${entry.name}` : entry.name;
        if (entry.isDirectory()) walk(relative);
        else files.push(relative);
      }
    };
    walk("");
    return files;
  }
}

export async function loadRepository(root = repositoryRoot) {
  const files = [...new Set(trackedFiles(root))];
  const known = new Set(files);
  for (const file of files) {
    for (let index = file.indexOf("/"); index !== -1; index = file.indexOf("/", index + 1))
      known.add(file.slice(0, index));
  }
  const read = (relative) => readFileSync(path.join(root, relative), "utf8");
  const { SERVICES, releaseTarget } = await import("../release/circleci-release-plan.mjs");
  const { parse } = await import("yaml");
  return {
    releaseTargets: SERVICES.map((name) => ({ name, config: releaseTarget(name).config })),
    vercel: JSON.parse(read("vercel.json")),
    workersBuilds: JSON.parse(read("config/deployments/cloudflare-workers-builds.json")),
    circleJobs: new Set(Object.keys(parse(read(".circleci/config.yml"))?.jobs ?? {})),
    workflows: files
      .filter((file) => /^\.github\/workflows\/[^/]+\.ya?ml$/.test(file))
      .sort()
      .map((file) => ({ file, publishes: publishesDeployment(read(file)) })),
    wranglerConfigs: files
      .filter(
        (file) =>
          WRANGLER_CONFIG.test(file) && !NOT_DEPLOYABLE.some((pattern) => pattern.test(file))
      )
      .sort(),
    apps: [
      ...new Set(
        files.map((file) => file.match(/^(apps\/[^/]+)\/package\.json$/)?.[1]).filter(Boolean)
      ),
    ].sort(),
    exists: (relative) => known.has(relative),
  };
}

async function main() {
  const manifest = JSON.parse(readFileSync(path.join(repositoryRoot, MANIFEST), "utf8"));
  const { errors, warnings, summary } = validateOwnership(manifest, await loadRepository());
  if (errors.length > 0) {
    console.error("Deployment ownership failed:");
    for (const error of errors) console.error(`- ${error}`);
    console.error(`\nUpdate ${MANIFEST}; see docs/operations/deployment-ownership.md.`);
    process.exitCode = 1;
    return;
  }
  console.log(
    `Deployment ownership passed: ${summary.units} units (${summary.platformUnits} platform, ${summary.frontendUnits} frontend), ` +
      `${summary.deployers} deployers, ${summary.unmanagedWranglerConfigs} unmanaged Wrangler configs, ${summary.unmanagedApps} unmanaged apps.`
  );
  if (warnings.length > 0) {
    console.log(`Open items (${warnings.length}; not failures):`);
    for (const warning of warnings) console.log(`- ${warning}`);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await main();
}
