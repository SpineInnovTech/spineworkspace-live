#!/usr/bin/env node
// Candidate fixtures and public production smoke are different evidence classes.
// Neither proves real signup, host consent, provider outcomes or return/resume.
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
export const SCOPES = ["candidate-fixtures", "production-entry-smoke"];
export const BROWSER_SUITES = [
  "11-workbench-capability-approve-governed.ui.ts",
  "12-apps-web-full-journey.ui.ts",
  "13-workbench-ia-adversarial.ui.ts",
  "13-workbench-ia-and-profile.ui.ts",
  "14-unified-domain-to-mcp-journey.ui.ts",
];

export function verificationEnvironment(scope, source = process.env) {
  // Tooling locations and configured network transport are inherited. DB/host/cloud credentials must
  // not turn a local fixture proof into a live operation, including on a laptop.
  const env = Object.fromEntries(
    [
      "PATH",
      "HOME",
      "USERPROFILE",
      "TMPDIR",
      "TMP",
      "TEMP",
      "SystemRoot",
      "LANG",
      "LC_ALL",
      "TERM",
      "PNPM_HOME",
      "PLAYWRIGHT_BROWSERS_PATH",
      "PLAYWRIGHT_EXECUTABLE_PATH",
      "HTTP_PROXY",
      "HTTPS_PROXY",
      "ALL_PROXY",
      "NO_PROXY",
      "http_proxy",
      "https_proxy",
      "all_proxy",
      "no_proxy",
      "NODE_EXTRA_CA_CERTS",
      "NODE_USE_ENV_PROXY",
      "SSL_CERT_FILE",
      "SSL_CERT_DIR",
      "CURL_CA_BUNDLE",
      "REQUESTS_CA_BUNDLE",
    ]
      .filter((key) => source[key] !== undefined)
      .map((key) => [key, source[key]])
  );
  Object.assign(env, {
    CI: "true",
    NODE_OPTIONS: "--experimental-sqlite",
    WRANGLER_SEND_METRICS: "false",
  });
  if (scope === "candidate-fixtures") {
    // Empty values also shadow Next's local dotenv files for runtime bindings.
    for (const key of [
      "DATABASE_URL",
      "DATABASE_URL_UNPOOLED",
      "NEON_CZ_TEST_DATABASE_URL",
      "CLOUDFLARE_API_TOKEN",
      "CLOUDFLARE_D1_API_TOKEN",
      "NEON_API_KEY",
      "NANGO_SECRET_KEY",
      "TOKEN_ENCRYPTION_KEY",
      "GOVERN_SERVICE_SECRET",
      "PIPELINE_SERVICE_SECRET",
      "SERVICE_SECRET",
      "DESCOPE_MANAGEMENT_KEY",
    ])
      env[key] = "";
    Object.assign(env, {
      BASE_URL: "http://localhost:3000",
      PLAYWRIGHT_BASE_URL: "http://localhost:3000",
      PLAYWRIGHT_GOVERNED: "1",
      IW_GATEWAY_URL: "http://127.0.0.1:8786",
      NEXT_PUBLIC_IW_API_URL: "http://127.0.0.1:8786",
      IW_GOVERNED_GATEWAY_URL: "http://127.0.0.1:8789",
      GOVERNED_PLAYWRIGHT_GATEWAY_URL: "http://127.0.0.1:8789",
    });
  }
  return env;
}

export function assertBrowserProof(report) {
  const stats = report.stats;
  if (
    !stats ||
    !Number.isInteger(stats.expected) ||
    stats.expected < 1 ||
    stats.unexpected !== 0 ||
    stats.skipped !== 0 ||
    stats.flaky !== 0 ||
    report.errors?.length
  ) {
    throw new Error(
      "Candidate browser proof requires executed passing tests, with no failures, skips or flakes"
    );
  }
  const exercised = new Set();
  function visit(suite) {
    for (const spec of suite.specs || []) {
      for (const test of spec.tests || []) {
        if (test.expectedStatus !== "passed" || test.results?.at(-1)?.status !== "passed") {
          throw new Error("Candidate browser proof contains an unproven test");
        }
        exercised.add(basename(spec.file || suite.file || ""));
      }
    }
    for (const child of suite.suites || []) visit(child);
  }
  for (const suite of report.suites || []) visit(suite);
  for (const file of BROWSER_SUITES) {
    if (!exercised.has(file))
      throw new Error(`Required candidate browser suite did not execute: ${file}`);
  }
}

export function runVerification(
  scope,
  {
    root = ROOT,
    output = process.env.VERIFICATION_OUTPUT_DIR || "/tmp/spine-verification",
    environment = process.env,
    execute = (command, args, options) => spawnSync(command, args, options),
  } = {}
) {
  if (!SCOPES.includes(scope))
    throw new Error(`Expected verification scope: ${SCOPES.join(" | ")}`);
  output = resolve(output);
  mkdirSync(output, { recursive: true });
  const env = verificationEnvironment(scope, environment);
  const source = spawnSync("git", ["rev-parse", "HEAD"], {
    cwd: root,
    encoding: "utf8",
    timeout: 5000,
  });
  const changes = spawnSync("git", ["status", "--porcelain", "--untracked-files=normal"], {
    cwd: root,
    encoding: "utf8",
    timeout: 5000,
  });
  const report = {
    scope,
    status: "running",
    startedAt: new Date().toISOString(),
    sourceCommit: source.status === 0 ? source.stdout.trim() : null,
    workingTree: changes.status === 0 ? (changes.stdout.trim() ? "modified" : "clean") : "unknown",
    authenticatedJourney: "not_verified",
    deployedCandidateIdentity: "not_verified",
    productionReadiness: "not_established",
    pendingAcceptance: [
      "fresh Descope signup",
      "authorized ChatGPT consent",
      "provider action and independent readback",
      "return and resume",
    ],
    steps: [],
  };
  const save = () =>
    writeFileSync(join(output, "verification.json"), JSON.stringify(report, null, 2) + "\n");
  function requireFile(file) {
    if (!existsSync(join(root, file)))
      throw new Error(`Missing required verification input: ${file}`);
  }
  function run(label, command, args, extraEnv = {}) {
    console.log(`[${scope}] ${label}`);
    const result = execute(command, args, {
      cwd: root,
      env: { ...env, ...extraEnv },
      stdio: "inherit",
      shell: false,
      timeout: 30 * 60 * 1000,
    });
    report.steps.push({
      label,
      status: result.status === 0 && !result.error && !result.signal ? "passed" : "failed",
      exitCode: result.status,
      signal: result.signal || null,
    });
    save();
    if (result.status !== 0 || result.error || result.signal)
      throw new Error(
        `Verification failed: ${label} (exit ${result.status ?? result.signal ?? "unavailable"})`
      );
  }
  save();
  try {
    if (scope === "candidate-fixtures") {
      rmSync(join(output, "browser.json"), { force: true });
      requireFile("scripts/validate/check-full-stack-wiring-proofs.mjs");
      requireFile("tests/playwright/playwright.config.ts");
      for (const file of BROWSER_SUITES) requireFile(`tests/playwright/suites/${file}`);
      // Same package preparation as cloud-agent-install.sh; no remote fleet.
      for (const name of ["contracts", "projection-engine", "spine-schema"]) {
        run(`Build fixture dependency ${name}`, "pnpm", [
          "--filter",
          `@spineworkspace/${name}`,
          "build",
        ]);
      }
      run("Local full-stack wiring proofs", "node", ["scripts/validate/check-full-stack-wiring-proofs.mjs"]);
      run(
        "Fixture browser journeys and governed approval",
        "pnpm",
        [
          "exec",
          "playwright",
          "test",
          "--config",
          "tests/playwright/playwright.config.ts",
          "--project=ui",
          "--workers=1",
          "--retries=0",
          "--reporter=list,json",
          `--output=${join(output, "browser-results")}`,
          ...BROWSER_SUITES,
        ],
        { PLAYWRIGHT_JSON_OUTPUT_NAME: join(output, "browser.json") }
      );
      assertBrowserProof(JSON.parse(readFileSync(join(output, "browser.json"), "utf8")));
    } else {
      requireFile("scripts/circleci/frontend-smoke.mjs");
      // Public HTTPS only: no login, publication, provider writes or source-SHA certification.
      for (const target of ["web", "marketing"]) {
        run(`Production ${target} public entry smoke`, "node", [
          "scripts/circleci/frontend-smoke.mjs",
          target,
          "prod",
        ]);
      }
    }
    report.status = "passed";
    return report;
  } catch (error) {
    report.status = "failed";
    report.error = error.message;
    throw error;
  } finally {
    report.finishedAt = new Date().toISOString();
    save();
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  try {
    if (process.argv.length !== 3) throw new Error("Provide exactly one verification scope");
    const report = runVerification(process.argv[2]);
    console.log(
      `${report.scope}: passed; real authenticated acceptance and production readiness remain unverified.`
    );
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
