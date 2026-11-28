import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import {
  loadRepository,
  MANIFEST,
  SCHEMA,
  validateOwnership,
} from "./check-deployment-ownership.mjs";

// Smallest valid repository: one platform Worker and one Vercel-hosted workbench.
function fixture() {
  const files = new Set([
    ".circleci/config.yml",
    "scripts/vercel-ci/gates.json",
    ".github/workflows/gate.yml",
    ".github/workflows/release-production.yml",
    "vercel.json",
    "services/gateway",
    "services/gateway/wrangler.toml",
    "apps/web",
    "apps/web/wrangler.jsonc",
  ]);
  const manifest = {
    schema: SCHEMA,
    repository: "SpineInnovTech/spineworkspace-live",
    sharedGate: {
      authority: ".circleci/config.yml#jobs.gate",
      mirrors: ["scripts/vercel-ci/gates.json", ".github/workflows/gate.yml"],
    },
    frontendTools: [
      { id: "vercel", status: "in-use" },
      { id: "lovable", status: "in-use" },
    ],
    units: [
      {
        id: "gateway",
        tier: "platform",
        path: "services/gateway",
        config: "services/gateway/wrangler.toml",
        releaseTarget: true,
      },
      {
        id: "web",
        tier: "workbench",
        path: "apps/web",
        config: "apps/web/wrangler.jsonc",
        releaseTarget: true,
      },
    ],
    deployers: [
      {
        id: "circleci-release",
        platform: "cloudflare",
        trigger: "manual",
        status: "primary",
        environments: ["production"],
        targets: "release-registry",
        evidence: [".circleci/config.yml#jobs.deploy-release"],
      },
      {
        id: "github-release-production",
        platform: "cloudflare",
        trigger: "manual",
        status: "fallback",
        environments: ["production"],
        targets: "release-registry",
        evidence: [".github/workflows/release-production.yml"],
      },
      {
        id: "vercel-git",
        platform: "vercel",
        tool: "vercel",
        trigger: "push",
        status: "active",
        vercelConfig: "vercel.json",
        branches: { dev: "preview", main: "production" },
        environments: ["preview", "production"],
        targets: ["web"],
        evidence: ["vercel.json"],
      },
    ],
    unmanaged: { wranglerConfigs: [], apps: [] },
  };
  const repo = {
    releaseTargets: [
      { name: "gateway", config: "services/gateway/wrangler.toml" },
      { name: "web", config: "apps/web/wrangler.jsonc" },
    ],
    vercel: {
      git: { deploymentEnabled: { "**": false, main: true, dev: true } },
      services: { web: { root: "apps/web" } },
    },
    workersBuilds: { bindings: [] },
    circleJobs: new Set(["gate", "deploy-release"]),
    workflows: [
      { file: ".github/workflows/gate.yml", publishes: false },
      { file: ".github/workflows/release-production.yml", publishes: true },
    ],
    wranglerConfigs: ["apps/web/wrangler.jsonc", "services/gateway/wrangler.toml"],
    apps: ["apps/web"],
    exists: (relative) => files.has(relative),
  };
  return { manifest, repo, files };
}

const deployer = (manifest, id) => manifest.deployers.find((entry) => entry.id === id);
const expectError = (result, pattern) =>
  assert.ok(
    result.errors.some((error) => pattern.test(error)),
    `expected ${pattern}, got:\n${result.errors.join("\n")}`
  );

test("accepts a central Platform release and a frontend deployed by its own tool", () => {
  const { manifest, repo } = fixture();
  const result = validateOwnership(manifest, repo);
  assert.deepEqual(result.errors, []);
  assert.equal(result.summary.platformUnits, 1);
  assert.equal(result.summary.frontendUnits, 1);
});

test("the Platform stays central: a frontend tool cannot deploy a platform unit", () => {
  const { manifest, repo } = fixture();
  manifest.deployers.push({
    id: "lovable-cloud",
    platform: "lovable",
    tool: "lovable",
    trigger: "publish",
    status: "active",
    environments: ["production"],
    targets: ["gateway"],
    evidence: ["vercel.json"],
  });
  expectError(
    validateOwnership(manifest, repo),
    /the Platform stays central; frontend tool lovable cannot deploy gateway/
  );
});

test("an external unit can be a workbench but never part of the Platform", () => {
  const { manifest, repo } = fixture();
  manifest.units.push({
    id: "lovable-workbenches",
    tier: "workbench",
    external: true,
    source: "Lovable project",
  });
  manifest.deployers.push({
    id: "lovable-cloud",
    platform: "lovable",
    tool: "lovable",
    trigger: "publish",
    status: "declared",
    environments: ["production"],
    targets: ["lovable-workbenches"],
    evidence: ["vercel.json"],
  });
  assert.deepEqual(validateOwnership(manifest, repo).errors, []);
  manifest.units.at(-1).tier = "platform";
  expectError(validateOwnership(manifest, repo), /external unit cannot be in the platform tier/);
});

test("platform production needs exactly one primary and no push publisher", () => {
  const { manifest, repo } = fixture();
  deployer(manifest, "circleci-release").status = "fallback";
  expectError(
    validateOwnership(manifest, repo),
    /gateway on cloudflare\/production: needs exactly one primary deployer, found 0/
  );

  const pushed = fixture();
  pushed.manifest.deployers.push({
    id: "workers-builds",
    platform: "cloudflare",
    trigger: "push",
    status: "legacy",
    environments: ["production"],
    targets: ["gateway"],
    evidence: ["vercel.json"],
  });
  expectError(
    validateOwnership(pushed.manifest, pushed.repo),
    /workers-builds: gateway cannot be published automatically on push/
  );
  deployer(pushed.manifest, "workers-builds").status = "retired";
  assert.deepEqual(validateOwnership(pushed.manifest, pushed.repo).errors, []);
});

test("direct Cloudflare Git Linking is accepted as primary only when prod bindings use version upload", () => {
  const { manifest, repo, files } = fixture();
  files.add("config/deployments/cloudflare-workers-builds.json");
  deployer(manifest, "circleci-release").status = "fallback";
  manifest.deployers.push({
    id: "cloudflare-workers-builds",
    platform: "cloudflare",
    trigger: "push",
    status: "primary",
    environments: ["test", "production"],
    targets: "release-registry",
    evidence: ["config/deployments/cloudflare-workers-builds.json"],
  });
  repo.workersBuilds = {
    bindings: [
      {
        worker: "spineworkspace-gateway",
        service: "gateway",
        environment: "prod",
        deployCommand: "bash scripts/cloudflare-workers-build.sh gateway prod upload",
      },
    ],
  };
  assert.deepEqual(validateOwnership(manifest, repo).errors, []);

  repo.workersBuilds.bindings[0].deployCommand = "bash scripts/cloudflare-workers-build.sh gateway prod deploy";
  expectError(
    validateOwnership(manifest, repo),
    /cloudflare-workers-builds: gateway cannot be published automatically on push/
  );
});

test("a frontend lane keeps one automatic deployer", () => {
  const { manifest, repo } = fixture();
  manifest.deployers.push({
    id: "second-vercel-project",
    platform: "vercel",
    tool: "vercel",
    trigger: "push",
    status: "declared",
    environments: ["production"],
    targets: ["web"],
    evidence: ["vercel.json"],
  });
  expectError(
    validateOwnership(manifest, repo),
    /web on vercel\/production: 2 automatic deployers/
  );
});

test("every Wrangler config, app and publishing workflow needs a declared owner", () => {
  const { manifest, repo, files } = fixture();
  files.add("services/new-worker/wrangler.toml");
  repo.wranglerConfigs.push("services/new-worker/wrangler.toml");
  repo.apps.push("apps/new-app");
  repo.workflows.push({ file: ".github/workflows/ship.yml", publishes: true });
  const result = validateOwnership(manifest, repo);
  expectError(result, /services\/new-worker\/wrangler\.toml: Wrangler config has no owner/);
  expectError(result, /apps\/new-app: app has no owner/);
  expectError(result, /\.github\/workflows\/ship\.yml can publish, but no deployer declares it/);

  manifest.unmanaged.wranglerConfigs.push({
    config: "services/new-worker/wrangler.toml",
    reason: "Not deployed yet.",
  });
  manifest.unmanaged.apps.push({ path: "apps/new-app", reason: "No deployment configuration." });
  manifest.deployers.push({
    id: "ship",
    platform: "cloudflare",
    trigger: "manual",
    status: "legacy",
    environments: ["production"],
    targets: ["web"],
    evidence: [".github/workflows/ship.yml"],
  });
  files.add(".github/workflows/ship.yml");
  assert.deepEqual(validateOwnership(manifest, repo).errors, []);
});

test("release targets and units agree", () => {
  const { manifest, repo } = fixture();
  repo.releaseTargets.push({ name: "pipeline", config: "services/pipeline/wrangler.toml" });
  expectError(validateOwnership(manifest, repo), /release target pipeline has no unit/);

  const mismatch = fixture();
  mismatch.repo.releaseTargets[0].config = "services/gateway/wrangler.prod.toml";
  expectError(
    validateOwnership(mismatch.manifest, mismatch.repo),
    /gateway: unit config .* differs from release config/
  );
});

test("the Vercel deployer follows vercel.json branches and services", () => {
  const { manifest, repo } = fixture();
  repo.vercel.git.deploymentEnabled.staging = true;
  expectError(
    validateOwnership(manifest, repo),
    /vercel-git: branches \[dev, main\] differ from vercel\.json git\.deploymentEnabled \[dev, main, staging\]/
  );

  const service = fixture();
  service.repo.vercel.services.marketing = { root: "apps/marketing" };
  expectError(
    validateOwnership(service.manifest, service.repo),
    /vercel\.json service rooted at apps\/marketing has no unit/
  );
});

test("declared evidence, CircleCI jobs and targets must still exist", () => {
  const { manifest, repo } = fixture();
  deployer(manifest, "circleci-release").evidence = [
    ".circleci/config.yml#jobs.publish-everything",
  ];
  deployer(manifest, "vercel-git").targets = ["web", "portal"];
  deployer(manifest, "github-release-production").evidence = [".github/workflows/removed.yml"];
  const result = validateOwnership(manifest, repo);
  expectError(result, /circleci-release: CircleCI job publish-everything does not exist/);
  expectError(result, /vercel-git: target portal is not a declared unit/);
  expectError(
    result,
    /github-release-production: evidence \.github\/workflows\/removed\.yml does not exist/
  );
});

test("legacy publishers, unverified dashboards and split production hosting are reported, not failed", () => {
  const { manifest, repo } = fixture();
  manifest.deployers.push(
    {
      id: "pages",
      platform: "cloudflare-pages",
      trigger: "manual",
      status: "legacy",
      environments: ["production"],
      targets: ["web"],
      evidence: [".github/workflows/release-production.yml"],
    },
    {
      id: "workers-builds",
      platform: "cloudflare",
      trigger: "push",
      status: "retired",
      configured: "dashboard",
      environments: ["production"],
      targets: ["gateway"],
      evidence: ["vercel.json"],
    }
  );
  const result = validateOwnership(manifest, repo);
  assert.deepEqual(result.errors, []);
  assert.ok(
    result.warnings.some((warning) => /pages .* is legacy but can still publish web/.test(warning))
  );
  assert.ok(
    result.warnings.some((warning) =>
      /workers-builds is retired in source; confirm on cloudflare/.test(warning)
    )
  );
  assert.ok(
    result.warnings.some((warning) =>
      /web is deployed to production on cloudflare, vercel/.test(warning)
    )
  );
});

test("the repository manifest matches the repository", async () => {
  const manifest = JSON.parse(readFileSync(new URL(`../../${MANIFEST}`, import.meta.url), "utf8"));
  const result = validateOwnership(manifest, await loadRepository());
  assert.deepEqual(result.errors, []);
  assert.equal(result.summary.platformUnits, 23);
});
