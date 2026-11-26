import assert from "node:assert/strict";
import test from "node:test";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { parse } from "yaml";
import {
  BROWSER_SUITES,
  ROOT,
  SCOPES,
  assertBrowserProof,
  runVerification,
  verificationEnvironment,
} from "./run-verification.mjs";

function browserReport() {
  return {
    stats: { expected: BROWSER_SUITES.length, unexpected: 0, skipped: 0, flaky: 0 },
    suites: BROWSER_SUITES.map((file) => ({
      file,
      specs: [{ file, tests: [{ expectedStatus: "passed", results: [{ status: "passed" }] }] }],
    })),
    errors: [],
  };
}
function fixture(t) {
  const output = mkdtempSync(join(tmpdir(), "spine-verification-"));
  t.after(() => rmSync(output, { recursive: true, force: true }));
  const calls = [];
  const execute = (command, args, options) => {
    calls.push({ command, args, options });
    if (args.includes("playwright"))
      writeFileSync(options.env.PLAYWRIGHT_JSON_OUTPUT_NAME, JSON.stringify(browserReport()));
    return { status: 0 };
  };
  return {
    output,
    calls,
    execute,
    report: () => JSON.parse(readFileSync(join(output, "verification.json"), "utf8")),
  };
}

test("fixture processes cannot inherit ambient credentials, remote origins or runtime hooks", () => {
  const source = Object.fromEntries(
    [
      "DATABASE_URL",
      "DATABASE_URL_UNPOOLED",
      "NEON_CZ_TEST_DATABASE_URL",
      "NANGO_SECRET_KEY",
      "CLOUDFLARE_API_TOKEN",
      "DESCOPE_MANAGEMENT_KEY",
      "GITHUB_TOKEN",
      "UNRECOGNIZED_HOST_SECRET",
      "BASE_URL",
      "IW_GATEWAY_URL",
      "PLAYWRIGHT_BASE_URL",
      "NODE_OPTIONS",
    ].map((name) => [name, "must-not-reach-fixtures"])
  );
  const env = verificationEnvironment("candidate-fixtures", {
    ...source,
    PATH: "/usr/bin",
    HOME: "/tmp/home",
  });
  assert.ok(!Object.values(env).includes("must-not-reach-fixtures"));
  assert.equal(env.BASE_URL, "http://localhost:3000");
  assert.equal(env.PLAYWRIGHT_GOVERNED, "1");
  assert.equal(env.DATABASE_URL, "");
  assert.equal(env.NANGO_SECRET_KEY, "");
  assert.equal(env.PATH, "/usr/bin");
});

test("verification preserves the configured proxy and trust transport", () => {
  const source = {
    HTTPS_PROXY: "http://proxy.invalid:8080",
    NO_PROXY: "localhost,127.0.0.1",
    NODE_EXTRA_CA_CERTS: "/tmp/ca.pem",
  };
  for (const scope of SCOPES) {
    const env = verificationEnvironment(scope, source);
    for (const [key, value] of Object.entries(source)) assert.equal(env[key], value);
  }
});

test("candidate verification executes real local proofs and explicit serial browser suites", (t) => {
  const f = fixture(t);
  const result = runVerification("candidate-fixtures", f);
  assert.equal(result.status, "passed");
  assert.ok(
    f.calls.some(
      (call) =>
        call.command === "node" && call.args[0] === "scripts/validate/check-full-stack-wiring-proofs.mjs"
    )
  );
  const browser = f.calls.at(-1);
  assert.deepEqual(browser.args.slice(0, 5), [
    "exec",
    "playwright",
    "test",
    "--config",
    "tests/playwright/playwright.config.ts",
  ]);
  for (const required of ["--project=ui", "--workers=1", "--retries=0", ...BROWSER_SUITES])
    assert.ok(browser.args.includes(required));
  assert.equal(result.authenticatedJourney, "not_verified");
  assert.equal(result.productionReadiness, "not_established");
});

for (const failure of ["integration", "browser", "spawn"]) {
  test(`${failure} failure stops candidate verification and is recorded`, (t) => {
    const f = fixture(t);
    const execute = (command, args, options) => {
      if (
        (failure === "integration" && args[0] === "scripts/validate/check-full-stack-wiring-proofs.mjs") ||
        (failure === "browser" && args.includes("playwright")) ||
        failure === "spawn"
      ) {
        return failure === "spawn"
          ? { status: null, error: new Error("spawn failed") }
          : { status: 23 };
      }
      return f.execute(command, args, options);
    };
    assert.throws(
      () => runVerification("candidate-fixtures", { ...f, execute }),
      /Verification failed:/
    );
    assert.equal(f.report().status, "failed");
    assert.equal(f.report().steps.at(-1).status, "failed");
    if (failure !== "browser") assert.ok(!f.calls.some((call) => call.args.includes("playwright")));
  });
}

test("missing required files fail before any command, even when other filters would match", (t) => {
  const f = fixture(t);
  assert.throws(
    () => runVerification("candidate-fixtures", { ...f, root: f.output }),
    /Missing required verification input/
  );
  assert.equal(f.calls.length, 0);
  assert.equal(f.report().status, "failed");
});

test("a stale browser report cannot stand in for this run", (t) => {
  const f = fixture(t);
  writeFileSync(join(f.output, "browser.json"), JSON.stringify(browserReport()));
  assert.throws(
    () => runVerification("candidate-fixtures", { ...f, execute: () => ({ status: 0 }) }),
    /ENOENT/
  );
  assert.equal(f.report().status, "failed");
});

for (const [field, value] of [
  ["expected", 0],
  ["expected", undefined],
  ["unexpected", 1],
  ["skipped", 1],
  ["flaky", 1],
]) {
  test(`browser report rejects ${field}=${value}`, () => {
    const report = browserReport();
    report.stats[field] = value;
    assert.throws(() => assertBrowserProof(report), /requires executed passing tests/);
  });
}
test("successful browser exit must still cover every required suite", () => {
  const report = browserReport();
  report.suites.pop();
  assert.throws(
    () => assertBrowserProof(report),
    /Required candidate browser suite did not execute/
  );
});
test("discovery-only and expected-failure tests do not count as passing evidence", () => {
  const report = browserReport();
  report.suites[0].specs[0].tests[0].results = [];
  assert.throws(() => assertBrowserProof(report), /unproven test/);
  report.suites[0].specs[0].tests[0] = {
    expectedStatus: "failed",
    results: [{ status: "failed" }],
  };
  assert.throws(() => assertBrowserProof(report), /unproven test/);
});

test("production scope only invokes existing read-only prod entry smoke and never claims acceptance", (t) => {
  const f = fixture(t);
  const result = runVerification("production-entry-smoke", f);
  assert.deepEqual(
    f.calls.map(({ command, args }) => [command, ...args]),
    [
      ["node", "scripts/circleci/frontend-smoke.mjs", "web", "prod"],
      ["node", "scripts/circleci/frontend-smoke.mjs", "marketing", "prod"],
    ]
  );
  assert.equal(result.authenticatedJourney, "not_verified");
  assert.equal(result.deployedCandidateIdentity, "not_verified");
  assert.equal(result.productionReadiness, "not_established");
});
test("a production smoke failure is not swallowed", (t) => {
  const f = fixture(t);
  assert.throws(
    () => runVerification("production-entry-smoke", { ...f, execute: () => ({ status: 7 }) }),
    /Verification failed/
  );
  assert.equal(f.report().status, "failed");
  assert.equal(f.report().steps.length, 1);
});
test("unknown and obsolete scopes cannot silently produce a green job", () => {
  for (const scope of [undefined, "e2e", "integration", "all", "prod"])
    assert.throws(() => runVerification(scope), /Expected verification scope/);
});

const github = parse(readFileSync(join(ROOT, ".github/workflows/live-verification.yml"), "utf8"));
const circle = parse(readFileSync(join(ROOT, ".circleci/config.yml"), "utf8"));

function enabledWorkflows(overrides = {}, trigger = "api") {
  const parameters = Object.fromEntries(
    Object.entries(circle.parameters).map(([key, value]) => [key, value.default])
  );
  Object.assign(parameters, overrides);
  function value(input) {
    if (typeof input !== "string") return input;
    const parameter = input.match(/^<< pipeline\.parameters\.(\w+) >>$/);
    if (parameter) return parameters[parameter[1]];
    if (input === "<< pipeline.trigger.type >>") return trigger;
    return input;
  }
  function matches(condition) {
    if (condition.and) return condition.and.every(matches);
    if (condition.or) return condition.or.some(matches);
    if (condition.not) return !matches(condition.not);
    if (condition.equal) return value(condition.equal[0]) === value(condition.equal[1]);
    throw new Error(`Unrecognized workflow condition: ${JSON.stringify(condition)}`);
  }
  return Object.entries(circle.workflows)
    .filter(([, workflow]) => matches(workflow.when))
    .map(([name]) => name);
}

test("verification selection excludes every publisher even with mixed release parameters", () => {
  for (const verification_scope of SCOPES) {
    for (const release_mode of circle.parameters.release_mode.enum) {
      for (const deploy_component of circle.parameters.deploy_component.enum) {
        for (const deploy_environment of circle.parameters.deploy_environment.enum) {
          for (const dry_run of [true, false]) {
            for (const trigger of ["api", "schedule"]) {
              const parameters = {
                verification_scope,
                release_mode,
                deploy_component,
                deploy_environment,
                dry_run,
              };
              assert.deepEqual(
                enabledWorkflows(parameters, trigger),
                ["requested-verification"],
                JSON.stringify(parameters)
              );
            }
          }
        }
      }
    }
  }
});

test("default CI and explicit release modes retain their existing workflow selection", () => {
  for (const [parameters, expected] of [
    [{}, ["ci"]],
    [{ deploy_component: "bootstrap" }, ["bootstrap-environments"]],
    [
      { deploy_component: "services", deploy_environment: "dev", dry_run: true },
      ["deploy-dev-dry"],
    ],
    [
      { deploy_component: "services", deploy_environment: "dev", dry_run: false },
      ["deploy-dev-live"],
    ],
    [
      { deploy_component: "services", deploy_environment: "prod", dry_run: true },
      ["deploy-prod-dry"],
    ],
    [
      { deploy_component: "services", deploy_environment: "prod", dry_run: false },
      ["deploy-prod-live"],
    ],
    [{ release_mode: "release", dry_run: true }, ["on-demand-validation"]],
    [{ release_mode: "release", dry_run: false }, ["on-demand-production"]],
    [{ release_mode: "hotfix" }, ["emergency-hotfix"]],
    [{ release_mode: "rollback" }, ["explicit-rollback"]],
  ])
    assert.deepEqual(enabledWorkflows(parameters), expected);
  assert.deepEqual(enabledWorkflows({ release_mode: "release", dry_run: false }, "schedule"), []);
});

test("nested browser configuration honors the explicitly selected Chromium executable", async () => {
  const previous = process.env.PLAYWRIGHT_EXECUTABLE_PATH;
  try {
    process.env.PLAYWRIGHT_EXECUTABLE_PATH = "/fixture/chromium";
    const { default: config } = await import(
      new URL("../../tests/playwright/playwright.config.ts", import.meta.url)
    );
    assert.equal(config.use.launchOptions.executablePath, "/fixture/chromium");
    assert.equal(
      config.projects.find((project) => project.name === "ui").use.browserName,
      "chromium"
    );
  } finally {
    if (previous === undefined) delete process.env.PLAYWRIGHT_EXECUTABLE_PATH;
    else process.env.PLAYWRIGHT_EXECUTABLE_PATH = previous;
  }
});

test("both CI providers expose the same manual verification scopes without credentials or failure suppression", () => {
  assert.deepEqual(Object.keys(github.on), ["workflow_dispatch"]);
  assert.deepEqual(github.on.workflow_dispatch.inputs.target.options, SCOPES);
  assert.deepEqual(circle.parameters.verification_scope.enum, ["", ...SCOPES]);
  assert.equal(circle.parameters.verification_scope.default, "");
  assert.equal(github.jobs.verify["continue-on-error"], undefined);
  assert.ok(!JSON.stringify(github).includes("secrets."));
  assert.ok(!JSON.stringify(circle.jobs.verification).includes("context"));
  assert.deepEqual(circle.workflows["requested-verification"].jobs, ["verification"]);
  assert.ok(
    JSON.stringify(circle.workflows["requested-verification"].when).includes(
      '"not":{"equal":["","<< pipeline.parameters.verification_scope >>"]}'
    )
  );
  assert.ok(
    JSON.stringify(circle.workflows.ci.when).includes(
      '"equal":["","<< pipeline.parameters.verification_scope >>"]'
    )
  );
});
for (const [name, command] of [
  ["GitHub", github.jobs.verify.steps.find((step) => step.env?.VERIFICATION_SCOPE).run],
  [
    "CircleCI",
    circle.jobs.verification.steps.find((step) => step.run?.name.startsWith("Run explicit")).run
      .command,
  ],
]) {
  test(`${name} actual shell command propagates verification failure`, (t) => {
    const f = fixture(t);
    writeFileSync(join(f.output, "node"), "#!/bin/sh\nexit 23\n", { mode: 0o700 });
    const result = spawnSync("/bin/bash", ["--noprofile", "--norc", "-eo", "pipefail", "-c", command], {
      timeout: 30000,
      env: { PATH: f.output, VERIFICATION_SCOPE: "candidate-fixtures" },
      encoding: "utf8",
    });
    assert.equal(result.status, 23, result.stderr);
  });
}
