import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { test } from "node:test";
import { requireDeploymentEnvironment } from "./deployment-environment.mjs";

test("dev and prod are the only active publish environments", () => {
  for (const env of ["dev", "prod"]) assert.equal(requireDeploymentEnvironment(env), env);
});
test("local development and production aliases keep their safe meaning", () => {
  for (const env of ["local", "development"]) assert.equal(requireDeploymentEnvironment(env), "dev");
  for (const env of ["production", "external"]) assert.equal(requireDeploymentEnvironment(env), "prod");
});
test("retired release lanes cannot recreate Workers", () => {
  for (const env of ["test", "uat", "staging", "preview", "customer-zero", "cz"]) {
    assert.throws(() => requireDeploymentEnvironment(env), /inactive/);
  }
});
test("unknown or missing environments fail closed", () => {
  for (const env of [undefined, "", "prd", "constructor", "__proto__"]) {
    assert.throws(() => requireDeploymentEnvironment(env), /inactive/);
  }
});
test("the release CLI rejects test before calling any deployment tool", () => {
  const result = spawnSync(process.execPath, [new URL("./deployment-environment.mjs", import.meta.url).pathname, "test"], { encoding: "utf8" });
  assert.equal(result.status, 2);
  assert.match(result.stderr, /inactive/);
});
test("every maintained publisher rejects retired lanes before publication", () => {
  const root = new URL("../", import.meta.url).pathname;
  const entries = [
    ["scripts/release/deploy-platform.sh", "--environment", "test", "--dry-run"],
    ["scripts/cloudflare-deploy-worker.sh", "gateway", "staging"],
    ["scripts/deploy-production.sh", "--env=staging", "--dry-run"],
    ["scripts/circleci/publish-target.sh", "web", "test", "true"],
    ["scripts/circleci/publish-surface.sh"],
  ];
  for (const args of entries) {
    const result = spawnSync("bash", args, {
      cwd: root, encoding: "utf8", env: { ...process.env, COMPONENT: "pages", ENVIRONMENT: "test" },
    });
    assert.equal(result.status, 2, `${args[0]}: ${result.stderr}`);
    assert.match(result.stderr, /inactive/, args[0]);
  }
});
