import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { describe, test } from "node:test";
import { mkdtemp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  SERVICES,
  requireCommitSha,
  selectTargets,
  releaseTarget,
  readReleaseTargetConfigs,
  validateReleaseTargetConfigs,
} from "./circleci-release-plan.mjs";

describe("circleci-release-plan", () => {
  test("a documentation-only change does not rebuild or deploy", () => {
    assert.deepEqual(selectTargets(["docs/operations/notes.md"]), []);
  });

  test("one backend service change selects exactly that service", () => {
    assert.deepEqual(selectTargets(["services/hermes/src/index.ts"]), [
      "hermes",
    ]);
  });

  test("Loader is released independently and survives shared dependency selection", () => {
    assert.deepEqual(selectTargets(["services/loader/src/index.ts"]), [
      "loader",
    ]);
    assert.ok(
      selectTargets([
        "services/loader/src/index.ts",
        "packages/connectors/src/sync.ts",
      ]).includes("loader"),
    );
    assert.ok(selectTargets(["pnpm-lock.yaml"]).includes("loader"));
  });

  test("web-only changes do not trigger backend deploys", () => {
    assert.deepEqual(selectTargets(["apps/web/app/page.tsx"]), ["web"]);
  });

  test("marketing changes select marketing and shared frontend changes retain both apps", () => {
    assert.deepEqual(selectTargets(["apps/marketing/app/page.tsx"]), [
      "marketing",
    ]);
    assert.deepEqual(
      selectTargets(["apps/web/app/page.tsx", "apps/marketing/app/page.tsx"]),
      ["marketing", "web"],
    );
    assert.ok(
      selectTargets([
        "packages/workbench-config/src/solution-entry-contract.ts",
      ]).includes("marketing"),
    );
  });

  for (const service of ["spine", "govern", "signals"]) {
    test(`${service} changes include the actual Worker and its consumers`, () => {
      const targets = selectTargets([`services/${service}/src/index.ts`]);
      assert.ok(targets.includes(service));
      assert.ok(targets.includes("gateway"));
      assert.ok(targets.indexOf(service) < targets.indexOf("gateway"));
      assert.ok(targets.indexOf(service) < targets.indexOf("web"));
      assert.ok(selectTargets(["pnpm-lock.yaml"]).includes(service));
    });
  }

  for (const service of [
    "admin",
    "billing",
    "tenants",
    "normalizer",
    "context",
    "task-management",
    "twin-orchestrator",
    "twin-local",
    "schema-ai",
    "webhook-ingress",
    "provider-management-mcp",
    "integration-management-mcp",
    "ai-provider-mcp",
    "deployment-mcp",
    "projection",
    "one-access",
    "capability",
    "folder-watcher",
    "huggingface-inference",
    "marketplace-installation",
    "session-logs",
    "store",
    "telemetry",
    "workbench",
    "agent-registry",
    "core-engine",
  ]) {
    test(`${service} cannot disappear behind a consumer or shared dependency release`, () => {
      const path = `services/${service}/src/index.ts`;
      assert.throws(() => selectTargets([path]), /Unmapped service/);
      assert.throws(
        () => selectTargets([path, "pnpm-lock.yaml"]),
        /Unmapped service/,
      );
    });
  }

  test("conformance test tooling does not trigger releases", () => {
    assert.deepEqual(selectTargets(["services/conformance/src/check.ts"]), []);
  });

  test("shared dependency changes conservatively select all mapped services", () => {
    assert.deepEqual(
      selectTargets(["packages/contracts/src/index.ts"]),
      SERVICES,
    );
  });

  test("unmapped backend changes fail closed", () => {
    assert.throws(
      () => selectTargets(["services/new-worker/src/index.ts"]),
      /Unmapped service/,
    );
  });

  test("commit hashes must be immutable full SHAs", () => {
    assert.equal(requireCommitSha("a".repeat(40)), "a".repeat(40));
    assert.throws(() => requireCommitSha("main"), /full commit SHA/);
  });
});

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
function fixtureConfig(name = "spineworkspace-signals") {
  return {
    name,
    main: "src/index.ts",
    env: {
      test: { name: `${name}-test` },
      prod: { name },
    },
  };
}

test("backend and frontend targets resolve to their actual config types", () => {
  assert.deepEqual(releaseTarget("signals"), {
    type: "backend",
    config: "services/signals/wrangler.toml",
  });
  assert.deepEqual(releaseTarget("marketing"), {
    type: "frontend",
    config: "apps/marketing/wrangler.jsonc",
  });
  assert.deepEqual(releaseTarget("web"), {
    type: "frontend",
    config: "apps/web/wrangler.jsonc",
  });
  assert.throws(() => releaseTarget("tenants"), /Unsupported release target/);
});

test("every selected inventory target has explicit, distinct TEST and prod identities", () => {
  const configs = readReleaseTargetConfigs(SERVICES, root);
  assert.deepEqual(validateReleaseTargetConfigs(configs, "test"), []);
  assert.deepEqual(validateReleaseTargetConfigs(configs, "prod"), []);
  assert.equal(configs.signals.env.prod.name, "spineworkspace-signals");
});

test("legacy production table or root name cannot substitute for env.prod", () => {
  const config = fixtureConfig();
  config.env.production = config.env.prod;
  delete config.env.prod;
  assert.deepEqual(validateReleaseTargetConfigs({ signals: config }, "prod"), [
    "signals: missing explicit env.prod",
  ]);
});

test("production config is valid without a retired TEST lane", () => {
  const config = fixtureConfig();
  delete config.env.test;
  config.env.dev = { name: "spineworkspace-signals-dev" };
  assert.deepEqual(validateReleaseTargetConfigs({ signals: config }, "prod"), []);
  config.env.dev.name = config.env.prod.name;
  assert.ok(validateReleaseTargetConfigs({ signals: config }, "prod").includes(
    "signals: dev and production share a Worker identity"));
});

test("a development Worker cannot be selected as production", () => {
  for (const suffix of ["dev", "staging"]) {
    const config = fixtureConfig(`spineworkspace-signals-${suffix}`);
    assert.ok(validateReleaseTargetConfigs({ signals: config }, "prod").includes(
      "signals: production Worker cannot be a development Worker"));
  }
});

test("actual production planner accepts prod-only configs without provisioning TEST", async (t) => {
  const directory = await mkdtemp(join(tmpdir(), "release-prod-only-"));
  t.after(() => rm(directory, { recursive: true, force: true }));
  const git = (...args) => {
    const result = spawnSync("git", args, { cwd: directory, encoding: "utf8" });
    assert.equal(result.status, 0, result.stderr); return result.stdout.trim();
  };
  git("init", "--quiet", "--initial-branch=main");
  await mkdir(join(directory, "services/signals"), { recursive: true });
  await writeFile(join(directory, "services/signals/wrangler.toml"),
    'main = "src/index.ts"\n[env.prod]\nname = "spineworkspace-signals"\n');
  git("add", ".");
  git("-c", "user.name=Release Test", "-c", "user.email=release-test@example.invalid",
    "commit", "--quiet", "-m", "candidate");
  const result = spawnSync(process.execPath,
    [join(root, "scripts/release/circleci-release-plan.mjs"), "--output", join(directory, "plan.json")], {
      cwd: directory, encoding: "utf8", env: { PATH: process.env.PATH,
        RELEASE_MODE: "hotfix", RELEASE_SERVICE: "signals", RELEASE_REASON: "reviewed candidate",
        CIRCLE_BRANCH: "main", CIRCLE_SHA1: git("rev-parse", "HEAD") },
    });
  assert.equal(result.status, 0, result.stderr);
  const plan = JSON.parse(await readFile(join(directory, "plan.json"), "utf8"));
  assert.deepEqual(plan.services, ["signals"]);
  assert.equal(plan.sha, git("rev-parse", "HEAD"));
});

test("a Worker config accidentally placed inside observability is rejected", () => {
  const config = fixtureConfig();
  config.observability = { traces: { main: config.main } };
  delete config.main;
  assert.ok(
    validateReleaseTargetConfigs({ signals: config }, "prod").includes(
      "signals: missing Worker entry point",
    ),
  );
});

for (const [field, value] of [
  ["name", null],
  ["name", []],
  ["name", 42],
  ["main", null],
  ["main", {}],
  ["main", []],
]) {
  test(`invalid ${field} type ${JSON.stringify(value)} fails closed`, () => {
    const config = fixtureConfig();
    config.env.prod[field] = value;
    if (field === "main") delete config.main;
    assert.ok(
      validateReleaseTargetConfigs({ signals: config }, "prod").length > 0,
    );
  });
}

test("array-valued environment is not a named lane", () => {
  const config = fixtureConfig();
  config.env.prod = [];
  assert.deepEqual(validateReleaseTargetConfigs({ signals: config }, "prod"), [
    "signals: missing explicit env.prod",
  ]);
});

test("TEST and production must not resolve to the same or opposite-lane Worker", () => {
  const config = fixtureConfig();
  config.env.prod.name = config.env.test.name;
  const errors = validateReleaseTargetConfigs({ signals: config }, "prod");
  assert.ok(
    errors.includes("signals: production Worker cannot be a TEST Worker"),
  );
  assert.ok(
    errors.includes("signals: TEST and production share a Worker identity"),
  );
  config.env.test.name = "spineworkspace-signals";
  assert.ok(
    validateReleaseTargetConfigs({ signals: config }, "test").includes(
      "signals: TEST Worker must end in -test",
    ),
  );
});

test("unsupported targets and environments cannot produce a valid plan", () => {
  assert.deepEqual(
    validateReleaseTargetConfigs({ tenants: fixtureConfig() }, "prod"),
    ["tenants: unsupported release target"],
  );
  assert.deepEqual(
    validateReleaseTargetConfigs({ signals: fixtureConfig() }, "production"),
    ["Expected test or prod environment"],
  );
});

test("adding a Worker config to exempt test tooling requires inventory review", () => {
  for (const extension of ["toml", "json", "jsonc"]) {
    assert.throws(
      () => selectTargets([`services/conformance/wrangler.${extension}`]),
      /Unmapped service/,
    );
  }
});

test("config reader parses actual TOML and JSONC rather than service-name text", async (t) => {
  const directory = await mkdtemp(join(tmpdir(), "release-target-types-"));
  t.after(() => rm(directory, { recursive: true, force: true }));
  await mkdir(join(directory, "services/signals"), { recursive: true });
  await mkdir(join(directory, "apps/marketing"), { recursive: true });
  await writeFile(
    join(directory, "services/signals/wrangler.toml"),
    `
name = "spineworkspace-signals"
main = "src/index.ts"
[env.test]
name = "spineworkspace-signals-test"
# [env.prod]
# name = "spineworkspace-signals"
[env.production]
name = "spineworkspace-signals"
`,
  );
  await writeFile(
    join(directory, "apps/marketing/wrangler.jsonc"),
    `{
    // OpenNext is a frontend Worker, not a services directory.
    "name": "spineworkspace-marketing",
    "main": ".open-next/worker.js",
    "env": {
      "test": { "name": "spineworkspace-marketing-test" },
      "prod": { "name": "spineworkspace-marketing" }
    }
  }`,
  );
  const configs = readReleaseTargetConfigs(["signals", "marketing"], directory);
  assert.deepEqual(validateReleaseTargetConfigs(configs, "test"), []);
  assert.deepEqual(validateReleaseTargetConfigs(configs, "prod"), [
    "signals: missing explicit env.prod",
  ]);
});

test("daily planning rejects a deleted unsupported Worker instead of publishing an empty plan", async (t) => {
  const directory = await mkdtemp(join(tmpdir(), "release-deleted-worker-"));
  t.after(() => rm(directory, { recursive: true, force: true }));
  const git = (...args) => {
    const result = spawnSync("git", args, { cwd: directory, encoding: "utf8" });
    assert.equal(result.status, 0, result.stderr);
    return result.stdout.trim();
  };
  git("init", "--quiet", "--initial-branch=main");
  await mkdir(join(directory, "services/tenants/src"), { recursive: true });
  await writeFile(
    join(directory, "services/tenants/src/obsolete.ts"),
    "export const obsolete = true;\n",
  );
  git("add", ".");
  git(
    "-c",
    "user.name=Release Test",
    "-c",
    "user.email=release-test@example.invalid",
    "commit",
    "--quiet",
    "-m",
    "baseline",
  );
  git("tag", "spine-prod-20261027T000000Z");
  await rm(join(directory, "services/tenants/src/obsolete.ts"));
  git("add", "-u");
  git(
    "-c",
    "user.name=Release Test",
    "-c",
    "user.email=release-test@example.invalid",
    "commit",
    "--quiet",
    "-m",
    "remove standalone source",
  );
  const result = spawnSync(
    process.execPath,
    [
      join(root, "scripts/release/circleci-release-plan.mjs"),
      "--output",
      join(directory, "plan.json"),
    ],
    {
      cwd: directory,
      encoding: "utf8",
      env: {
        ...process.env,
        RELEASE_MODE: "daily",
        CIRCLE_BRANCH: "main",
        CIRCLE_SHA1: git("rev-parse", "HEAD"),
      },
    },
  );
  assert.equal(result.status, 1);
  assert.match(
    result.stderr,
    /Unmapped service changes.*services\/tenants\/src\/obsolete.ts/,
  );
  await assert.rejects(
    readFile(join(directory, "plan.json")),
    (error) => error.code === "ENOENT",
  );
});

test("a frontend name cannot disguise an unsupported backend source directory", () => {
  for (const target of ["web", "marketing"]) {
    assert.throws(
      () => selectTargets([`services/${target}/src/index.ts`]),
      /Unmapped service/,
    );
    assert.throws(
      () =>
        selectTargets([`services/${target}/src/index.ts`, "pnpm-lock.yaml"]),
      /Unmapped service/,
    );
  }
});

test("an explicitly null lane entrypoint cannot inherit a valid root main", () => {
  const config = fixtureConfig();
  config.env.prod.main = null;
  assert.deepEqual(validateReleaseTargetConfigs({ signals: config }, "prod"), [
    "signals: missing Worker entry point",
  ]);
});
