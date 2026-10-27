import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { SERVICES, requireCommitSha, selectTargets } from "./circleci-release-plan.mjs";

describe("circleci-release-plan", () => {
  test("a documentation-only change does not rebuild or deploy", () => {
    assert.deepEqual(selectTargets(["docs/operations/notes.md"]), []);
  });

  test("one backend service change selects exactly that service", () => {
    assert.deepEqual(selectTargets(["services/hermes/src/index.ts"]), ["hermes"]);
  });

  test("Loader is released independently and survives shared dependency selection", () => {
    assert.deepEqual(selectTargets(["services/loader/src/index.ts"]), ["loader"]);
    assert.ok(selectTargets(["services/loader/src/index.ts", "packages/connectors/src/sync.ts"]).includes("loader"));
    assert.ok(selectTargets(["pnpm-lock.yaml"]).includes("loader"));
  });

  test("web-only changes do not trigger backend deploys", () => {
    assert.deepEqual(selectTargets(["apps/web/app/page.tsx"]), ["web"]);
  });

  test("marketing changes select marketing and shared frontend changes retain both apps", () => {
    assert.deepEqual(selectTargets(["apps/marketing/app/page.tsx"]), ["marketing"]);
    assert.deepEqual(selectTargets(["apps/web/app/page.tsx", "apps/marketing/app/page.tsx"]), ["marketing", "web"]);
    assert.ok(selectTargets(["packages/workbench-config/src/solution-entry-contract.ts"]).includes("marketing"));
  });

  test("gateway dependencies trigger the gateway release", () => {
    assert.deepEqual(selectTargets(["services/tenants/src/role.ts"]), ["gateway"]);
  });

  test("dependent services map to their owning release target", () => {
    assert.deepEqual(selectTargets(["services/twin-orchestrator/src/index.ts"]), ["intelligence"]);
    assert.deepEqual(selectTargets(["services/schema-ai/src/index.ts"]), ["intelligence"]);
    assert.deepEqual(selectTargets(["services/normalizer/src/normalize.ts"]), ["pipeline"]);
    assert.deepEqual(selectTargets(["services/integration-management-mcp/src/index.ts"]), ["mcp-pool"]);
    assert.deepEqual(selectTargets(["services/webhook-ingress/src/index.ts"]), ["mcp-connector"]);
  });

  test("foundational fabric changes conservatively select all mapped services", () => {
    assert.deepEqual(selectTargets(["services/spine/src/index.ts"]), SERVICES);
    assert.deepEqual(selectTargets(["services/govern/src/index.ts"]), SERVICES);
    assert.deepEqual(selectTargets(["services/capability/src/index.ts"]), SERVICES);
  });

  test("internal or non-deployable services do not trigger releases", () => {
    assert.deepEqual(selectTargets(["services/conformance/src/check.ts"]), []);
  });

  test("shared dependency changes conservatively select all mapped services", () => {
    assert.deepEqual(selectTargets(["packages/contracts/src/index.ts"]), SERVICES);
  });

  test("unmapped backend changes fail closed", () => {
    assert.throws(() => selectTargets(["services/new-worker/src/index.ts"]), /Unmapped service/);
  });

  test("commit hashes must be immutable full SHAs", () => {
    assert.equal(requireCommitSha("a".repeat(40)), "a".repeat(40));
    assert.throws(() => requireCommitSha("main"), /full commit SHA/);
  });
});
