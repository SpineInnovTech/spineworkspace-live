import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { validateBindings, circleCiConfigPresent, workspaceDependencyPaths } from "./check-cloudflare-build-bindings.mjs";

const manifest = () => JSON.parse(readFileSync("config/deployments/cloudflare-workers-builds.json", "utf8"));

test("native bindings target explicit workers and environments", () => {
  assert.deepEqual(validateBindings(manifest()), []);
});
test("production binding cannot activate a version on push", () => {
  const value = manifest();
  value.bindings.find(binding => binding.environment === "prod").deployCommand = "pnpm exec wrangler deploy --env prod";
  assert.ok(validateBindings(value).some(error => error.includes("inactive production")));
});
test("production web must upload an inactive version, not activate traffic", () => {
  const value = manifest();
  value.bindings.find(binding => binding.service === "web" && binding.environment === "prod").deployCommand =
    "pnpm --filter @spineworkspace/web exec opennextjs-cloudflare deploy --env prod";
  assert.ok(validateBindings(value).some(error => error.includes("inactive production")));
});

test("retired CircleCI paths must not trigger native builds", () => {
  const value = manifest();
  value.bindings[0].pathIncludes.push(".circleci/**");
  assert.ok(validateBindings(value).some(error => error.includes("retired CircleCI trigger")));
});

test("production cannot follow an unreviewed feature branch", () => {
  const value = manifest();
  value.bindings.find(binding => binding.environment === "prod").branch = "dev";
  assert.ok(validateBindings(value).some(error => error.includes("branch")));
});
test("shared dependency changes cannot be omitted from build triggers", () => {
  const value = manifest();
  value.bindings[0].pathIncludes = ["services/gateway/**"];
  assert.ok(validateBindings(value).some(error => error.includes("scoped workspace dependency")));
});
test("a CircleCI config reappearing is detected", () => {
  const root = mkdtempSync(join(tmpdir(), "native-ci-"));
  try {
    assert.equal(circleCiConfigPresent(root), false);
    mkdirSync(join(root, ".circleci"));
    writeFileSync(join(root, ".circleci/config.yml"), "version: 2.1\n");
    assert.equal(circleCiConfigPresent(root), true);
  } finally { rmSync(root, { recursive: true, force: true }); }
});

test("a removed Worker binding is detected", () => {
  const value = manifest();
  value.bindings.pop();
  assert.ok(validateBindings(value).some(error => error.includes("Missing native build binding")));
});

test("a legacy IntegrateWise worker is never enrolled in canonical deployment", () => {
  const value = manifest();
  value.bindings[0].worker = "integratewise-gateway-test";
  assert.ok(validateBindings(value).some(error => error.includes("legacy IntegrateWise Worker")));
});
test("repo-wide package and script globs cannot rebuild unrelated Workers", () => {
  const value = manifest();
  value.bindings[0].pathIncludes.push("packages/**", "scripts/**", "config/**");
  assert.ok(validateBindings(value).some(error => error.includes("unrelated shared changes")));
});
test("all canonical builds require Git push path events, never time schedules", () => {
  const value = manifest();
  value.bindings[0].trigger = "cron";
  assert.ok(validateBindings(value).some(error => error.includes("GitHub path-change events")));
  value.bindings[0].trigger = "git_push_scoped_paths";
  value.bindings[0].runtimeTrigger = "cron";
  assert.ok(validateBindings(value).some(error => error.includes("runtime triggers must be event-driven")));
});
test("all configured workers cover actual transitive workspace dependencies", () => {
  const value = manifest();
  for (const binding of value.bindings) {
    const watch = new Set(binding.pathIncludes);
    const missing = workspaceDependencyPaths(process.cwd(), binding.service).filter(dep => !watch.has(dep));
    assert.deepEqual(missing, [], `${binding.worker} has missing dependency watch paths`);
  }
});
