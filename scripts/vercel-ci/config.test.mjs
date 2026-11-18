import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { parse } from "yaml";
import { main, runGates, validateGates, POSTGRES_IMAGE } from "./release-gate.mjs";

const read = path => JSON.parse(readFileSync(new URL(`../../${path}`, import.meta.url), "utf8"));
const turbo = read("turbo.json");
const vercel = read("vercel.json");
const pkg = read("package.json");
const gates = read("scripts/vercel-ci/gates.json");
const circle = parse(readFileSync(new URL("../../.circleci/config.yml", import.meta.url), "utf8"));

test("all package lint, typecheck and tests are selected; publishing never is", () => {
  for (const task of ["lint", "typecheck", "test"]) assert.ok(turbo.tasks[task].tags.includes("ci"));
  assert.deepEqual(turbo.tasks.test.dependsOn, ["^build"]);
  for (const task of ["deploy", "dev", "clean"]) assert.ok(turbo.tasks[task].tags.includes("!ci"));
});

test("CI has a supported pinned Turbo and frozen install without changing deployment topology", () => {
  assert.equal(pkg.devDependencies.turbo, "2.11.7");
  assert.equal(vercel.ci.bootstrapping.installCommand, "pnpm install --frozen-lockfile");
  assert.deepEqual(vercel.ci.bootstrapping.installEnv, {});
  assert.deepEqual(Object.keys(vercel.services).sort(), ["connect", "gateway", "marketing", "web"]);
  assert.equal(pkg.scripts["ci:release-gate"], "node scripts/vercel-ci/release-gate.mjs");
});

test("the connect service is reachable only on its own prefix and runs on one schedule", () => {
  // Credential-bearing egress for organization installations (Vercel Connect).
  assert.deepEqual(vercel.services.connect, { root: "apps/vercel-connect", framework: "hono", entrypoint: "src/index.ts" });
  const routed = vercel.rewrites.filter(rule => rule.destination?.service === "connect");
  assert.deepEqual(routed, [{ source: "/_connect/:path*", destination: { service: "connect" } }]);
  // It must win over the host and catch-all rewrites that follow it.
  assert.equal(vercel.rewrites[0].source, "/_connect/:path*");
  assert.deepEqual(vercel.schedules, { "connect-sweep": { schedule: "*/15 * * * *", path: "/_connect/run", requestMethod: "GET" } });
  assert.equal(vercel.crons, undefined);
});

test("automatic Git deployments allow dev and main only, including slash-named branch exclusions", () => {
  // A single * does not cover feat/example; keep the catch-all as a globstar.
  // Vercel permits a branch when any matching rule is true, so main stays enabled.
  assert.deepEqual(vercel.git.deploymentEnabled, { "**": false, main: true, dev: true });
});

test("root gate preserves every CircleCI hard gate and rejects drift", () => {
  assert.equal(validateGates(gates, circle).length, 12);
  const ownership = gates.find(gate => gate.name === "Product surface ownership and shared design system (hard gate)");
  assert.ok(ownership);
  assert.match(ownership.command, /node scripts\/product-surfaces\/ownership\.mjs/);
  assert.match(ownership.command, /--experimental-strip-types --test scripts\/product-surfaces\/\*\.test\.mjs scripts\/design-system\/\*\.test\.mjs/);
  assert.throws(() => validateGates(gates.slice(1), circle), /drifted/);
  const changed = structuredClone(gates);
  changed[0].command += "\ntrue";
  assert.throws(() => validateGates(changed, circle), /drifted/);
  const task = turbo.tasks["//#ci:release-gate"];
  assert.ok(task.tags.includes("ci"));
  assert.equal(task.cache, false);
  for (const dir of ["apps", "packages", "services", "scripts", "config", "infrastructure"]) {
    assert.ok(task.inputs.includes(`${dir}/**`), `${dir} changes must invalidate root validation`);
  }
});

test("gate stops on first failed command and rejects process errors", () => {
  const calls = [];
  const execute = (...args) => { calls.push(args); return { status: 23 }; };
  assert.equal(runGates(gates, {}, execute), 23);
  assert.equal(calls.length, 1);
  assert.deepEqual(calls[0][1].slice(0, 3), ["-euo", "pipefail", "-c"]);
  assert.equal(runGates(gates, {}, () => ({ status: null, error: new Error("cannot spawn") })), 1);
});

test("uses only pinned disposable loopback PostgreSQL and cleans it up on gate failure", () => {
  const calls = [];
  const run = (command, args, options) => {
    calls.push({ command, args, options });
    if (command === "bash" && args[3] === gates[0].command) return { status: 17 };
    return { status: 0 };
  };
  assert.equal(main(run), 17);
  assert.ok(calls[0].args.includes(POSTGRES_IMAGE));
  assert.ok(calls[0].args.includes("127.0.0.1:5432:5432"));
  assert.deepEqual(calls.at(-1).args.slice(0, 2), ["rm", "--force"]);
  assert.equal(calls[0].options.env.SPINE_LOCAL_STORAGE_TEST_OWNED, "true");
  assert.equal(calls[0].options.env.DATABASE_URL, undefined);
  assert.equal(calls[0].options.env.CLOUDFLARE_API_TOKEN, undefined);
});

test("database startup and readiness errors cannot yield a green gate", () => {
  assert.equal(main(() => ({ status: 1 })), 1);
  const calls = [];
  assert.equal(main((command, args) => {
    calls.push({ command, args });
    return { status: command === "bash" ? 1 : 0 };
  }), 1);
  assert.deepEqual(calls.at(-1).args.slice(0, 2), ["rm", "--force"]);
});

