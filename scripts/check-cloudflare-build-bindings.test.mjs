import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { validateBindings, circleCiConfigPresent } from "./check-cloudflare-build-bindings.mjs";

const manifest = () => JSON.parse(readFileSync("config/deployments/cloudflare-workers-builds.json", "utf8"));

test("native bindings target explicit workers and environments", () => {
  assert.deepEqual(validateBindings(manifest()), []);
});
test("production binding cannot activate a version on push", () => {
  const value = manifest();
  value.bindings.find(binding => binding.environment === "prod").deployCommand = "pnpm exec wrangler deploy --env prod";
  assert.ok(validateBindings(value).some(error => error.includes("inactive production")));
});
test("native production frontend must validate without activating traffic", () => {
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
test("CircleCI presence can be inspected without treating it as a native build trigger", () => {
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


test("retired test lanes and stale organization bindings are rejected", () => {
  const value = manifest(); value.repository = "SpineInnovLabs/spineworkspace-live";
  value.bindings[0].environment = "test";
  const errors = validateBindings(value);
  assert.ok(errors.some(error => error.includes("repository")));
  assert.ok(errors.some(error => error.includes("explicit environment")));
});
test("development native bindings do not invent missing backend dev Workers", () => {
  assert.deepEqual(manifest().bindings.filter(binding => binding.environment === "dev").map(binding => binding.service).sort(), ["gateway", "web"]);
});


test("native web development builds must prepare shared contracts before OpenNext", () => {
  const value = manifest();
  const binding = value.bindings.find(binding => binding.service === "web" && binding.environment === "dev");
  binding.buildCommand = binding.buildCommand.replace("pnpm --filter @spineworkspace/contracts build && ", "");
  assert.ok(validateBindings(value).some(error => error.includes("service-scoped build")));
});
