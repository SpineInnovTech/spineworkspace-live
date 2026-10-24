import assert from "node:assert/strict";
import test from "node:test";

import { hasPushTrigger, publishesDeployment } from "./check-deployment-policy.mjs";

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

test("rejects push-triggered legacy ECS deployment", () => {
  const workflow = `on:
  push:
    branches: [main]
jobs:
  release:
    steps:
      - run: aws ecs update-service --cluster platform --service web --task-definition next
`;
  assert.equal(hasPushTrigger(workflow), true);
  assert.equal(publishesDeployment(workflow), true);
});

for (const command of [
  "bash scripts/circleci/publish-surface.sh",
  "bash scripts/circleci/publish-target.sh web prod false",
  "pnpm --filter @spineworkspace/web exec opennextjs-cloudflare deploy --env prod",
]) {
  test(`recognizes frontend Worker publishing: ${command}`, () => {
    const workflow = `on: push\njobs:\n  release:\n    steps:\n      - run: ${command}\n`;
    assert.equal(hasPushTrigger(workflow), true);
    assert.equal(publishesDeployment(workflow), true);
  });
}
