import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { experimental_readRawConfig } from "wrangler";
import { assertDevTarget, publishDev } from "./publish-dev.mjs";

const root = resolve(import.meta.dirname, "../..");
const fixture = () => ({ name: "fixture-runtime", env: {
  prod: { name: "fixture-runtime", d1_databases: [{ database_id: "fixture-prod-db" }] },
  dev: { name: "fixture-runtime-dev", routes: [{ pattern: "fixture.dev.spineworkspace.com", custom_domain: true }],
    d1_databases: [{ database_id: "fixture-dev-db" }] },
} });

for (const service of ["gateway", "intelligence", "pipeline"]) {
  test(`${service}: actual legacy root identity cannot be published as development`, async () => {
    const config = experimental_readRawConfig({ config: resolve(root, `services/${service}/wrangler.toml`) }).rawConfig;
    assert.equal(config.name, config.env.prod.name, "fixture must reproduce the live identity collision");
    const calls = [];
    const deps = { readConfig: () => config, run: (...args) => calls.push(args) };
    if (service === "gateway") {
      // Gateway already declares a separate dev name, but the old npm command
      // omitted --env and therefore selected the production root identity.
      assert.equal(config.env.dev.name, "spineworkspace-gateway-dev");
      await publishDev(service, "true", deps);
      assert.deepEqual(calls, [["pnpm", ["exec", "wrangler", "deploy", "-c", "services/gateway/wrangler.toml", "--env", "dev", "--dry-run"]]]);
    } else {
      await assert.rejects(publishDev(service, "true", deps), /explicit env.dev/);
      assert.deepEqual(calls, []);
    }
    const pkg = JSON.parse(readFileSync(resolve(root, "package.json"), "utf8"));
    assert.equal(pkg.scripts[`deploy:${service}:dev`], `node scripts/circleci/publish-dev.mjs ${service} false`);
  });
}

test("isolated target keeps dry-run validation at the actual command boundary", async () => {
  const calls = [];
  await publishDev("gateway", "true", { readConfig: fixture, run: (...args) => calls.push(args) });
  assert.deepEqual(calls, [["pnpm", ["exec", "wrangler", "deploy", "-c", "services/gateway/wrangler.toml", "--env", "dev", "--dry-run"]]]);
});

for (const service of ["gateway", "intelligence", "pipeline"]) {
  test(`${service}: live remote dev publication is retired even for an isolated target`, async () => {
    const calls = [];
    await assert.rejects(publishDev(service, "false", { readConfig: fixture, run: (...args) => calls.push(args) }), /retired \(2026-11-03\)/);
    assert.deepEqual(calls, []);
  });
}

for (const mutate of [
  c => { delete c.env.dev; },
  c => { c.env.dev.name = c.env.prod.name; },
  c => { c.name = c.env.dev.name; },
  c => { c.env.prod.name = c.env.dev.name; },
  c => { c.env.dev.routes = [{ pattern: "app.spineworkspace.com" }]; },
  c => { c.route = { pattern: "app.spineworkspace.com" }; },
  c => { delete c.env.dev.routes; c.routes = [{ pattern: "app.spineworkspace.com" }]; },
  c => { c.env.dev.routes = [{ pattern: "*.dev.spineworkspace.com" }]; },
  c => { c.env.dev.d1_databases = c.env.prod.d1_databases; },
  c => { c.hyperdrive = [{ id: "shared" }]; c.env.dev.hyperdrive = [{ id: "shared" }]; },
  c => { c.env.dev.services = [{ service: "spineworkspace-gateway" }]; },
  c => { c.env.dev.queues = { consumers: [{ queue: "memory-consolidation-tasks" }] }; },
  c => { c.env.dev.queues = { consumers: [{ queue: "memory-tasks-dev", dead_letter_queue: "production-dlq" }] }; },
]) {
  test(`reject production identity, route or binding crossover ${mutate.toString()}`, () => {
    const config = fixture(); mutate(config);
    assert.throws(() => assertDevTarget(config));
  });
}

test("unknown targets and nonboolean dry-run values cannot execute commands", async () => {
  for (const [service, value] of [["../gateway", "true"], ["gateway", "yes"], ["marketing", "false"]]) {
    await assert.rejects(publishDev(service, value, { run: () => assert.fail("must not execute") }), /Expected/);
  }
});
