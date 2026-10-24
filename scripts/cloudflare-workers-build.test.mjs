import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync, copyFileSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { resolve, join } from "node:path";
import { spawnSync } from "node:child_process";

function run(service, environment, action, { missingEnvironment = false, failTests = false } = {}) {
  const root = mkdtempSync(join(tmpdir(), "workers-build-test-"));
  try {
    mkdirSync(join(root, "scripts"));
    mkdirSync(join(root, "bin"));
    mkdirSync(join(root, "services", service), { recursive: true });
    copyFileSync(resolve("scripts/cloudflare-workers-build.sh"), join(root, "scripts/cloudflare-workers-build.sh"));
    writeFileSync(join(root, "package.json"), JSON.stringify({ packageManager: "pnpm@10.4.1" }));
    writeFileSync(join(root, "services", service, "wrangler.toml"), missingEnvironment ? "name = 'default'\n" : "[env.dev]\nname = 'test'\n[env.prod]\nname = 'prod'\n");
    const trace = join(root, "calls.log");
    writeFileSync(join(root, "bin", "pnpm"), `#!/bin/bash
if [[ "$1" == --version ]]; then echo 10.4.1; exit 0; fi
printf '%s\\n' "$*" >> "$PIPELINE_TEST_TRACE"
if [[ "$PIPELINE_FAIL_TESTS" == 1 && "$*" == *' test' ]]; then exit 7; fi
`, { mode: 0o755 });
    const result = spawnSync("bash", [join(root, "scripts/cloudflare-workers-build.sh"), service, environment, action], {
      encoding: "utf8", env: { ...process.env, PATH: `${join(root, "bin")}:${process.env.PATH}`, PIPELINE_TEST_TRACE: trace, PIPELINE_FAIL_TESTS: failTests ? "1" : "0" },
    });
    let calls = "";
    try { calls = readFileSync(trace, "utf8"); } catch { /* rejected before any command */ }
    return { ...result, calls };
  } finally { rmSync(root, { recursive: true, force: true }); }
}

test("scopes installation and tests to the selected service before a dry-run", () => {
  const result = run("context-fetch", "dev", "build");
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.calls, /--filter @spineworkspace\/context-fetch\.\.\. .*install --frozen-lockfile/);
  assert.match(result.calls, /run check:cloudflare-build-bindings/);
  assert.match(result.calls, /--filter @spineworkspace\/context-fetch test/);
  assert.match(result.calls, /wrangler deploy .*--env dev --dry-run/);
});
test("a failed service test prevents bundling and publishing", () => {
  const result = run("gateway", "dev", "build", { failTests: true });
  assert.equal(result.status, 7);
  assert.doesNotMatch(result.calls, /wrangler/);
});
test("missing environment never falls back to the default worker", () => {
  const result = run("pipeline", "dev", "deploy", { missingEnvironment: true });
  assert.equal(result.status, 2);
  assert.equal(result.calls, "");
});
test("Development publishes explicitly and production upload remains inactive", () => {
  const testResult = run("gateway", "dev", "deploy");
  assert.equal(testResult.status, 0);
  assert.match(testResult.calls, /wrangler deploy .*--env dev --keep-vars/);
  const contextResult = run("context-fetch", "dev", "deploy");
  assert.equal(contextResult.status, 0);
  assert.match(contextResult.calls, /wrangler deploy .*--env dev --keep-vars/);
  const prodResult = run("gateway", "prod", "upload");
  assert.equal(prodResult.status, 0);
  assert.match(prodResult.calls, /wrangler versions upload .*--env prod/);
  assert.doesNotMatch(prodResult.calls, /wrangler deploy/);
  const rejected = run("gateway", "prod", "deploy");
  assert.equal(rejected.status, 2);
  assert.equal(rejected.calls, "");
});


test("retired test environment cannot invoke any deploy tool", () => {
  const result = run("gateway", "test", "deploy");
  assert.equal(result.status, 2); assert.equal(result.calls, "");
});
