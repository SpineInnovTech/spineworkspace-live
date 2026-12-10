#!/usr/bin/env node
// On-demand releases select an explicit reviewed service set. Partial releases
// never invent or advance a whole-fleet production baseline.
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { experimental_readRawConfig } from "wrangler";

export const BACKEND_SERVICES = [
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
];
import { FRONTEND_TARGETS } from "./frontend-targets.mjs";

export const SERVICES = [
  ...BACKEND_SERVICES,
  "marketing",
  "web",
  "platform",
  "admin",
  "agentic-home",
  "spine-fabric",
  "docs",
];

// platform.spineworkspace.com is served by the Lovable Platform console (ADR-2026-11-26-02). apps/platform deploys to
// the same Worker, so releasing it would overwrite the live console. It stays frozen until it is retired.
// Superseded by ADR-2026-12-05-01: `apps/platform` is the canonical Console and a release target. The freeze that lived
// here blocked the canonical implementation from ever being built. Production hostname ownership is a separate, gated
// transfer — it is not expressed as a code-level refusal to release.
export const FROZEN_RELEASE_TARGETS = Object.freeze({});

// A binding to a newly introduced named entrypoint cannot be uploaded until
// its provider is live. These edges order the explicitly reviewed batch only;
// they never silently add another production target to a partial release.
export const RELEASE_DEPENDENCIES = Object.freeze({
  "mcp-connector": ["continuity"],
  "context-fetch": ["pipeline"],
  web: ["pipeline", "gateway"],
  marketing: ["web"],
  // The Console reads Gateway contracts; it never ships its own identity or data plane.
  platform: ["gateway"],
  gateway: ["connector", "tenants", "schema-ai"],
  connector: ["loader"],
});

export function releaseDeploymentTargets(targets) {
  const selected = new Set(targets);
  if (selected.size !== targets.length || targets.some(target => !SERVICES.includes(target)))
    throw new Error("Expected distinct registered release targets");
  const ordered = [], visiting = new Set(), visited = new Set();
  const visit = target => {
    if (!selected.has(target) || visited.has(target)) return;
    if (visiting.has(target)) throw new Error("Release dependency cycle");
    visiting.add(target);
    for (const dependency of RELEASE_DEPENDENCIES[target] || []) visit(dependency);
    visiting.delete(target);
    visited.add(target);
    ordered.push(target);
  };
  for (const target of [...BACKEND_SERVICES, "web", "marketing", "platform"]) visit(target);
  return ordered;
}

// Foundational changes still rebuild consumers, but now include the changed
// authority itself. Independently deployed Workers cannot map only to consumers.
export const FOUNDATIONAL_FABRIC_SERVICES = new Set([
  "spine",
  "govern",
  "signals",
]);

// This directory contains test/typecheck tooling, not a deployed service.
export const INTERNAL_SERVICES = new Set(["conformance"]);

export function releaseTarget(target) {
  if (FROZEN_RELEASE_TARGETS[target]) throw new Error(FROZEN_RELEASE_TARGETS[target]);
  if (BACKEND_SERVICES.includes(target)) {
    return { type: "backend", config: `services/${target}/wrangler.toml` };
  }
  if (target in FRONTEND_TARGETS) {
    return { type: "frontend", config: `${FRONTEND_TARGETS[target].app}/wrangler.jsonc` };
  }
  throw new Error(`Unsupported release target: ${target}`);
}

export function readReleaseTargetConfigs(targets, root = process.cwd()) {
  return Object.fromEntries(
    targets.map((target) => [
      target,
      experimental_readRawConfig({
        config: resolve(root, releaseTarget(target).config),
      }).rawConfig,
    ]),
  );
}

export function releaseEnvironment(target, environment) {
  if (!["test", "prod"].includes(environment)) throw new Error("Expected test or prod environment");
  if (target === "mcp-gateway") return environment === "prod" ? "production" : "staging";
  if (target === "tenants" && environment === "prod") return "production";
  return environment;
}

export function validateReleaseTargetConfigs(configs, environment) {
  if (!["test", "prod"].includes(environment))
    return ["Expected test or prod environment"];
  const errors = [];
  const record = (value) =>
    Boolean(value) && typeof value === "object" && !Array.isArray(value);
  const text = (value) => typeof value === "string" && value.trim().length > 0;
  for (const [target, config] of Object.entries(configs)) {
    if (!SERVICES.includes(target)) {
      errors.push(`${target}: unsupported release target`);
      continue;
    }
    // The existing public MCP gateway uses env.production/env.staging,
    // distinct from the internal mcp-pool and the services/* env.prod family.
    const laneKey = releaseEnvironment(target, environment);
    const lane = config?.env?.[laneKey];
    if (!record(lane)) {
      errors.push(`${target}: missing explicit env.${laneKey}`);
      continue;
    }
    if (!text(lane.name))
      errors.push(`${target}: missing explicit env.${laneKey}.name`);
    else if (environment === "test" && !lane.name.endsWith(target === "mcp-gateway" ? "-staging" : "-test"))
      errors.push(`${target}: TEST Worker must end in ${target === "mcp-gateway" ? "-staging" : "-test"}`);
    else if (environment === "prod" && lane.name.endsWith("-test"))
      errors.push(`${target}: production Worker cannot be a TEST Worker`);
    else if (environment === "prod" && /-(dev|staging)$/.test(lane.name))
      errors.push(`${target}: production Worker cannot be a development Worker`);
    if (!text(Object.hasOwn(lane, "main") ? lane.main : config.main))
      errors.push(`${target}: missing Worker entry point`);
    const other = config?.env?.[releaseEnvironment(target, environment === "test" ? "prod" : "test")];
    if (text(lane.name) && lane.name === other?.name)
      errors.push(`${target}: TEST and production share a Worker identity`);
    if (environment === "prod" && text(lane.name) && lane.name === config?.env?.[target === "mcp-gateway" ? "development" : "dev"]?.name)
      errors.push(`${target}: dev and production share a Worker identity`);
    if (target === "mcp-gateway" && environment === "prod") {
      if (!text(lane.vars?.NEON_AUTH_URL)) errors.push("mcp-gateway: missing production Neon Auth issuer");
      const db = lane.d1_databases?.find(binding => binding.binding === "DB");
      if (!/^[a-f0-9-]{36}$/.test(db?.database_id ?? ""))
        errors.push("mcp-gateway: missing production D1 membership binding");
    }
    if (target === "gateway") {
      const hyperdrive = lane.hyperdrive?.find(binding => binding.binding === "HYPERDRIVE");
      if (!/^[0-9a-f]{32}$/.test(hyperdrive?.id ?? "") ||
          lane.vars?.CANONICAL_REGISTRATION_TARGET !== `hyperdrive:${hyperdrive.id}:platform.tenants:v1`) {
        errors.push(`gateway: canonical registration target must match env.${environment} Hyperdrive binding and tenant schema`);
      }
    }
  }
  return errors;
}

const CONSERVATIVE_SHARED_PREFIXES = [
  "packages/",
  "config/",
  "scripts/",
  ".circleci/",
];
const CONSERVATIVE_SHARED_FILES = new Set([
  "package.json",
  "pnpm-lock.yaml",
  "pnpm-workspace.yaml",
  "turbo.json",
  ".npmrc",
  ".node-version",
]);

const GATEWAY_OPERATIONAL_MIGRATIONS = new Set([
  "sql-migrations/d1/031_managed_connection_intents.sql",
  "sql-migrations/d1/033_personal_hubspot_company_grants.sql",
  "sql-migrations/d1/036_connection_authorization_fail_closed.sql",
  "sql-migrations/d1/042_mcp_server_instances.sql",
  "sql-migrations/d1/043_mcp_resource_prompt_discovery.sql",
  "sql-migrations/d1/044_managed_connection_revocations.sql",
]);

export function selectTargets(changedPaths) {
  const paths = [
    ...new Set(changedPaths.map((name) => name.trim()).filter(Boolean)),
  ];
  const shared = paths.some((name) => {
    if (
      CONSERVATIVE_SHARED_FILES.has(name) ||
      CONSERVATIVE_SHARED_PREFIXES.some((prefix) => name.startsWith(prefix))
    ) {
      return true;
    }
    const match = name.match(/^services\/([^/]+)\//);
    return match && FOUNDATIONAL_FABRIC_SERVICES.has(match[1]);
  });

  const unmapped = paths.filter((name) => {
    if (GATEWAY_OPERATIONAL_MIGRATIONS.has(name)) return false;
    const match = name.match(/^services\/([^/]+)\//);
    if (!match) return false;
    const svc = match[1];
    return (
      !BACKEND_SERVICES.includes(svc) &&
      !FOUNDATIONAL_FABRIC_SERVICES.has(svc) &&
      (!INTERNAL_SERVICES.has(svc) ||
        /^services\/[^/]+\/wrangler\.(toml|jsonc?)$/.test(name))
    );
  });

  // Unknown changed backend services must not silently disappear from a release.
  if (unmapped.length) {
    throw new Error(
      `Unmapped service changes require release-inventory review: ${unmapped.join(", ")}`,
    );
  }

  if (shared) return [...SERVICES];

  const targets = new Set();
  for (const name of paths) {
    if (GATEWAY_OPERATIONAL_MIGRATIONS.has(name)) {
      targets.add("gateway");
      continue;
    }
    if (name.startsWith("apps/web/")) {
      targets.add("web");
      continue;
    }
    if (name.startsWith("apps/platform/")) {
      targets.add("platform");
      continue;
    }

    if (name.startsWith("apps/marketing/")) {
      targets.add("marketing");
      continue;
    }
    if (name.startsWith("apps/admin/")) {
      targets.add("admin");
      continue;
    }
    if (name.startsWith("apps/agentic-home/")) {
      targets.add("agentic-home");
      continue;
    }
    if (name.startsWith("apps/spine-fabric/")) {
      targets.add("spine-fabric");
      continue;
    }
    const match = name.match(/^services\/([^/]+)\//);
    if (match) {
      const svc = match[1];
      if (BACKEND_SERVICES.includes(svc)) {
        targets.add(svc);
      }
    }
  }

  return SERVICES.filter((s) => targets.has(s));
}

function git(...args) {
  return execFileSync("git", args, {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  }).trim();
}

export function requireCommitSha(sha) {
  if (!/^[0-9a-f]{40}$/.test(sha))
    throw new Error("Expected immutable, full commit SHA");
  return sha;
}

export function explicitReleaseTargets(value) {
  const targets = typeof value === "string" ? value.split(",").map(s => s.trim()) : [];
  const frozen = targets.find(s => FROZEN_RELEASE_TARGETS[s]);
  if (frozen) throw new Error(FROZEN_RELEASE_TARGETS[frozen]);
  if (!targets.length || targets.some(s => !SERVICES.includes(s)))
    throw new Error("release_services must list registered production services");
  if (new Set(targets).size !== targets.length) throw new Error("Duplicate release target");
  if (targets.includes("web") !== targets.includes("marketing"))
    throw new Error("Web and Marketing require a coordinated release");
  return releaseDeploymentTargets(targets);
}

export function releaseBuildTargets(targets) {
  // Build Marketing first among the frontends, independently of activation order.
  return [
    ...targets.filter(service => !["web", "marketing", "platform"].includes(service)),
    ...["marketing", "web", "platform"].filter(service => targets.includes(service)),
  ];
}

function main() {
  const outputIndex = process.argv.indexOf("--output");
  const output =
    outputIndex >= 0 ? process.argv[outputIndex + 1] : "release-plan.json";
  if (!output) throw new Error("--output requires a file path");
  const mode = process.env.RELEASE_MODE;
  const sha = requireCommitSha(git("rev-parse", "HEAD"));
  const branch = process.env.GITHUB_ACTIONS === "true" ? process.env.GITHUB_REF_NAME : process.env.CIRCLE_BRANCH || git("branch", "--show-current");
  if (branch !== "main")
    throw new Error(`Production release requires main; got ${branch}`);
  if (process.env.GITHUB_ACTIONS === "true" && sha !== requireCommitSha(process.env.GITHUB_SHA))
    throw new Error("GitHub Actions SHA differs from checked-out HEAD");
  if (
    process.env.CIRCLE_SHA1 &&
    sha !== requireCommitSha(process.env.CIRCLE_SHA1)
  ) {
    throw new Error("CircleCI pipeline SHA differs from checked-out HEAD");
  }

  let targets;
  if (mode === "hotfix") {
    const target = process.env.RELEASE_SERVICE || "";
    if (!SERVICES.includes(target))
      throw new Error(`Unsupported hotfix service: ${target}`);
    if (!process.env.RELEASE_REASON?.trim())
      throw new Error("Hotfix requires an incident/change reason");
    targets = [target];
  } else if (mode === "release") {
    targets = explicitReleaseTargets(process.env.RELEASE_SERVICES);
  } else {
    throw new Error(`Unsupported release mode: ${mode}`);
  }

  // Fail before writing an executable plan if a selected Worker lacks a named
  // lane. Production scripts consistently use --env prod; root/production
  // configuration is not a substitute for an explicit prod declaration.
  const configs = readReleaseTargetConfigs(targets);
  // Deployment environments are dev and prod. A removed TEST fleet is not a
  // production prerequisite; validate the environment this plan will mutate.
  const configErrors = validateReleaseTargetConfigs(configs, "prod");
  if (configErrors.length)
    throw new Error(
      `Release target configuration invalid:\n${configErrors.join("\n")}`,
    );

  const plan = {
    schema: "spineworkspace/release-plan/v1",
    mode,
    sha,
    baseline: null,
    baselineTag: null,
    services: targets,
    buildServices: releaseBuildTargets(targets),
    changedFileCount: null,
    createdAt: new Date().toISOString(),
  };
  writeFileSync(output, `${JSON.stringify(plan, null, 2)}\n`);
  process.stdout.write(`${JSON.stringify(plan)}\n`);
}

if (process.argv[1]?.endsWith("circleci-release-plan.mjs")) {
  try {
    main();
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
