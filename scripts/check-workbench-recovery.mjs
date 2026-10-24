#!/usr/bin/env node
/** Blocking, bounded preservation checks for the existing routed Workbench.
 * No build, capture regeneration, live service journey or production command runs here.
 * The actual built-browser journey remains the separate post-build acceptance check.
 */
import { existsSync, statSync } from "node:fs";
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const webTests = [
  "components/l1/domain-view-runtime-registry.test.ts",
  "components/domain-views/dashboard-recovery.test.tsx",
  "components/l1/account-success/dashboard.test.tsx",
  "components/domain-views/account-success/views/cs-today-view.test.tsx",
  "components/projections/work-region-slots.test.tsx",
  "app/(workspace)/work/_components/work-mode-boundary.test.tsx",
  "components/projections/projection-route-runtime.test.tsx",
  "lib/projection-route-loader.test.ts",
  "lib/hooks/projection-view-model.test.ts",
  "lib/hooks/use-hydrate-projection.test.tsx",
  "components/l1/shared/operational-kpi-values.test.ts",
  "components/l1/shared/editable-domain-view.test.tsx",
  "components/projections/canvas-surface.test.tsx",
  "components/projections/canvas-nodes-from-payload.test.ts",
  "components/canvas/interactive-canvas-surface.test.tsx",
  "hooks/use-canvas-stream.test.tsx",
  "app/api/canvas/stream/route.test.ts",
  "components/domain-views/revops/revops-views.test.tsx",
  "components/projections/work-context-rail.test.tsx",
  "lib/workbench/governed-capability-flow.test.ts",
];
const configurationTests = [
  "src/product-routes.test.ts",
  "src/workbench-shell.test.ts",
  "src/workbook-view-catalog.test.ts",
  "src/work-packages.test.ts",
];
const releaseTests = [
  "scripts/check-product-ia.test.mjs",
  "scripts/release/frontend-release.test.mjs",
  "scripts/circleci/publish-surface.test.mjs",
  "scripts/check-cloudflare-build-bindings.test.mjs",
  "scripts/cloudflare-workers-build.test.mjs",
  "scripts/check-deployment-policy.test.mjs",
];

function requiredFile(file) {
  if (!existsSync(file) || !statSync(file).isFile()) {
    throw new Error(`Required Workbench preservation check is missing: ${path.relative(root, file)}`);
  }
}
// Unit children must never inherit the production workflow's publisher context
// or credentials. In particular mocked publisher tests must remain mocked when
// this gate itself is invoked from the real production release job.
const testEnvironment = { ...process.env, CI: "true" };
for (const key of Object.keys(testEnvironment)) {
  if (key.startsWith("FRONTEND_") || key.startsWith("GITHUB_") || key === "GH_TOKEN" || /(?:TOKEN|SECRET|PASSWORD|API_KEY|MANAGEMENT_KEY)$/i.test(key)) delete testEnvironment[key];
}
delete testEnvironment.NODE_TEST_CONTEXT;

function run(label, cwd, args) {
  console.log(`\nWorkbench preservation: ${label}`);
  const result = spawnSync(process.execPath, args, { cwd, env: testEnvironment, stdio: "inherit" });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(`${label} failed${result.signal ? ` (${result.signal})` : ` (exit ${result.status})`}`);
}
function vitestSuite(label, directory, tests) {
  const cwd = path.join(root, directory);
  const cli = path.join(cwd, "node_modules/vitest/vitest.mjs");
  requiredFile(cli);
  for (const file of tests) requiredFile(path.join(cwd, file));
  run(label, cwd, [cli, "run", ...tests, "--maxWorkers=2"]);
}

try {
  // Check the whole inventory first: removing a regression file cannot quietly
  // reduce the selected suite to whatever tests still happen to exist.
  for (const file of webTests) requiredFile(path.join(root, "apps/web", file));
  for (const file of configurationTests) requiredFile(path.join(root, "packages/workbench-config", file));
  for (const file of releaseTests) requiredFile(path.join(root, file));
  vitestSuite("exact renderers, dashboards, modes, scoped drafts and governed actions", "apps/web", webTests);
  vitestSuite("canonical IA, mode paths, context and grant-gated Work menus", "packages/workbench-config", configurationTests);
  for (const file of releaseTests) run(path.basename(file), root, [file]);
  run("active dev/prod build bindings", root, ["scripts/check-cloudflare-build-bindings.mjs"]);
  run("manual-only deployment policy", root, ["scripts/check-deployment-policy.mjs"]);
  console.log("\nWorkbench preservation gate passed. Built-browser and live-account acceptance are separate.");
} catch (error) {
  console.error(`\nWorkbench preservation gate blocked: ${error.message}`);
  process.exitCode = 1;
}
