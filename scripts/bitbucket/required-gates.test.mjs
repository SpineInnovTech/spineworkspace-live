import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { parse } from "yaml";

const config = parse(readFileSync(new URL("../../bitbucket-pipelines.yml", import.meta.url), "utf8"));
const requiredStep = config.definitions.steps[0].step;
const script = requiredStep.script.join("\n");

test("the Bitbucket pipeline runs the required gates and does not publish", () => {
  assert.deepEqual(requiredStep.services, ["postgres"]);
  assert.ok(config.definitions.services?.postgres);
  assert.match(script, /SPINE_LOCAL_STORAGE_TEST_OWNED=true/);
  for (const command of [
    "pnpm install --frozen-lockfile",
    "pnpm exec turbo build",
    "pnpm run test:repository-boundary",
    "pnpm run check:architecture",
    "bash scripts/validate/check-runtime-boundaries.sh",
    "bash scripts/validate/check-web-authority.sh",
    "pnpm --filter @spineworkspace/signals test",
    "pnpm run test:governed-chain",
    "pnpm run check:external-hosting",
    "pnpm run test:external-hosting",
    "node scripts/validate/check-deployment-policy.mjs",
    "node scripts/validate/check-deployment-ownership.mjs",
    "node scripts/validate/check-cloudflare-build-bindings.mjs",
  ]) {
    assert.match(script, new RegExp(command.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
  }
  const sameGate = step => step.name === "Required gates" && step.script.join("\n") === script;
  assert.equal(sameGate(config.pipelines.default[0].step), true);
  assert.equal(sameGate(config.pipelines["pull-requests"]["**"][0].step), true);
  assert.equal(sameGate(config.pipelines.custom["required-gates"][0].step), true);
  assert.doesNotMatch(script, /wrangler|deploy:cf|versions upload|git push/);
});
