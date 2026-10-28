#!/usr/bin/env node
// Release selection is based on the *last successful production release*, not
// on the preceding day's commit. An unpromoted failed release stays queued.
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
  "gateway",
];
export const SERVICES = [...BACKEND_SERVICES, "marketing", "web"];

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
  if (BACKEND_SERVICES.includes(target)) {
    return { type: "backend", config: `services/${target}/wrangler.toml` };
  }
  if (target === "web" || target === "marketing") {
    return { type: "frontend", config: `apps/${target}/wrangler.jsonc` };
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
    const lane = config?.env?.[environment];
    if (!record(lane)) {
      errors.push(`${target}: missing explicit env.${environment}`);
      continue;
    }
    if (!text(lane.name))
      errors.push(`${target}: missing explicit env.${environment}.name`);
    else if (environment === "test" && !lane.name.endsWith("-test"))
      errors.push(`${target}: TEST Worker must end in -test`);
    else if (environment === "prod" && lane.name.endsWith("-test"))
      errors.push(`${target}: production Worker cannot be a TEST Worker`);
    else if (environment === "prod" && /-(dev|staging)$/.test(lane.name))
      errors.push(`${target}: production Worker cannot be a development Worker`);
    if (!text(Object.hasOwn(lane, "main") ? lane.main : config.main))
      errors.push(`${target}: missing Worker entry point`);
    const other = config?.env?.[environment === "test" ? "prod" : "test"];
    if (text(lane.name) && lane.name === other?.name)
      errors.push(`${target}: TEST and production share a Worker identity`);
    if (environment === "prod" && text(lane.name) && lane.name === config?.env?.dev?.name)
      errors.push(`${target}: dev and production share a Worker identity`);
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
    if (name.startsWith("apps/web/")) {
      targets.add("web");
      continue;
    }
    if (name.startsWith("apps/marketing/")) {
      targets.add("marketing");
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

function latestProductionTag() {
  // UTC timestamps in immutable tag names make lexical descending order stable.
  const tags = git("tag", "--list", "spine-prod-*", "--sort=-refname")
    .split("\n")
    .filter(Boolean);
  if (!tags.length) {
    throw new Error(
      "Missing production baseline tag. Bootstrap an approved tag matching LIVE production before enabling the schedule.",
    );
  }
  return tags[0];
}

function main() {
  const outputIndex = process.argv.indexOf("--output");
  const output =
    outputIndex >= 0 ? process.argv[outputIndex + 1] : "release-plan.json";
  if (!output) throw new Error("--output requires a file path");
  const mode = process.env.RELEASE_MODE || "daily";
  const sha = requireCommitSha(git("rev-parse", "HEAD"));
  const branch = process.env.CIRCLE_BRANCH || git("branch", "--show-current");
  if (branch !== "main")
    throw new Error(`Production release requires main; got ${branch}`);
  if (
    process.env.CIRCLE_SHA1 &&
    sha !== requireCommitSha(process.env.CIRCLE_SHA1)
  ) {
    throw new Error("CircleCI pipeline SHA differs from checked-out HEAD");
  }

  let baseline = null;
  let tag = null;
  let files = [];
  let targets;
  if (mode === "hotfix") {
    const target = process.env.RELEASE_SERVICE || "";
    if (!SERVICES.includes(target))
      throw new Error(`Unsupported hotfix service: ${target}`);
    if (!process.env.RELEASE_REASON?.trim())
      throw new Error("Hotfix requires an incident/change reason");
    targets = [target];
  } else if (mode === "daily") {
    tag = latestProductionTag();
    baseline = requireCommitSha(git("rev-list", "-n", "1", tag));
    git("merge-base", "--is-ancestor", baseline, sha);
    files = git(
      "diff",
      "--name-only",
      "--diff-filter=ACDMRTUXB",
      `${baseline}..${sha}`,
    )
      .split("\n")
      .filter(Boolean);
    targets = selectTargets(files);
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
    baseline,
    baselineTag: tag,
    services: targets,
    changedFileCount: files.length,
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
