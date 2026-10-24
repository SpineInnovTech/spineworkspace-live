import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import { parse } from "yaml";

const root = fileURLToPath(new URL("../../", import.meta.url));
const publicKeys = ["API_BASE_URL", "STREAM_URL", "POSTHOG_KEY", "SENTRY_DSN", "LANDING_URL", "DESCOPE_PROJECT_ID"];

function runPublisher(overrides = {}) {
  const temporary = mkdtempSync(path.join(tmpdir(), "frontend-publisher-"));
  const log = path.join(temporary, "calls.jsonl");
  const executable = path.join(temporary, "pnpm");
  writeFileSync(executable, `#!${process.execPath}\n` + `
import fs from "node:fs";
const args = process.argv.slice(2);
const environment = Object.fromEntries(Object.entries(process.env).filter(([key]) => key.startsWith("NEXT_PUBLIC_") || key.startsWith("NEXT_PRIVATE_")));
fs.appendFileSync(process.env.PUBLISH_TEST_LOG, JSON.stringify({ args, environment }) + "\\n");
if (process.env.PUBLISH_TEST_FAIL_GATE === "true" && args.includes("test:workbench-recovery")) process.exit(41);
if (process.env.PUBLISH_TEST_FAIL_OPENNEXT === "true" && args.includes("opennextjs-cloudflare") && args.includes("build")) process.exit(43);
if (process.env.PUBLISH_TEST_FAIL_BUILD === "true" && args.includes("build")) process.exit(42);
`, { mode: 0o755 });
  // Do not let a test remove another release session's shared planning marker.
  writeFileSync(path.join(temporary, "rm"), "#!/usr/bin/env bash\nexit 0\n", { mode: 0o755 });
  const environment = { ...process.env };
  for (const key of publicKeys) {
    delete environment[`NEXT_PUBLIC_${key}`];
    delete environment[`VITE_${key}`];
  }
  try {
    const result = spawnSync("bash", ["scripts/circleci/publish-surface.sh"], {
      cwd: root,
      encoding: "utf8",
      env: {
        ...environment,
        PATH: `${temporary}${path.delimiter}${process.env.PATH}`,
        PUBLISH_TEST_LOG: log,
        COMPONENT: "pages",
        PAGES_TARGET: "web",
        ENVIRONMENT: "dev",
        DRY_RUN: "true",
        ...overrides,
      },
    });
    assert.ifError(result.error);
    let calls = [];
    try { calls = readFileSync(log, "utf8").trim().split("\n").filter(Boolean).map(JSON.parse); }
    catch (error) { if (error.code !== "ENOENT") throw error; }
    return { ...result, calls };
  } finally {
    rmSync(temporary, { recursive: true, force: true });
  }
}

for (const target of ["web", "marketing"]) {
  for (const environment of ["dev", "prod"]) {
    for (const dryRun of ["true", "false"]) {
      test(`${target} ${environment} ${dryRun === "true" ? "dry run" : "publish"} uses its existing Worker configuration`, () => {
        const result = runPublisher({ PAGES_TARGET: target, ENVIRONMENT: environment, DRY_RUN: dryRun });
        if (environment === "prod" && dryRun === "false") {
          assert.notEqual(result.status, 0);
          assert.match(result.stderr, /manual GitHub frontend workflow/);
          assert.deepEqual(result.calls, []);
          return;
        }
        assert.equal(result.status, 0, result.stderr);
        const prefix = ["--filter", `@spineworkspace/${target}`, "exec"];
        const selection = environment === "prod" ? ["--env", "prod"] : [];
        assert.deepEqual(result.calls.map(({ args }) => args), [
          ["run", "test:workbench-recovery"],
          ["--filter", "@spineworkspace/contracts", "build"],
          [...prefix, "opennextjs-cloudflare", "build", ...selection],
          [...prefix, "tsc", "--noEmit"],
          dryRun === "true"
            ? [...prefix, "wrangler", "deploy", ...selection, "--dry-run"]
            : [...prefix, "opennextjs-cloudflare", "deploy"],
        ]);
        for (const call of result.calls) {
          assert.equal(call.environment.NEXT_PRIVATE_STANDALONE, "true");
          assert.equal(call.environment.NEXT_PRIVATE_OUTPUT_TRACE_ROOT, root.replace(/\/$/, ""));
          assert.equal(call.args.includes("pages"), false);
        }
      });
    }
  }
}

test("web build preserves current public values and accepts legacy CI secret names", () => {
  const result = runPublisher({
    NEXT_PUBLIC_API_BASE_URL: "https://current.invalid",
    VITE_API_BASE_URL: "https://legacy.invalid",
    VITE_DESCOPE_PROJECT_ID: "public-project-id",
  });
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.calls[0].environment.NEXT_PUBLIC_API_BASE_URL, "https://current.invalid");
  assert.equal(result.calls[0].environment.NEXT_PUBLIC_DESCOPE_PROJECT_ID, "public-project-id");
});

test("production alias resolves to the existing prod Worker configuration", () => {
  const result = runPublisher({ ENVIRONMENT: "production" });
  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(result.calls[2].args.slice(-2), ["--env", "prod"]);
});

test("a failed shared contracts build prevents the frontend build and publication", () => {
  const result = runPublisher({ DRY_RUN: "false", PUBLISH_TEST_FAIL_BUILD: "true" });
  assert.equal(result.status, 42);
  assert.equal(result.calls.length, 2);
  assert.deepEqual(result.calls[1].args, ["--filter", "@spineworkspace/contracts", "build"]);
});

for (const [label, overrides, message] of [
  ["retired environment", { ENVIRONMENT: "test" }, /inactive/],
  ["retired auth frontend", { PAGES_TARGET: "auth" }, /Auth browser entry is owned by web/],
  ["unknown frontend", { PAGES_TARGET: "other" }, /invalid frontend target/],
  ["invalid dry-run mode", { DRY_RUN: "yes" }, /DRY_RUN must be true or false/],
]) {
  test(`${label} fails before any deployment tool runs`, () => {
    const result = runPublisher(overrides);
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, message);
    assert.deepEqual(result.calls, []);
  });
}

test("the manual frontend workflow preserves protected production authorization", () => {
  const workflow = parse(readFileSync(path.join(root, ".github/workflows/deploy-cloudflare.yml"), "utf8"));
  assert.deepEqual(Object.keys(workflow.on), ["workflow_dispatch"]);
  const job = workflow.jobs["validate-and-release"];
  assert.match(job.environment, /inputs\.environment == 'production' && 'production'/);
  const authorization = job.steps.find((step) => step.name === "Validate production authorization");
  assert.match(authorization.if, /inputs\.environment == 'production'/);
  assert.match(authorization.run, /refs\/heads\/main/);
  assert.match(authorization.run, /inputs\.confirm_production/);
  assert.match(authorization.run, /-z "\$TEST_RELEASE_EVIDENCE"/);
  const publish = job.steps.find((step) => step.run === "bash scripts/circleci/publish-surface.sh");
  assert.ok(publish);
  assert.ok(job.steps.indexOf(authorization) < job.steps.indexOf(publish));
  assert.equal(publish.env.COMPONENT, "pages");
  assert.match(publish.env.DRY_RUN, /inputs\.dry_run/);
});


test("failed runtime-preservation gate prevents the frontend build and publication", () => {
  const result = runPublisher({ DRY_RUN: "false", PUBLISH_TEST_FAIL_GATE: "true" });
  assert.equal(result.status, 41);
  assert.deepEqual(result.calls.map(call => call.args), [["run", "test:workbench-recovery"]]);
});

test("frontend workflows pin source, require preservation tests, fence active versions and retain rollback", () => {
  const workflow = parse(readFileSync(path.join(root, ".github/workflows/deploy-cloudflare.yml"), "utf8"));
  const job = workflow.jobs["validate-and-release"];
  const checkout = job.steps.find(step => step.uses === "actions/checkout@v4");
  assert.match(checkout.with.ref, /github.sha/); assert.equal(checkout.with["fetch-depth"], 0);
  const publish = job.steps.find(step => step.run === "bash scripts/circleci/publish-surface.sh");
  assert.match(publish.env.FRONTEND_RELEASE_SHA, /github.sha/);
  assert.match(publish.env.FRONTEND_EXPECTED_ACTIVE_VERSION, /inputs.expected_active_version/);
  assert.ok(job.steps.some(step => step.uses === "actions/upload-artifact@v4" && step.with.path.endsWith("receipt.json")));
  const ci = parse(readFileSync(path.join(root, ".github/workflows/ci.yml"), "utf8"));
  assert.equal(ci.jobs["workbench-recovery"]["continue-on-error"], undefined);
  assert.ok(ci.jobs["workbench-recovery"].steps.some(step => step.run === "pnpm run test:workbench-recovery"));
  const circle = readFileSync(path.join(root, ".circleci/config.yml"), "utf8");
  assert.match(circle, /Workbench runtime preservation \(hard gate\)[\s\S]*?command: pnpm run test:workbench-recovery/);
  const train = readFileSync(path.join(root, "scripts/release/circleci-production.sh"), "utf8");
  assert.doesNotMatch(train, /opennextjs-cloudflare deploy/);
  assert.match(train, /services.filter\(s=>s!=="web"\)/);
});


test("app package production shortcuts delegate to the guarded publisher", () => {
  for (const app of ["web", "marketing"]) {
    const pkg = JSON.parse(readFileSync(path.join(root, `apps/${app}/package.json`), "utf8"));
    assert.match(pkg.scripts["deploy:cf:prod"], /scripts\/circleci\/publish-surface.sh/);
    assert.doesNotMatch(pkg.scripts["deploy:cf:prod"], /opennextjs-cloudflare deploy|wrangler deploy/);
  }
});


test("production web obtains public build defaults from its existing Wrangler authority", () => {
  const result = runPublisher({ ENVIRONMENT: "prod" });
  assert.equal(result.status, 0, result.stderr);
  const source = readFileSync(path.join(root, "apps/web/wrangler.jsonc"), "utf8");
  const variables = source.match(/"NEXT_PUBLIC_DESCOPE_PROJECT_ID": "([^"]+)"/)[1];
  assert.equal(result.calls[1].environment.NEXT_PUBLIC_DESCOPE_PROJECT_ID, variables);
  assert.ok(result.calls[1].environment.NEXT_PUBLIC_GATEWAY_URL.startsWith("https://"));
});


test("a failed OpenNext build after contracts never reaches typecheck or publication", () => {
  const result = runPublisher({ DRY_RUN: "false", PUBLISH_TEST_FAIL_OPENNEXT: "true" });
  assert.equal(result.status, 43);
  assert.equal(result.calls.length, 3);
  assert.deepEqual(result.calls[1].args, ["--filter", "@spineworkspace/contracts", "build"]);
  assert.equal(result.calls[2].args.includes("opennextjs-cloudflare"), true);
});
test("standalone production frontend build shortcuts prepare shared contracts", () => {
  for (const app of ["web", "marketing"]) {
    const pkg = JSON.parse(readFileSync(path.join(root, `apps/${app}/package.json`), "utf8"));
    assert.match(pkg.scripts["build:cf:prod"], /^pnpm --filter @spineworkspace\/contracts build && /);
  }
});
