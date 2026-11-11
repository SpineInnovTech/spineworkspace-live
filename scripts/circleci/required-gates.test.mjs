import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync, mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { parse } from "yaml";

const config = parse(readFileSync(new URL("../../.circleci/config.yml", import.meta.url), "utf8"));
for (const name of [
  "Architecture boundaries (hard gate)",
  "Governed execution chain (hard gate)",
  "Evidence integrity (hard gate)",
  "Runtime identity and continuity (hard gate)",
  "Web authority and verified outcomes (hard gate)",
  "Signals authority and delivery (hard gate)",
]) {
  test(`${name} propagates command failure to CircleCI`, () => {
    const step = config.jobs.gate.steps.find((entry) => entry.run?.name === name);
    assert.ok(step, "required automatic gate is missing");
    const directory = mkdtempSync(join(tmpdir(), "spine-required-gate-"));
    try {
      // Run the actual configured shell body under CircleCI's failure semantics.
      // Stubs only return failure; no CI command or repository mutation executes.
      for (const command of ["node", "pnpm", "bash"]) {
        writeFileSync(join(directory, command), "#!/bin/sh\nexit 23\n", { mode: 0o700 });
      }
      const result = spawnSync("/bin/bash", ["--noprofile", "--norc", "-eo", "pipefail", "-c", step.run.command], {
        timeout: 30000,
        env: { PATH: directory },
        encoding: "utf8",
      });
      assert.equal(result.status, 23, result.stderr || "gate swallowed its failing command");
    } finally {
      rmSync(directory, { recursive: true, force: true });
    }
  });
}

function workflowEnabled(name, supplied, trigger = "api") {
  const parameters = Object.fromEntries(Object.entries(config.parameters).map(([key, value]) => [key, value.default]));
  Object.assign(parameters, supplied);
  const value = input => typeof input === "string" && input.startsWith("<< pipeline.parameters.")
    ? parameters[input.slice("<< pipeline.parameters.".length, -3).trim()]
    : input === "<< pipeline.trigger.type >>" ? trigger : input;
  const evaluate = condition => {
    if (condition.and) return condition.and.every(evaluate);
    if (condition.not) return !evaluate(condition.not);
    if (condition.equal) return value(condition.equal[0]) === value(condition.equal[1]);
    throw new Error("Unknown CircleCI condition");
  };
  return evaluate(config.workflows[name].when);
}

test("manual Vercel requests choose exactly one Preview deployment workflow", () => {
  const workflows = ["deploy-vercel-dev", "assign-vercel-dev-domain"];
  for (const trigger of ["webhook", "api", "schedule"]) {
    assert.equal(workflowEnabled("ci", {}, trigger), true);
    assert.deepEqual(workflows.filter(name => workflowEnabled(name, {}, trigger)), []);
  }
  for (const assign of [false, true]) {
    const parameters = { deploy_vercel_dev: true, vercel_dev_assign_domain: assign };
    assert.equal(workflowEnabled("ci", parameters), false);
    assert.deepEqual(workflows.filter(name => workflowEnabled(name, parameters)), [workflows[assign ? 1 : 0]]);
    assert.deepEqual(workflows.filter(name => workflowEnabled(name, parameters, "schedule")), []);
    for (const release_mode of ["release", "hotfix", "rollback"]) {
      assert.deepEqual(workflows.filter(name => workflowEnabled(name, { ...parameters, release_mode })), []);
    }
  }
});

for (const workflow of ["deploy-vercel-dev", "assign-vercel-dev-domain"]) {
  test(`${workflow} cannot publish before the exact candidate passes the complete existing gate`, () => {
    const jobs = config.workflows[workflow].jobs;
    const guard = jobs.find(job => job["vercel-dev-validate"])["vercel-dev-validate"];
    const gate = jobs.find(job => job.gate)?.gate;
    const publish = jobs.find(job => job["deploy-vercel-dev"])["deploy-vercel-dev"];
    assert.ok(gate, "reuse the full gate job, not a partial list of validation commands");
    assert.deepEqual(gate.requires, [guard.name ?? "vercel-dev-validate"]);
    assert.deepEqual(publish.requires, [gate.name]);
    assert.equal(gate.context, undefined, "validation must not receive publication credentials");
    assert.equal(config.jobs.gate.steps[0], "checkout");
    assert.equal(config.jobs["deploy-vercel-dev"].steps[0], "checkout");
    for (const job of [guard, gate, publish]) {
      assert.equal(job.filters.branches.only, "v0/vercel-preview-ignore");
    }
    assert.equal(publish.context, "spineworkspace-vercel-dev");
    if (workflow === "assign-vercel-dev-domain") {
      const approval = jobs.find(job => job["approve-vercel-dev-domain"])["approve-vercel-dev-domain"];
      const alias = jobs.find(job => job["assign-vercel-dev-domain"])["assign-vercel-dev-domain"];
      assert.equal(approval.type, "approval");
      assert.deepEqual(approval.requires, [publish.name]);
      assert.deepEqual(alias.requires, ["approve-vercel-dev-domain"]);
    }
  });
}

test("deploy-dev-live gives non-production Cloudflare credentials to the publish job only", () => {
  const jobs = config.workflows["deploy-dev-live"].jobs;
  const validate = jobs.find(job => job["release-validate"])["release-validate"];
  const publish = jobs.find(job => job["deploy-release"])["deploy-release"];
  assert.equal(validate.context, undefined, "validation must not receive publication credentials");
  assert.equal(publish.context, "spineworkspace-dev");
  assert.deepEqual(publish.requires, ["release-validate"]);
  for (const workflow of ["deploy-dev-dry", "deploy-dev-live"]) {
    for (const entry of config.workflows[workflow].jobs) {
      const job = typeof entry === "object" ? Object.values(entry)[0] : undefined;
      assert.notEqual(job?.context, "spine-production", `${workflow} must never receive production credentials`);
    }
  }
});
