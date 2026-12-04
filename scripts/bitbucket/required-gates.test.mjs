import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { parse } from "yaml";

const config = parse(readFileSync(new URL("../../bitbucket-pipelines.yml", import.meta.url), "utf8"));
const script = config.definitions.steps[0].step.script.join("\n");

test("the Bitbucket pipeline runs the required gates and does not publish", () => {
  for (const command of [
    "pnpm install --frozen-lockfile",
    "pnpm run test:repository-boundary",
    "pnpm run check:architecture",
    "bash scripts/validate/check-runtime-boundaries.sh",
    "bash scripts/validate/check-web-authority.sh",
    "pnpm --filter @spineworkspace/signals test",
    "pnpm run test:governed-chain",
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

test("the storage proofs run against the step's own disposable PostgreSQL service", () => {
  const step = config.definitions.steps[0].step;
  assert.deepEqual(step.services, ["postgres"]);
  assert.equal(config.definitions.services.postgres.variables.POSTGRES_HOST_AUTH_METHOD, "trust");
  assert.match(config.definitions.services.postgres.image, /^postgres@sha256:[0-9a-f]{64}$/);
  const owned = step.script.indexOf("export SPINE_LOCAL_STORAGE_TEST_OWNED=true SPINE_STORAGE_TEST_PORT=5432");
  assert.ok(owned >= 0 && owned < step.script.indexOf("bash scripts/validate/check-runtime-boundaries.sh"));
});
