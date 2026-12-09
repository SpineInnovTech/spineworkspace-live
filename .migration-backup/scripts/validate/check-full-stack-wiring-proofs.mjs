#!/usr/bin/env node
/**
 * Runs in-process proof commands for the full-stack wiring ledger (local only).
 * Does not prove deployed runtime — see docs/engineering/FULL-STACK-WIRING-LEDGER.md.
 */
import { spawnSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");

function run(label, command, args, opts = {}) {
  const result = spawnSync(command, args, {
    cwd: root,
    stdio: "inherit",
    shell: false,
    ...opts,
  });
  if (result.status !== 0) {
    console.error(`FAIL ${label} (exit ${result.status ?? "signal"})`);
    process.exit(result.status ?? 1);
  }
  console.log(`OK ${label}`);
}

run("workbench-governed-path-proof", "pnpm", ["run", "test:workbench-governed-path"]);

run("governed-wiring-bindings", "node", ["scripts/validate/check-governed-wiring-bindings.mjs"]);

run("no-production-mock-arrays", "node", ["scripts/validate/check-no-production-mock-arrays.mjs"]);

run("conformance-execution-chain", "pnpm", [
  "--filter",
  "./services/conformance",
  "exec",
  "vitest",
  "run",
  "src/execution-chain.test.ts",
]);

run("pipeline-workbench-promotion", "pnpm", [
  "--filter",
  "./services/pipeline",
  "exec",
  "vitest",
  "run",
  "src/e2e/workbench-hermes-promotion-queue.integration.test.ts",
]);

run("pipeline-spine-work-canonical-handler", "pnpm", [
  "--filter",
  "./services/pipeline",
  "exec",
  "vitest",
  "run",
  "src/gateway-path-normalize.test.ts",
  "src/work-ingestion-handler.test.ts",
  "src/signal-ingestion-handler.test.ts",
]);

run("hermes-pipeline-worker-promotion", "pnpm", [
  "--filter",
  "./services/hermes",
  "exec",
  "vitest",
  "run",
  "test/promotion-pipeline-worker.integration.test.ts",
]);

run("web-production-fixture-guard", "pnpm", [
  "--filter",
  "./apps/web",
  "exec",
  "vitest",
  "run",
  "components/l1/production-fixture-guard.test.tsx",
]);

run("gateway-governed-workbench", "pnpm", [
  "--filter",
  "./services/gateway",
  "exec",
  "vitest",
  "run",
  "src/workbench-capability-governed-approve.integration.test.ts",
  "src/governed-playwright-gateway.integration.test.ts",
  "src/workbench-governed-dispatch.integration.test.ts",
  "src/workbench-governed-promotion-normalizer.integration.test.ts",
  "src/workbench-capability-governed-tenant-denial.integration.test.ts",
  "src/workbench-capability-governed-role-denial.integration.test.ts",
  "src/workbench-governed-dispatch.test.ts",
  "src/gateway-pipeline-spine-work.integration.test.ts",
  "src/gateway-pipeline-spine-work-http-hop.integration.test.ts",
  "src/gateway-pipeline-spine-signal-http-hop.integration.test.ts",
]);

run("web-spine-work-patch-bff", "pnpm", [
  "--filter",
  "./apps/web",
  "exec",
  "vitest",
  "run",
  "app/api/spine/work/route.integration.test.ts",
  "app/api/spine/work/[workId]/route.integration.test.ts",
  "app/api/spine/signals/[signalId]/route.integration.test.ts",
  "lib/spine-work-status.test.ts",
  "lib/spine-work-canonical.test.ts",
  "lib/spine-signal-canonical.test.ts",
]);

console.log("Full-stack wiring in-process proofs: OK");
