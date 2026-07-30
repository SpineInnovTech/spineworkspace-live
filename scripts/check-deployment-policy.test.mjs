import assert from "node:assert/strict";
import test from "node:test";

import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  findCleanupKeepSetGaps,
  hasPushTrigger,
  parseCleanupKeepSet,
  parseCoreServices,
  parseEnvWorkerNames,
  publishesDeployment,
} from "./check-deployment-policy.mjs";

const repositoryRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

test("rejects a publishing workflow triggered by push", () => {
  const workflow = `
on:
  push:
    branches: [main]
jobs:
  deploy:
    steps:
      - run: pnpm dlx wrangler@4 pages deploy out --project-name=example
`;

  assert.equal(hasPushTrigger(workflow), true);
  assert.equal(publishesDeployment(workflow), true);
});

test("allows validation-only CI on push", () => {
  const workflow = `
on:
  push:
    branches: [main]
jobs:
  validate:
    steps:
      - run: pnpm test
`;

  assert.equal(hasPushTrigger(workflow), true);
  assert.equal(publishesDeployment(workflow), false);
});

test("allows a manually dispatched publishing workflow", () => {
  const workflow = `
on:
  workflow_dispatch:
jobs:
  deploy:
    steps:
      - run: pnpm run release:deploy
`;

  assert.equal(hasPushTrigger(workflow), false);
  assert.equal(publishesDeployment(workflow), true);
});

test("rejects a quoted push trigger using a deployment action", () => {
  const workflow = `
"on": [push, workflow_dispatch]
jobs:
  deploy:
    steps:
      - uses: cloudflare/pages-action@v1
`;

  assert.equal(hasPushTrigger(workflow), true);
  assert.equal(publishesDeployment(workflow), true);
});

test("rejects a push workflow that calls a reusable deployment workflow", () => {
  const workflow = `
on: push
jobs:
  release:
    uses: ./.github/workflows/deploy-production.yml
`;

  assert.equal(hasPushTrigger(workflow), true);
  assert.equal(publishesDeployment(workflow), true);
});

test("parses CORE_SERVICES while ignoring comments", () => {
  const script = `
# preamble
CORE_SERVICES=(
  # order matters
  pipeline
  gateway
)
echo done
`;

  assert.deepEqual(parseCoreServices(script), ["pipeline", "gateway"]);
});

test("reads only the requested environment's worker name", () => {
  const config = `
name = "top-level"
[env.test]
name = "thing-test"
[[env.test.d1_databases]]
binding = "DB"
[env.prod]
name = "thing-prod"
`;

  assert.deepEqual(parseEnvWorkerNames(config, "test"), ["thing-test"]);
  assert.deepEqual(parseEnvWorkerNames(config, "prod"), ["thing-prod"]);
  assert.deepEqual(parseEnvWorkerNames(config, "staging"), []);
});

test("collects keep-set entries across appended assignments and line continuations", () => {
  const workflow = `
          KEEP="alpha-prod \\
                beta-prod"
          KEEP="$KEEP gamma-prod"
`;

  assert.deepEqual([...parseCleanupKeepSet(workflow)].sort(), [
    "alpha-prod",
    "beta-prod",
    "gamma-prod",
  ]);
});

test("the cleanup keep set covers every worker the core release lane publishes", async () => {
  assert.deepEqual(await findCleanupKeepSetGaps(repositoryRoot), []);
});
