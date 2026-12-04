#!/usr/bin/env node
/**
 * Deploy marker wrapper (ADR-2026-11-26-02, decision 6; docs/operations/deploy-markers.md).
 *
 * Runs a `wrangler deploy` or `wrangler versions upload` command with the build and deployment markers added:
 *   --tag <12-character commit>
 *   --message "<commit> <runner>/<build id>"      (at most 100 characters)
 *   --var BUILD_COMMIT:<commit> --var BUILD_BRANCH:<branch> --var BUILD_ID:<id> --var BUILD_RUNNER:<runner>
 *
 * The same command works from Workers Builds, CircleCI, GitHub Actions, Bitbucket Pipelines or a clean local
 * checkout, so every deploy names its commit whichever runner ran it.
 *
 *   node scripts/release/deploy-marker.mjs [--allow-dirty] [--print] -- npx wrangler deploy -c services/x/wrangler.toml --env production
 */
import { execFileSync, spawnSync } from "node:child_process";
import { pathToFileURL } from "node:url";

const COMMIT = /^[0-9a-f]{40}$/;
const MESSAGE_LIMIT = 100;

function clean(value) {
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

function gitFacts(cwd = process.cwd()) {
  const run = (args) => {
    try {
      return execFileSync("git", args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
    } catch {
      return null;
    }
  };
  return {
    commit: run(["rev-parse", "HEAD"]),
    branch: run(["rev-parse", "--abbrev-ref", "HEAD"]),
    dirty: (run(["status", "--porcelain"]) ?? "") !== "",
  };
}

/** Resolve the commit, branch, build ID and runner, preferring the runner that is actually running. */
export function resolveBuildMarker(env = process.env, { git = gitFacts, allowDirty = false, now = Date.now } = {}) {
  let marker;
  if (env.WORKERS_CI === "1" || clean(env.WORKERS_CI_COMMIT_SHA)) {
    marker = { runner: "workers-builds", commit: clean(env.WORKERS_CI_COMMIT_SHA), branch: clean(env.WORKERS_CI_BRANCH), buildId: clean(env.WORKERS_CI_BUILD_UUID) };
  } else if (env.CIRCLECI === "true") {
    marker = { runner: "circleci", commit: clean(env.CIRCLE_SHA1), branch: clean(env.CIRCLE_BRANCH), buildId: clean(env.CIRCLE_WORKFLOW_JOB_ID) ?? clean(env.CIRCLE_BUILD_NUM) };
  } else if (env.GITHUB_ACTIONS === "true") {
    const run = clean(env.GITHUB_RUN_ID);
    marker = { runner: "github-actions", commit: clean(env.GITHUB_SHA), branch: clean(env.GITHUB_REF_NAME), buildId: run && `${run}-${clean(env.GITHUB_RUN_ATTEMPT) ?? "1"}` };
  } else if (clean(env.BITBUCKET_BUILD_NUMBER)) {
    marker = { runner: "bitbucket-pipelines", commit: clean(env.BITBUCKET_COMMIT), branch: clean(env.BITBUCKET_BRANCH), buildId: clean(env.BITBUCKET_BUILD_NUMBER) };
  } else {
    const facts = git();
    if (facts.dirty && !allowDirty)
      throw new Error("Refusing a local deploy from a dirty checkout: commit first, so the deploy names a real commit");
    marker = { runner: "local", commit: facts.commit, branch: facts.branch, buildId: `local-${now()}` };
  }
  if (!marker.commit || !COMMIT.test(marker.commit))
    throw new Error(`No valid 40-character commit from ${marker.runner}; a deploy must name the commit it was built from`);
  return { ...marker, shortCommit: marker.commit.slice(0, 12), branch: marker.branch ?? "unknown", buildId: marker.buildId ?? "unknown" };
}

/** The wrangler arguments that carry the markers. */
export function markerArgs(marker) {
  const message = `${marker.commit} ${marker.runner}/${marker.buildId}`.slice(0, MESSAGE_LIMIT);
  return [
    "--tag", marker.shortCommit,
    "--message", message,
    "--var", `BUILD_COMMIT:${marker.commit}`,
    "--var", `BUILD_BRANCH:${marker.branch}`,
    "--var", `BUILD_ID:${marker.buildId}`,
    "--var", `BUILD_RUNNER:${marker.runner}`,
  ];
}

/** Validate that the wrapped command is a wrangler deploy or version upload that sets no marker of its own. */
export function wrappedCommand(command) {
  const index = command.findIndex((part) => /(^|\/)wrangler(\.c?js)?$/.test(part));
  if (index < 0) throw new Error("The wrapped command must run wrangler");
  const rest = command.slice(index + 1);
  const isDeploy = rest[0] === "deploy" || (rest[0] === "versions" && rest[1] === "upload");
  if (!isDeploy) throw new Error("Only `wrangler deploy` and `wrangler versions upload` carry deploy markers");
  if (rest.some((part) => part === "--tag" || part === "--message" || part.startsWith("--tag=") || part.startsWith("--message=")))
    throw new Error("The wrapped command sets its own --tag or --message; the marker wrapper owns them");
  return command;
}

export function main(argv = process.argv.slice(2), env = process.env) {
  const separator = argv.indexOf("--");
  const options = separator < 0 ? argv : argv.slice(0, separator);
  const command = separator < 0 ? [] : argv.slice(separator + 1);
  const marker = resolveBuildMarker(env, { allowDirty: options.includes("--allow-dirty") });
  const args = markerArgs(marker);
  if (options.includes("--print")) {
    process.stdout.write(`${JSON.stringify({ marker, args })}\n`);
    return 0;
  }
  const full = [...wrappedCommand(command), ...args];
  process.stderr.write(`deploy-marker: ${marker.runner} ${marker.commit} build ${marker.buildId}\n`);
  const result = spawnSync(full[0], full.slice(1), { stdio: "inherit", env });
  return result.status ?? 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    process.exit(main());
  } catch (error) {
    process.stderr.write(`deploy-marker: ${error.message}\n`);
    process.exit(1);
  }
}
