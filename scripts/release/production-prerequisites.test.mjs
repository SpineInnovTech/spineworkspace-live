import assert from "node:assert/strict";
import test from "node:test";
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { spawnSync } from "node:child_process";
import { parse } from "yaml";
import { readReleaseTargetConfigs, validateReleaseTargetConfigs } from "./circleci-release-plan.mjs";

const root = resolve(import.meta.dirname, "../..");

for (const environment of ["test", "prod"]) {
  test(`Gateway ${environment} canonical target follows its explicit binding and rejects drift`, () => {
    const configs = readReleaseTargetConfigs(["gateway"], root);
    assert.deepEqual(validateReleaseTargetConfigs(configs, environment), []);
    const lane = configs.gateway.env[environment];
    const expected = lane.vars.CANONICAL_REGISTRATION_TARGET;
    const binding = lane.hyperdrive.find(item => item.binding === "HYPERDRIVE");
    for (const target of [undefined, "hyperdrive:00000000000000000000000000000000:platform.tenants:v1", expected.replace(/v1$/, "v0")]) {
      lane.vars.CANONICAL_REGISTRATION_TARGET = target;
      assert.match(validateReleaseTargetConfigs(configs, environment).join("\n"), /canonical registration target/);
    }
    lane.vars.CANONICAL_REGISTRATION_TARGET = expected;
    binding.id = "11111111111111111111111111111111";
    assert.match(validateReleaseTargetConfigs(configs, environment).join("\n"), /canonical registration target/);
  });
}

test("MCP production explicitly preserves its verified live vault coordinates", () => {
  const vars = readReleaseTargetConfigs(["mcp-connector"], root)["mcp-connector"].env.prod.vars;
  assert.equal(vars.INFISICAL_PROJECT_ID, "6b21acb7-79c9-48bf-82e7-bf1a4dc9c031");
  assert.equal(vars.INFISICAL_ENV, "prod");
  assert.equal(vars.INFISICAL_SECRET_PATH, "/");
});

test("production runtime variables preserve independently read live values", () => {
  const configs = readReleaseTargetConfigs(["continuity", "intelligence", "iw-agent-runtime", "pipeline"], root);
  assert.deepEqual(configs.continuity.env.prod.vars, {
    ENVIRONMENT: "production", DEFAULT_TTL_DAYS: "7", MAX_EVENTS_PER_SESSION: "1000", CHECKPOINT_INTERVAL: "50",
  });
  assert.equal(configs.intelligence.env.prod.vars.VECTORIZE_INDEX, "spineworkspace-embeddings");
  assert.equal(configs["iw-agent-runtime"].env.prod.vars.LOG_LEVEL, "debug");
  assert.ok(!configs.pipeline.kv_namespaces.some(b => b.binding === "KV_CACHE"));
  assert.equal(configs.pipeline.env.prod.kv_namespaces.find(b => b.binding === "SCHEMA_CACHE").id,
    "16c5d1dcbfc2460882d8b8f72ee8abc9");
});

test("MCP gateway production preserves verified live resource IDs after release repair", () => {
  const configs = readReleaseTargetConfigs(["mcp-gateway"], root);
  const prod = configs["mcp-gateway"].env.production;
  const kv = prod.kv_namespaces.find(b => b.binding === "MCP_CACHE");
  assert.equal(kv?.id, "16c5d1dcbfc2460882d8b8f72ee8abc9",
    "MCP_CACHE must reference spineworkspace-cache (a225... was deleted before release)");
  const spine = prod.services.find(b => b.binding === "SPINE");
  assert.equal(spine?.service, "spineworkspace-spine",
    "SPINE must target spineworkspace-spine (spineworkspace-spine-prod does not exist)");
  assert.ok(!prod.ai_search?.length,
    "AI_SEARCH must be absent from production (no AutoRAG instances provisioned)");
});

test("Spine production preserves the verified canonical database used by Govern", () => {
  const configs = readReleaseTargetConfigs(["spine", "govern"], root);
  const database = configs.spine.env.prod.d1_databases.find(b => b.binding === "DB");
  assert.deepEqual(database, { binding: "DB", database_name: "spineworkspace-canonical-spine",
    database_id: "49434cc3-9378-40e5-85ba-f5d6be5d9352" });
  assert.deepEqual(database, configs.govern.env.prod.d1_databases.find(b => b.binding === "DB"));
});

test("CircleCI exposes dev/prod deployment lanes and wires candidate evidence into protected production", () => {
  const config = parse(readFileSync(join(root, ".circleci/config.yml"), "utf8"));
  assert.deepEqual(config.parameters.deploy_environment.enum, ["", "dev", "prod"]);
  assert.equal(config.parameters.test_release_evidence, undefined);
  assert.equal(config.jobs["production-orchestrator"].environment.RELEASE_CANDIDATE_EVIDENCE,
    "<< pipeline.parameters.release_candidate_evidence >>");
  for (const workflow of ["on-demand-production", "on-demand-validation", "emergency-hotfix", "explicit-rollback"]) {
    const job = config.workflows[workflow].jobs.find(j => j["production-orchestrator"])["production-orchestrator"];
    assert.equal(job.context, "spine-production");
    assert.equal(job.filters.branches.only, "main");
    assert.match(job["serial-group"], /\/release\/prod$/);
  }
});

test("ordinary pushes validate every promotion lane; requested releases are separate from schedules and dry runs", () => {
  const config = parse(readFileSync(join(root, ".circleci/config.yml"), "utf8"));
  const evaluate = (condition, params, trigger) => {
    const value = v => typeof v === "string" && v.startsWith("<< pipeline.parameters.")
      ? (params[v.slice("<< pipeline.parameters.".length, -3).trim()] ?? config.parameters[v.slice("<< pipeline.parameters.".length, -3).trim()].default)
      : v === "<< pipeline.trigger.type >>" ? trigger : v;
    if (condition.and) return condition.and.every(c => evaluate(c, params, trigger));
    if (condition.not) return !evaluate(condition.not, params, trigger);
    if (condition.equal) return value(condition.equal[0]) === value(condition.equal[1]);
    throw new Error("Unknown CircleCI predicate");
  };
  assert.deepEqual(config.workflows.ci.jobs, ["gate"]); // no branch exclusions
  assert.equal(config.workflows["daily-production"], undefined);
  assert.ok(!config.parameters.release_mode.enum.includes("daily"));
  for (const trigger of ["webhook", "api", "schedule"]) {
    const params = {verification_scope:"", release_mode:"ci", deploy_component:"", dry_run:false};
    assert.equal(evaluate(config.workflows.ci.when, params, trigger), true);
    assert.equal(evaluate(config.workflows["on-demand-production"].when, params, trigger), false);
  }
  for (const dry_run of [true, false]) {
    const params = {verification_scope:"", release_mode:"release", deploy_component:"", dry_run};
    assert.equal(evaluate(config.workflows["on-demand-production"].when, params, "api"), !dry_run);
    assert.equal(evaluate(config.workflows["on-demand-validation"].when, params, "api"), dry_run);
    assert.equal(evaluate(config.workflows["on-demand-production"].when, params, "schedule"), false);
    assert.equal(evaluate(config.workflows["on-demand-validation"].when, params, "schedule"), false);
  }
  const jobs = config.workflows["on-demand-production"].jobs;
  assert.deepEqual(jobs.find(j => j["approve-production"])["approve-production"].requires, ["validate-production"]);
  assert.deepEqual(jobs.find(j => j["production-orchestrator"]?.name === "publish-production")["production-orchestrator"].requires, ["approve-production"]);
});

function productionPreflight(extra) {
  const directory = mkdtempSync(join(tmpdir(), "production-prerequisites-"));
  try {
    const bin = join(directory, "bin"); mkdirSync(bin);
    // Every external command after the early guards is blocked. No ambient
    // credentials or CI identity are inherited, and no remote call is made.
    for (const command of ["git", "pnpm", "curl", "node"]) {
      writeFileSync(join(bin, command), '#!/bin/sh\necho "EXTERNAL_BOUNDARY_REACHED" >&2\nexit 73\n', { mode: 0o700 });
    }
    return spawnSync("/bin/bash", [join(root, "scripts/release/circleci-production.sh")], {
      cwd: directory, encoding: "utf8", env: { PATH: `${bin}:/usr/bin:/bin`,
        RELEASE_MODE: "hotfix", RELEASE_SERVICE: "signals", RELEASE_REASON: "fixture review",
        CI: "true", CIRCLE_BRANCH: "main", CIRCLE_RELEASE_REPORT_DIR: join(directory, "report"),
        CLOUDFLARE_ACCOUNT_ID: "3b815e3cd31a7ce892c2c65ea8873387",
        CLOUDFLARE_API_TOKEN: "fixture-no-authority", ...extra },
    });
  } finally { rmSync(directory, { recursive: true, force: true }); }
}

test("production rejects missing candidate evidence before any external command", () => {
  const result = productionPreflight({ TEST_RELEASE_EVIDENCE: "historical-test-report" });
  assert.equal(result.status, 1);
  assert.match(result.stderr, /reviewed dev\/local and CI candidate evidence/);
  assert.doesNotMatch(result.stderr, /EXTERNAL_BOUNDARY_REACHED/);
});

test("dev/local candidate evidence reaches gates without requiring a TEST Worker", () => {
  const result = productionPreflight({ RELEASE_CANDIDATE_EVIDENCE: "reviewed-candidate-report" });
  assert.equal(result.status, 73);
  assert.match(result.stderr, /EXTERNAL_BOUNDARY_REACHED/);
});

for (const extra of [{ CIRCLE_BRANCH: "dev" }, { CI: "false" }, { CLOUDFLARE_ACCOUNT_ID: "other" }]) {
  test(`candidate evidence cannot bypass production boundary ${JSON.stringify(extra)}`, () => {
    const result = productionPreflight({ RELEASE_CANDIDATE_EVIDENCE: "reviewed-candidate-report", ...extra });
    assert.equal(result.status, 1);
    assert.doesNotMatch(result.stderr, /EXTERNAL_BOUNDARY_REACHED/);
  });
}
