import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { parse } from "yaml";

const config = parse(readFileSync(new URL("../../bitbucket-pipelines.yml", import.meta.url), "utf8"));
const [gatesStep, webStep] = config.definitions.steps.map((entry) => entry.step);
const script = gatesStep.script.join("\n");
const webScript = webStep.script.join("\n");

test("the Bitbucket pipeline runs the required gates and does not publish", () => {
  for (const command of [
    "pnpm install --frozen-lockfile",
    "pnpm run test:repository-boundary",
    "pnpm run check:architecture",
    "bash scripts/validate/check-runtime-boundaries.sh",
    "pnpm --filter @spineworkspace/signals test",
    "pnpm run test:governed-chain",
    "node scripts/validate/check-deployment-policy.mjs",
    "node scripts/validate/check-deployment-ownership.mjs",
    "node scripts/validate/check-cloudflare-build-bindings.mjs",
  ]) {
    assert.match(script, new RegExp(command.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
  }
  assert.match(webScript, /bash scripts\/validate\/check-web-authority\.sh/);
  // Every pipeline that gates a change runs both steps, unchanged, side by side.
  const sameGates = (entry) =>
    Array.isArray(entry?.parallel) &&
    entry.parallel.length === 2 &&
    entry.parallel[0].step.name === "Required gates" &&
    entry.parallel[0].step.script.join("\n") === script &&
    entry.parallel[1].step.name === webStep.name &&
    entry.parallel[1].step.script.join("\n") === webScript;
  assert.equal(sameGates(config.pipelines.default[0]), true);
  assert.equal(sameGates(config.pipelines["pull-requests"]["**"][0]), true);
  assert.equal(sameGates(config.pipelines.custom["required-gates"][0]), true);
  for (const body of [script, webScript]) assert.doesNotMatch(body, /wrangler|deploy:cf|versions upload|git push/);
});

test("the GitHub mirror for spineworkspace-live-1 is a separate manual step", () => {
  const mirror = config.pipelines.custom["mirror-spineworkspace-live-1"];
  assert.equal(mirror.length, 1);
  assert.equal(mirror[0].step.name, "Mirror branch to NirmalPrinceJ/spineworkspace-live-1");
  const body = mirror[0].step.script.join("\n");
  assert.match(body, /scripts\/mirror\/spineworkspace-live-1\.sh/);
  assert.match(body, /MIRROR_GH_TOKEN/);
  assert.doesNotMatch(body, /--force|wrangler|deploy:cf/);
});

test("the storage proofs run against the step's own disposable PostgreSQL service", () => {
  assert.deepEqual(gatesStep.services, ["postgres"]);
  assert.equal(config.definitions.services.postgres.variables.POSTGRES_HOST_AUTH_METHOD, "trust");
  assert.match(config.definitions.services.postgres.image, /^postgres@sha256:[0-9a-f]{64}$/);
  const owned = gatesStep.script.indexOf("export SPINE_LOCAL_STORAGE_TEST_OWNED=true SPINE_STORAGE_TEST_PORT=5432");
  assert.ok(owned >= 0 && owned < gatesStep.script.indexOf("bash scripts/validate/check-runtime-boundaries.sh"));
});

test("apps/web keeps its gate in a step of its own until it leaves this repository", () => {
  // A cold `tsc --noEmit` of apps/web peaks at about 2.2 GB; beside PostgreSQL a 1x step leaves Node about 1.5 GB
  // of heap (build 66 ran out of memory there). Its own 1x step has no service and an explicit 3 GB ceiling.
  assert.match(webStep.name, /until apps\/web leaves/);
  assert.equal(webStep.services, undefined);
  assert.equal(webStep.size, undefined);
  const heap = webStep.script.indexOf("export NODE_OPTIONS=--max-old-space-size=3072");
  assert.ok(heap >= 0 && heap < webStep.script.indexOf("bash scripts/validate/check-web-authority.sh"));
  assert.ok(webStep.script.includes("pnpm install --frozen-lockfile"));
  assert.doesNotMatch(script, /check-web-authority/);
});
