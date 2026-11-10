import assert from "node:assert/strict";
import test from "node:test";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { parse } from "yaml";
import { githubMarker, validateGitHubRelease } from "./github-production.mjs";

const sha = "a".repeat(40);
const base = {
  GITHUB_ACTIONS: "true", GITHUB_EVENT_NAME: "workflow_dispatch",
  GITHUB_REPOSITORY: "SpineInnovTech/spineworkspace-live", GITHUB_REF: "refs/heads/main",
  GITHUB_SHA: sha, RELEASE_EXPECTED_SHA: sha, CONFIRM_PRODUCTION: "true",
  RELEASE_CANDIDATE_EVIDENCE: "reviewed candidate and CI gate",
  GITHUB_RUN_ID: "123", GITHUB_RUN_ATTEMPT: "1", GITHUB_TOKEN: "test-only",
  RELEASE_SERVICES: "web,marketing",
};

test("only an explicitly authorized manual run of the exact main candidate is accepted", () => {
  assert.equal(validateGitHubRelease(base, sha), "https://github.com/SpineInnovTech/spineworkspace-live/actions/runs/123");
  for (const mutation of [
    { GITHUB_ACTIONS: "false" }, { GITHUB_EVENT_NAME: "push" }, { GITHUB_EVENT_NAME: "pull_request" },
    { GITHUB_REPOSITORY: "other/repo" }, { GITHUB_REF: "refs/heads/dev" },
    { GITHUB_SHA: "b".repeat(40) }, { RELEASE_EXPECTED_SHA: "b".repeat(40) },
    { CONFIRM_PRODUCTION: "false" }, { RELEASE_CANDIDATE_EVIDENCE: " " },
    { GITHUB_RUN_ID: "" }, { GITHUB_RUN_ATTEMPT: "" },
  ]) assert.throws(() => validateGitHubRelease({ ...base, ...mutation }, sha));
  assert.throws(() => validateGitHubRelease(base, "b".repeat(40)));
});

test("deployment markers carry exact source and report running, failed and successful states", async () => {
  const directory = mkdtempSync(join(tmpdir(), "github-production-"));
  try {
    const env = { ...base, CIRCLE_RELEASE_REPORT_DIR: directory };
    const calls = [];
    const request = async (url, options) => {
      calls.push({ url, body: JSON.parse(options.body) });
      return { ok: true, json: async () => ({ id: 42, sha }) };
    };
    await githubMarker("plan", sha, { env, request });
    for (const state of ["RUNNING", "FAILED", "SUCCESS"]) await githubMarker("update", state, { env, request });
    assert.equal(JSON.parse(readFileSync(join(directory, "github-deployment.json"))).sha, sha);
    assert.equal(calls[0].body.ref, sha);
    assert.equal(calls[0].body.auto_merge, false);
    assert.equal(calls[0].body.environment, "production");
    assert.deepEqual(calls.slice(1).map(call => call.body.state), ["in_progress", "failure", "success"]);
    assert.ok(calls.slice(1).every(call => call.url.endsWith("/deployments/42/statuses")));
    await assert.rejects(githubMarker("update", "UNKNOWN", { env, request }), /Unsupported/);
    await assert.rejects(githubMarker("plan", "b".repeat(40), { env, request }), /differs/);
    await assert.rejects(githubMarker("plan", sha, { env, request: async () => ({ ok: false, status: 403 }) }), /HTTP 403/);
    await assert.rejects(githubMarker("plan", sha, { env, request: async () => ({ ok: true, json: async () => ({ id: 42, sha: "b".repeat(40) }) }) }), /unexpected/);
  } finally { rmSync(directory, { recursive: true, force: true }); }
});

test("workflow exposes only manual protected serialized releases with retained failure evidence", () => {
  const workflow = parse(readFileSync(new URL("../../.github/workflows/release-production.yml", import.meta.url), "utf8"));
  assert.deepEqual(Object.keys(workflow.on), ["workflow_dispatch"]);
  assert.equal(workflow.on.workflow_dispatch.inputs.dry_run.default, true);
  assert.equal(workflow.on.workflow_dispatch.inputs.confirm_production.default, false);
  assert.equal(workflow.jobs.publish.environment, "production");
  assert.equal(workflow.concurrency.group, "spine-production");
  assert.equal(workflow.concurrency["cancel-in-progress"], false);
  assert.equal(workflow.jobs.validate.environment, undefined);
  assert.equal(workflow.jobs.validate.env.RELEASE_VALIDATE_ONLY, "true");
  assert.equal(workflow.jobs.publish.env.RELEASE_VALIDATE_ONLY, "false");
  assert.equal(workflow.jobs.publish.needs, "validate");
  assert.equal(workflow.jobs.publish.if, "${{ !inputs.dry_run }}");
  for (const job of [workflow.jobs.validate, workflow.jobs.publish]) {
    assert.equal(job["runs-on"], "ubuntu-24.04", "the pinned verification browser must run on its supported OS");
    assert.ok(job.steps.some(step => step.run === "pnpm exec playwright install --with-deps chromium"));
  }
  const steps = workflow.jobs.publish.steps;
  assert.ok(steps.some(step => step.run === "bash scripts/release/circleci-production.sh"));
  assert.ok(steps.some(step => step.uses === "actions/upload-artifact@v4" && step.if === "always()"));
});
