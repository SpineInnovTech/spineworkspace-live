import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync, mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { parse } from "yaml";

// The GitHub `gate` workflow replaces CircleCI's `gate` as a required check.
// It is only a safe replacement while it runs every CircleCI step with the
// same command and the same failure semantics.

const circle = parse(readFileSync(new URL("../../.circleci/config.yml", import.meta.url), "utf8"));
const github = parse(readFileSync(new URL("../../.github/workflows/gate.yml", import.meta.url), "utf8"));

const CIRCLE_ONLY_STEPS = new Set(["Collect CI gate evidence"]);
const GITHUB_ONLY_STEPS = new Set(["GitHub/CircleCI gate parity (hard gate)"]);

const circleRunSteps = circle.jobs.gate.steps
  .filter((step) => typeof step === "object" && step.run && typeof step.run === "object")
  .map((step) => step.run)
  .filter((run) => !CIRCLE_ONLY_STEPS.has(run.name));

const circleExecutorName = typeof circle.jobs.gate.executor === "string"
  ? circle.jobs.gate.executor
  : circle.jobs.gate.executor?.name;
const circleExecutor = circle.executors[circleExecutorName];

const githubJob = github.jobs.gate;
const githubSteps = githubJob.steps.filter((step) => step.run);
const githubByName = new Map(githubSteps.map((step) => [step.name, step]));
const normalize = (command) => String(command).trim();

test("GitHub gate is a validation-only pull request check", () => {
  assert.equal(githubJob.name, "gate");
  assert.ok(github.on.pull_request, "must run on pull requests");
  assert.equal(github.on.push, undefined, "must not run on push");
  assert.deepEqual(github.permissions, { contents: "read" });
  assert.equal(githubJob.environment, undefined, "must not receive deployment environments");
  assert.match(github.defaults.run.shell, /^bash -eo pipefail\b/);
  assert.deepEqual(githubJob.env, { ...circleExecutor.environment, ...circle.jobs.gate.environment });
  assert.equal(githubJob["continue-on-error"], undefined);
});

test("GitHub gate runs the same disposable CI-only services as the CircleCI executor", () => {
  const circleServices = circleExecutor.docker.slice(1);
  const githubServices = Object.values(githubJob.services ?? {});
  assert.equal(githubServices.length, circleServices.length, "service container drift");
  circleServices.forEach((service, index) => {
    assert.equal(githubServices[index].image, service.image, "service image drift");
    assert.deepEqual(githubServices[index].env ?? {}, service.environment ?? {}, "service environment drift");
  });
});

test("every CircleCI gate step exists in GitHub with an identical command", () => {
  assert.ok(circleRunSteps.length > 10, "CircleCI gate steps were not parsed");
  for (const run of circleRunSteps) {
    const step = githubByName.get(run.name);
    assert.ok(step, `missing GitHub step: ${run.name}`);
    assert.equal(normalize(step.run), normalize(run.command), `command drift in: ${run.name}`);
    assert.deepEqual(step.env ?? {}, run.environment ?? {}, `environment drift in: ${run.name}`);
    assert.equal(step["continue-on-error"], undefined, `${run.name} must keep CircleCI failure semantics`);
  }
});

test("GitHub runs no unreviewed extra validation steps", () => {
  const circleNames = new Set(circleRunSteps.map((run) => run.name));
  const extras = githubSteps
    .map((step) => step.name)
    .filter((name) => !circleNames.has(name) && !GITHUB_ONLY_STEPS.has(name))
    .filter((name) => !["Install dependencies (frozen)", "Collect CI gate evidence"].includes(name));
  assert.deepEqual(extras, []);
});

test("GitHub runs the CircleCI steps in the same order", () => {
  const order = githubSteps.map((step) => step.name).filter((name) => circleRunSteps.some((run) => run.name === name));
  assert.deepEqual(order, circleRunSteps.map((run) => run.name));
});

for (const step of githubSteps.filter((entry) => entry.name.endsWith("(hard gate)"))) {
  test(`${step.name} propagates command failure to GitHub Actions`, () => {
    const directory = mkdtempSync(join(tmpdir(), "spine-github-gate-"));
    try {
      for (const command of ["node", "pnpm", "bash"]) {
        writeFileSync(join(directory, command), "#!/bin/sh\nexit 23\n", { mode: 0o700 });
      }
      const result = spawnSync("/bin/bash", ["--noprofile", "--norc", "-eo", "pipefail", "-c", step.run], {
        timeout: 30000,
        env: { PATH: `${directory}:/usr/bin:/bin` },
        encoding: "utf8",
      });
      assert.equal(result.status, 23, result.stderr || "gate swallowed its failing command");
    } finally {
      rmSync(directory, { recursive: true, force: true });
    }
  });
}
