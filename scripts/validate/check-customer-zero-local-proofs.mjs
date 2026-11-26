#!/usr/bin/env node
/**
 * Customer Zero local proof bundle (mock gateway :8786 + web :3000).
 * Does NOT prove deployed prod or live Neon — see FULL-STACK-WIRING-LEDGER.md.
 */
import { spawnSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");

function restartMockGateway(gatewayUrl) {
  const port = new URL(gatewayUrl).port || "8786";
  spawnSync("bash", ["-c", `lsof -tiTCP:${port} -sTCP:LISTEN | xargs -r kill; sleep 1`], {
    cwd: root,
    stdio: "inherit",
  });
  const start = spawnSync("bash", [join(root, ".cursor/cloud-agent-start.sh")], {
    cwd: root,
    stdio: "inherit",
  });
  if (start.status !== 0) {
    console.error("FAIL customer-zero-local: could not restart mock gateway");
    process.exit(start.status ?? 1);
  }
}
const gatewayUrl = process.env.IW_GATEWAY_URL ?? "http://127.0.0.1:8786";
/** Must match playwright.config.ts default host (localhost ≠ 127.0.0.1 for cookies). */
const webUrl = process.env.BASE_URL ?? "http://localhost:3000";

function run(label, command, args, env = {}) {
  const result = spawnSync(command, args, {
    cwd: root,
    stdio: "inherit",
    shell: false,
    env: { ...process.env, ...env },
  });
  if (result.status !== 0) {
    console.error(`FAIL ${label} (exit ${result.status ?? "signal"})`);
    process.exit(result.status ?? 1);
  }
  console.log(`OK ${label}`);
}

function probe(url) {
  const result = spawnSync("curl", ["-sf", "-o", "/dev/null", url], { encoding: "utf8" });
  return result.status === 0;
}

if (!probe(`${webUrl}/`)) {
  console.error(`FAIL customer-zero-local: web not reachable at ${webUrl}`);
  process.exit(1);
}
if (!probe(`${gatewayUrl}/health`) && !probe(`${gatewayUrl}/api/v1/spine/work`)) {
  console.error(`FAIL customer-zero-local: mock gateway not reachable at ${gatewayUrl}`);
  process.exit(1);
}
console.log(`OK customer-zero-local: web ${webUrl} + gateway ${gatewayUrl}`);
restartMockGateway(gatewayUrl);
console.log("OK customer-zero-local: mock gateway restarted for deterministic Playwright seed");

const playwrightEnv = {
  IW_GATEWAY_URL: gatewayUrl,
  NEXT_PUBLIC_IW_API_URL: gatewayUrl,
  NEXT_PUBLIC_GATEWAY_URL: gatewayUrl,
  BASE_URL: webUrl,
  CI: "",
};

const playwrightConfig = "tests/playwright/playwright.config.ts";
const playwrightArgs = ["-c", playwrightConfig, "--project=ui", "--workers=1"];

run("playwright-spine-business-context", "pnpm", [
  "exec",
  "playwright",
  "test",
  "tests/playwright/suites/09-spine-business-context.ui.ts",
  ...playwrightArgs,
], playwrightEnv);

run("playwright-work-l1-hydrate", "pnpm", [
  "exec",
  "playwright",
  "test",
  "tests/playwright/suites/10-work-l1-hydrate.ui.ts",
  ...playwrightArgs,
], playwrightEnv);

run("playwright-workbench-capability-approve", "pnpm", [
  "exec",
  "playwright",
  "test",
  "tests/playwright/suites/11-workbench-capability-approve.ui.ts",
  ...playwrightArgs,
], playwrightEnv);

run("full-stack-wiring-in-process", "node", ["scripts/validate/check-full-stack-wiring-proofs.mjs"]);

if (process.env.DATABASE_URL?.trim()) {
  run("pipeline-continuity-live", "pnpm", [
    "--filter",
    "./services/pipeline",
    "exec",
    "vitest",
    "run",
    "src/e2e/continuity-write-live.integration.test.ts",
  ]);
  run("pipeline-work-write-live", "pnpm", [
    "--filter",
    "./services/pipeline",
    "exec",
    "vitest",
    "run",
    "src/e2e/work-write-live.integration.test.ts",
  ]);
  run("pipeline-signal-write-live", "pnpm", [
    "--filter",
    "./services/pipeline",
    "exec",
    "vitest",
    "run",
    "src/e2e/signal-write-live.integration.test.ts",
  ]);
  run("gateway-pipeline-work-live", "pnpm", [
    "--filter",
    "./services/gateway",
    "exec",
    "vitest",
    "run",
    "src/gateway-pipeline-spine-work-live.integration.test.ts",
  ]);
  run("gateway-pipeline-signal-live", "pnpm", [
    "--filter",
    "./services/gateway",
    "exec",
    "vitest",
    "run",
    "src/gateway-pipeline-spine-signal-live.integration.test.ts",
  ]);
  run("gateway-pipeline-work-live-http-hop", "pnpm", [
    "--filter",
    "./services/gateway",
    "exec",
    "vitest",
    "run",
    "src/gateway-pipeline-spine-work-live-http-hop.integration.test.ts",
  ]);
  run("gateway-pipeline-signal-live-http-hop", "pnpm", [
    "--filter",
    "./services/gateway",
    "exec",
    "vitest",
    "run",
    "src/gateway-pipeline-spine-signal-live-http-hop.integration.test.ts",
  ]);
} else {
  console.log("SKIP pipeline-continuity-live (DATABASE_URL unset)");
  console.log("SKIP pipeline-work-write-live (DATABASE_URL unset)");
  console.log("SKIP pipeline-signal-write-live (DATABASE_URL unset)");
  console.log("SKIP gateway-pipeline-work-live (DATABASE_URL unset)");
  console.log("SKIP gateway-pipeline-signal-live (DATABASE_URL unset)");
  console.log("SKIP gateway-pipeline-work-live-http-hop (DATABASE_URL unset)");
  console.log("SKIP gateway-pipeline-signal-live-http-hop (DATABASE_URL unset)");
}

console.log("Customer Zero local proofs: OK (mock gateway; not prod PROVEN)");
