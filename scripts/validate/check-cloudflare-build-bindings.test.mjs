import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { unstable_readConfig } from "wrangler";
import { validateBindings, circleCiConfigPresent, validateAgentRegistryIngress } from "./check-cloudflare-build-bindings.mjs";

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
  assert.ok(validateBindings(value).some(error => error.includes("packages/**")));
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

test("Agent Registry is service-binding-only in every Wrangler environment", () => {
  for (const env of [undefined, "dev", "test", "prod"]) {
    const lane = unstable_readConfig({ config: "services/agent-registry/wrangler.toml", env }, { hideWarnings: true });
    assert.deepEqual(validateAgentRegistryIngress(lane, env ?? "default"), []);
  }
});

test("Agent Registry release check refuses public ingress and implicit defaults", () => {
  const internal = { workers_dev: false, preview_urls: false, routes: [] };
  for (const override of [
    { workers_dev: true },
    { workers_dev: undefined },
    { preview_urls: true },
    { preview_urls: undefined },
    { route: { pattern: "registry.example.invalid", custom_domain: true } },
    { routes: ["registry.example.invalid/*"] },
  ]) {
    assert.match(validateAgentRegistryIngress({ ...internal, ...override }, "prod").join("\n"), /agent-registry\/prod:.*service-binding-only/);
  }
});
