import assert from "node:assert/strict";
import test from "node:test";

import { markerArgs, resolveBuildMarker, wrappedCommand } from "./deploy-marker.mjs";

const commit = "0123456789abcdef0123456789abcdef01234567";
const noGit = () => assert.fail("git must not be consulted on a CI runner");

test("Workers Builds markers come from its injected variables", () => {
  const marker = resolveBuildMarker(
    { WORKERS_CI: "1", WORKERS_CI_COMMIT_SHA: commit, WORKERS_CI_BRANCH: "main", WORKERS_CI_BUILD_UUID: "b-uuid" },
    { git: noGit },
  );
  assert.deepEqual(marker, { runner: "workers-builds", commit, shortCommit: commit.slice(0, 12), branch: "main", buildId: "b-uuid" });
});

test("CircleCI, GitHub Actions and Bitbucket Pipelines each name their own run", () => {
  assert.equal(resolveBuildMarker({ CIRCLECI: "true", CIRCLE_SHA1: commit, CIRCLE_BRANCH: "main", CIRCLE_WORKFLOW_JOB_ID: "j1" }, { git: noGit }).buildId, "j1");
  assert.equal(resolveBuildMarker({ GITHUB_ACTIONS: "true", GITHUB_SHA: commit, GITHUB_REF_NAME: "main", GITHUB_RUN_ID: "42", GITHUB_RUN_ATTEMPT: "2" }, { git: noGit }).buildId, "42-2");
  assert.equal(resolveBuildMarker({ BITBUCKET_BUILD_NUMBER: "7", BITBUCKET_COMMIT: commit, BITBUCKET_BRANCH: "main" }, { git: noGit }).runner, "bitbucket-pipelines");
});

test("a local deploy must come from a clean checkout at a real commit", () => {
  const clean = () => ({ commit, branch: "main", dirty: false });
  assert.equal(resolveBuildMarker({}, { git: clean, now: () => 5 }).buildId, "local-5");
  assert.throws(() => resolveBuildMarker({}, { git: () => ({ commit, branch: "main", dirty: true }) }), /dirty checkout/);
  assert.equal(resolveBuildMarker({}, { git: () => ({ commit, branch: "main", dirty: true }), allowDirty: true }).runner, "local");
});

test("no deploy proceeds without a valid 40-character commit", () => {
  assert.throws(() => resolveBuildMarker({ WORKERS_CI: "1", WORKERS_CI_COMMIT_SHA: "abc123" }, { git: noGit }), /valid 40-character commit/);
  assert.throws(() => resolveBuildMarker({}, { git: () => ({ commit: null, branch: null, dirty: false }) }), /valid 40-character commit/);
});

test("marker arguments set the tag, a message of at most 100 characters and the four build variables", () => {
  const args = markerArgs({ runner: "workers-builds", commit, shortCommit: commit.slice(0, 12), branch: "main", buildId: "x".repeat(80) });
  assert.equal(args[args.indexOf("--tag") + 1], commit.slice(0, 12));
  const message = args[args.indexOf("--message") + 1];
  assert.ok(message.startsWith(`${commit} workers-builds/`) && message.length <= 100);
  const vars = args.filter((_, i) => args[i - 1] === "--var");
  assert.deepEqual(vars.map((v) => v.split(":")[0]), ["BUILD_COMMIT", "BUILD_BRANCH", "BUILD_ID", "BUILD_RUNNER"]);
});

test("only wrangler deploy and versions upload are wrapped, and the wrapper owns --tag and --message", () => {
  assert.doesNotThrow(() => wrappedCommand(["npx", "wrangler", "deploy", "--env", "production"]));
  assert.doesNotThrow(() => wrappedCommand(["pnpm", "exec", "wrangler", "versions", "upload"]));
  assert.throws(() => wrappedCommand(["npx", "wrangler", "secret", "put", "X"]), /Only `wrangler deploy`/);
  assert.throws(() => wrappedCommand(["node", "build.mjs"]), /must run wrangler/);
  assert.throws(() => wrappedCommand(["npx", "wrangler", "deploy", "--tag", "x"]), /owns them/);
  assert.throws(() => wrappedCommand(["npx", "wrangler", "deploy", "--message=hi"]), /owns them/);
});
