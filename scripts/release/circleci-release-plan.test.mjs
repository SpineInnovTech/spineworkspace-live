import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { describe, test } from "node:test";
import { mkdtemp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  SERVICES,
  explicitReleaseTargets,
  releaseDeploymentTargets,
  RELEASE_DEPENDENCIES,
  releaseBuildTargets,
  requireCommitSha,
  selectTargets,
  releaseTarget,
  releaseEnvironment,
  readReleaseTargetConfigs,
  validateReleaseTargetConfigs,
} from "./circleci-release-plan.mjs";
import {
  assertMcpGatewayBindings,
  assertMcpGatewayDomain,
  assertMcpGatewaySourceBindings,
} from "./mcp-gateway-version.mjs";
import {
  assertMcpConnectorBindings,
  assertMcpConnectorSourceBindings,
} from "./mcp-connector-version.mjs";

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

  test("public MCP gateway source selects its own Worker, separate from internal mcp-pool", () => {
    assert.deepEqual(selectTargets(["services/mcp-gateway/src/index.ts"]), ["mcp-gateway"]);
    assert.deepEqual(selectTargets(["services/mcp-pool/src/index.ts"]), ["mcp-pool"]);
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
    "projection",
    "schema-ai",
    "agent-registry",
    "task-management",
    "webhook-ingress",
    "marketplace-installation",
    "integration-management-mcp",
    "provider-management-mcp",
    "twin-orchestrator",
  ]) {
    test(`${service} is a registered Pure Platform backend release target`, () => {
      assert.deepEqual(selectTargets([`services/${service}/src/index.ts`]), [service]);
      assert.deepEqual(releaseTarget(service), {
        type: "backend",
        config: `services/${service}/wrangler.toml`,
      });
    });
  }

  test("schema-ai precedes gateway when both are selected for release", () => {
    assert.deepEqual(explicitReleaseTargets("gateway,schema-ai"), ["schema-ai", "gateway"]);
  });

  for (const service of [
    "admin",
    "billing",
    "normalizer",
    "context",
    "twin-local",
    "ai-provider-mcp",
    "deployment-mcp",
    "one-access",
    "capability",
    "folder-watcher",
    "huggingface-inference",
    "session-logs",
    "store",
    "telemetry",
    "workbench",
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

// Resolve the host's Bash before fixture environments deliberately replace PATH.
const bash = execFileSync("bash", ["-c", 'printf "%s" "$BASH"'], { encoding: "utf8" });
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
  assert.deepEqual(releaseTarget("mcp-gateway"), {
    type: "backend",
    config: "services/mcp-gateway/wrangler.toml",
  });
  assert.deepEqual(releaseTarget("marketing"), {
    type: "frontend",
    config: "apps/marketing/wrangler.jsonc",
  });
  assert.deepEqual(releaseTarget("web"), {
    type: "frontend",
    config: "apps/web/wrangler.jsonc",
  });
  assert.deepEqual(releaseTarget("tenants"), { type: "backend", config: "services/tenants/wrangler.toml" });
});

test("every selected inventory target has explicit, distinct TEST and prod identities", () => {
  const configs = readReleaseTargetConfigs(SERVICES, root);
  assert.deepEqual(validateReleaseTargetConfigs(configs, "test"), []);
  assert.deepEqual(validateReleaseTargetConfigs(configs, "prod"), []);
  assert.equal(configs.signals.env.prod.name, "spineworkspace-signals");
  assert.equal(configs["mcp-gateway"].env.production.name, "spineworkspace-mcp-gateway");
});

test("Tenants is standalone, maps the exact named environments, and precedes Gateway", () => {
  assert.deepEqual(selectTargets(["services/tenants/src/api-keys.ts"]), ["tenants"]);
  assert.equal(releaseEnvironment("tenants", "prod"), "production");
  assert.equal(releaseEnvironment("tenants", "test"), "test");
  assert.deepEqual(explicitReleaseTargets("gateway,tenants"), ["tenants", "gateway"]);
  // ADR-2026-12-05-01: the Console is a release target, so an explicit selection of it resolves instead of throwing.
  assert.ok(explicitReleaseTargets("gateway,platform,tenants").includes("platform"));
  assert.deepEqual(explicitReleaseTargets("gateway"), ["gateway"]);
  assert.deepEqual(validateReleaseTargetConfigs({ tenants: fixtureConfig("spineworkspace-tenants") }, "prod"), ["tenants: missing explicit env.production"]);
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
      cwd: directory, encoding: "utf8", env: { HOME: directory, PATH: process.env.PATH,
        RELEASE_MODE: "release", RELEASE_SERVICES: "signals", RELEASE_REASON: "reviewed candidate",
        CIRCLE_BRANCH: "main", CIRCLE_SHA1: git("rev-parse", "HEAD") },
    });
  assert.equal(result.status, 0, result.stderr);
  const plan = JSON.parse(await readFile(join(directory, "plan.json"), "utf8"));
  assert.deepEqual(plan.services, ["signals"]);
  assert.equal(plan.sha, git("rev-parse", "HEAD"));
  assert.equal(plan.baseline, null);
  assert.equal(plan.baselineTag, null);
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
    validateReleaseTargetConfigs({ unreviewed: fixtureConfig() }, "prod"),
    ["unreviewed: unsupported release target"],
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

test("on-demand targets are bounded, explicit and coordinate frontend ownership", () => {
  assert.deepEqual(explicitReleaseTargets("marketing,web"), ["web", "marketing"]);
  assert.deepEqual(explicitReleaseTargets("gateway,spine"), ["spine", "gateway"]);
  assert.deepEqual(explicitReleaseTargets("marketing,web,gateway,mcp-gateway,mcp-connector"),
    ["mcp-connector", "mcp-gateway", "gateway", "web", "marketing"]);
  for (const invalid of ["", "unknown", "web", "marketing", "gateway,gateway", "gateway,", "../web"]) {
    assert.throws(() => explicitReleaseTargets(invalid));
  }
});

test("named entrypoint providers precede their selected consumers without widening the batch", () => {
  const expected = ["pipeline", "continuity", "mcp-connector", "context-fetch", "gateway", "web", "marketing"];
  for (const input of [expected, [...expected].reverse(), ["web", "mcp-connector", "marketing", "gateway", "context-fetch", "continuity", "pipeline"]])
    assert.deepEqual(explicitReleaseTargets(input.join(",")), expected);
  const all = releaseDeploymentTargets(SERVICES);
  for (const [consumer, providers] of Object.entries(RELEASE_DEPENDENCIES))
    for (const provider of providers) assert.ok(all.indexOf(provider) < all.indexOf(consumer));
  assert.deepEqual(explicitReleaseTargets("mcp-connector"), ["mcp-connector"]);
  assert.deepEqual(explicitReleaseTargets("web,marketing"), ["web", "marketing"]);
  assert.deepEqual(releaseBuildTargets(expected).slice(-2), ["marketing", "web"]);
});

test("actual publication loop uploads frontends after providers and reverses completed mutations on failure", async (t) => {
  const directory = await mkdtemp(join(tmpdir(), "release-dependency-order-"));
  t.after(() => rm(directory, { recursive: true, force: true }));
  const source = await readFile(join(root, "scripts/release/circleci-production.sh"), "utf8");
  const start = source.indexOf('FRONTEND_TAG="');
  const end = source.indexOf('\ndeclare -A DEPLOYED_VERSION=()', start);
  const rollback = source.slice(source.indexOf("rollback_published() {"), source.indexOf("trap 'rollback_published"));
  assert.ok(start >= 0 && end > start && rollback.includes("rollback_service"));
  const order = explicitReleaseTargets("web,marketing,gateway,mcp-connector,context-fetch,continuity,pipeline,tenants");
  for (const scenario of ["success", "marketing-upload-fails", "marketing-activation-fails"]) {
    const report = join(directory, scenario);
    await mkdir(report);
    await writeFile(join(report, "frontend-routes.json"), "{}");
    const calls = join(report, "calls.txt");
    const shell = [
      'set -Eeuo pipefail',
      `TARGETS=(${order.join(" ")})`,
      'FRONTENDS=(web marketing)',
      'declare -A PREVIOUS_VERSION=() FRONTEND_VERSION=()',
      'for service in "${TARGETS[@]}"; do PREVIOUS_VERSION[$service]="previous-$service"; done',
      'PUBLISHED=()',
      'MARKER_PLANNED=true',
      'TAG_PERSISTED=false',
      'SHA=1234567890abcdef1234567890abcdef12345678',
      'RELEASE_WORKFLOW_ID=fixture-workflow',
      'TAG=fixture-release',
      'record() { printf "%s\\n" "$*" >> "$RELEASE_CALLS"; }',
      'fail() { record "blocked $*"; return 8; }',
      'active_version() { printf "previous-%s" "$1"; }',
      'verify_live() { record "verify $1"; }',
      'rollback_service() { record "rollback $1 $2"; }',
      'update_production_marker() { record "marker $*"; }',
      'node() {',
      '  record "node $*"',
      '  if [[ "$1" == scripts/release/frontend-version.mjs && "$2" == message ]]; then echo production-candidate-fixture; fi',
      '  if [[ "$1" == scripts/release/frontend-version.mjs && "$2" == uploaded ]]; then echo "candidate-$3"; fi',
      '  return 0',
      '}',
      'pnpm() {',
      '  record "pnpm $*"',
      '  if [[ "$*" == *"opennextjs-cloudflare upload"* && "$*" == *"@spineworkspace/marketing"* && "$SCENARIO" == marketing-upload-fails ]]; then return 17; fi',
      '  if [[ "$*" == *"versions deploy candidate-marketing@100%"* && "$SCENARIO" == marketing-activation-fails ]]; then return 18; fi',
      '  return 0',
      '}',
      rollback,
      "trap 'rollback_published $?' EXIT",
      source.slice(start, end),
      'record "published ${PUBLISHED[*]}"',
    ].join("\n");
    const result = spawnSync(bash, ["-c", shell], {
      cwd: root, encoding: "utf8", env: { PATH: "/usr/bin:/bin", REPORT_DIR: report, RELEASE_CALLS: calls, SCENARIO: scenario },
    });
    assert.equal(result.status, scenario === "success" ? 0 : scenario === "marketing-upload-fails" ? 17 : 18, result.stderr);
    const events = (await readFile(calls, "utf8")).trim().split("\n");
    const at = fragment => events.findIndex(line => line.includes(fragment));
    const pipeline = at("--service pipeline --confirm-production");
    const continuity = at("--service continuity --confirm-production");
    const connector = at("--service mcp-connector --confirm-production");
    const gateway = at("--service gateway --confirm-production");
    const tenants = at("wrangler deploy -c services/tenants/wrangler.toml --env production --keep-vars --tag");
    const uploadWeb = at("@spineworkspace/web exec opennextjs-cloudflare upload");
    const uploadMarketing = at("@spineworkspace/marketing exec opennextjs-cloudflare upload");
    assert.ok(pipeline >= 0 && continuity > pipeline && connector > continuity && gateway > connector);
    assert.ok(tenants > connector && gateway > tenants);
    assert.ok(at("tenants-version.mjs previous-tenants") > tenants && at("tenants-version.mjs previous-tenants") < gateway);
    assert.ok(uploadWeb > gateway && uploadMarketing > uploadWeb);
    const activationWeb = at("versions deploy candidate-web@100%");
    const activationMarketing = at("versions deploy candidate-marketing@100%");
    if (scenario === "marketing-upload-fails") {
      assert.equal(activationWeb, -1);
      assert.equal(activationMarketing, -1);
    } else {
      assert.ok(at("frontend-version.mjs uploaded web") > uploadWeb);
      assert.ok(at("frontend-version.mjs uploaded marketing") > uploadMarketing);
      assert.ok(activationWeb > at("frontend-version.mjs uploaded marketing"));
      assert.ok(activationMarketing > activationWeb);
    }
    if (scenario === "success") {
      assert.ok(at("frontend-routes.mjs apply") > activationMarketing);
      assert.equal(events.at(-1), `published ${order.join(" ")}`);
      assert.equal(events.filter(line => line.startsWith("rollback ")).length, 0);
    } else {
      const published = scenario === "marketing-upload-fails" ? order.slice(0, -2) : order;
      assert.deepEqual(events.filter(line => line.startsWith("rollback ")),
        [...published].reverse().map(service => `rollback ${service} previous-${service}`));
      assert.ok(at("frontend-routes.mjs restore") > at(`rollback ${published[0]} `));
      assert.equal(at("frontend-routes.mjs apply"), -1);
      assert.equal(events.at(-1), "marker FAILED");
    }
  }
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


test("MCP gateway planner refuses a production version without Neon and D1 membership bindings", () => {
  const config = readReleaseTargetConfigs(["mcp-gateway"], root)["mcp-gateway"];
  const missingIssuer = structuredClone(config);
  delete missingIssuer.env.production.vars.NEON_AUTH_URL;
  assert.ok(validateReleaseTargetConfigs({ "mcp-gateway": missingIssuer }, "prod")
    .includes("mcp-gateway: missing production Neon Auth issuer"));
  const missingDb = structuredClone(config);
  missingDb.env.production.d1_databases = [];
  assert.ok(validateReleaseTargetConfigs({ "mcp-gateway": missingDb }, "prod")
    .includes("mcp-gateway: missing production D1 membership binding"));
});


test("MCP gateway activation checks the exact Neon issuer and Gateway D1 membership store", () => {
  const configs = readReleaseTargetConfigs(["mcp-gateway", "gateway"], root);
  const mcp = configs["mcp-gateway"], gateway = configs.gateway;
  const expectedAuth = mcp.env.production.vars.NEON_AUTH_URL;
  const expectedDb = mcp.env.production.d1_databases.find(item => item.binding === "DB").database_id;
  const version = { resources: { bindings: [
    { name: "NEON_AUTH_URL", type: "plain_text", text: expectedAuth },
    { name: "DB", type: "d1", database_id: expectedDb },
  ] } };
  assert.doesNotThrow(() => assertMcpGatewayBindings(version, mcp, gateway));
  assert.throws(() => assertMcpGatewayBindings(
    { resources: { bindings: version.resources.bindings.filter(item => item.name !== "NEON_AUTH_URL") } }, mcp, gateway), /NEON_AUTH_URL/);
  assert.throws(() => assertMcpGatewayBindings(
    { resources: { bindings: [version.resources.bindings[0], { name: "DB", type: "d1", database_id: "wrong" }] } }, mcp, gateway), /DB membership/);
  const wrongGateway = structuredClone(gateway);
  wrongGateway.env.prod.d1_databases.find(item => item.binding === "DB").database_id = "another-database";
  assert.doesNotThrow(() => assertMcpGatewaySourceBindings(mcp, gateway));
  assert.throws(() => assertMcpGatewaySourceBindings(mcp, wrongGateway), /inconsistent with Gateway/);
  assert.throws(() => assertMcpGatewayBindings(version, mcp, wrongGateway), /inconsistent with Gateway/);
  const wrongIssuer = structuredClone(gateway);
  wrongIssuer.env.prod.vars.NEON_AUTH_URL = "https://different.neonauth.example/neondb/auth";
  assert.throws(() => assertMcpGatewaySourceBindings(mcp, wrongIssuer), /inconsistent with Gateway/);
  assert.throws(() => assertMcpGatewayBindings(version, mcp, wrongIssuer), /inconsistent with Gateway/);
  const trailingSlash = structuredClone(gateway);
  trailingSlash.env.prod.vars.NEON_AUTH_URL += "/";
  assert.doesNotThrow(() => assertMcpGatewaySourceBindings(mcp, trailingSlash));
});

test("MCP gateway preflight rejects missing or conflicting custom-domain ownership", () => {
  const mcp = readReleaseTargetConfigs(["mcp-gateway"], root)["mcp-gateway"];
  const owner = { hostname: "mcp-gateway.spineworkspace.com",
    service: "spineworkspace-mcp-gateway", environment: "production",
    enabled: true, previews_enabled: false };
  assert.doesNotThrow(() => assertMcpGatewayDomain([owner], mcp));
  assert.throws(() => assertMcpGatewayDomain([], mcp), /absent or has an unexpected/);
  assert.throws(() => assertMcpGatewayDomain([{ ...owner, service: "spineworkspace-web" }], mcp), /unexpected production owner/);
  assert.throws(() => assertMcpGatewayDomain([{ ...owner, enabled: false }], mcp), /unexpected production owner/);
  assert.throws(() => assertMcpGatewayDomain([owner, owner], mcp), /unexpected production owner/);
  const wrongRoute = structuredClone(mcp);
  wrongRoute.env.production.routes[0].pattern = "gateway.spineworkspace.com";
  assert.throws(() => assertMcpGatewayDomain([owner], wrongRoute), /does not match/);
});

test("MCP connector source and active version require exact identity stores and private memory entrypoint", () => {
  const configs = readReleaseTargetConfigs(["mcp-connector", "gateway"], root);
  const connector = configs["mcp-connector"], gateway = configs.gateway;
  const issuer = connector.env.prod.vars.NEON_AUTH_URL;
  const db = connector.env.prod.d1_databases.find(item => item.binding === "DB").database_id;
  const version = { resources: { bindings: [
    { name: "NEON_AUTH_URL", type: "plain_text", text: issuer },
    { name: "DB", type: "d1", database_id: db },
    { name: "CONTINUITY_MEMORY", type: "service", service: "spineworkspace-continuity", entrypoint: "MemoryReadService" },
  ] } };
  assert.doesNotThrow(() => assertMcpConnectorSourceBindings(connector, gateway));
  assert.doesNotThrow(() => assertMcpConnectorBindings(version, connector, gateway));
  const wrongIssuer = structuredClone(gateway);
  wrongIssuer.env.prod.vars.NEON_AUTH_URL = "https://different.neonauth.example/neondb/auth";
  assert.throws(() => assertMcpConnectorSourceBindings(connector, wrongIssuer), /inconsistent with Gateway/);
  const wrongDb = structuredClone(gateway);
  wrongDb.env.prod.d1_databases.find(item => item.binding === "DB").database_id = "different-db";
  assert.throws(() => assertMcpConnectorSourceBindings(connector, wrongDb), /inconsistent with Gateway/);
  assert.throws(() => assertMcpConnectorBindings(
    { resources: { bindings: version.resources.bindings.slice(1) } }, connector, gateway), /NEON_AUTH_URL/);
  assert.throws(() => assertMcpConnectorBindings(
    { resources: { bindings: [version.resources.bindings[0], { name: "DB", type: "d1", database_id: "wrong" }] } }, connector, gateway), /DB membership/);
  for (const override of [null, {service:"continuity-test"}, {entrypoint:undefined}, {entrypoint:"default"}]) {
    const wrongMemory = structuredClone(connector);
    wrongMemory.env.prod.services = wrongMemory.env.prod.services.flatMap(item => item.binding !== "CONTINUITY_MEMORY"
      ? [item] : override === null ? [] : [{...item,...override}]);
    assert.throws(() => assertMcpConnectorSourceBindings(wrongMemory, gateway), /CONTINUITY_MEMORY/);
    const wrongVersion = { resources: { bindings: version.resources.bindings.flatMap(item => item.name !== "CONTINUITY_MEMORY"
      ? [item] : override === null ? [] : [{...item,...override}]) } };
    assert.throws(() => assertMcpConnectorBindings(wrongVersion, connector, gateway), /CONTINUITY_MEMORY/);
  }
  const wrongType = structuredClone(version);
  wrongType.resources.bindings[2].type = "plain_text";
  assert.throws(() => assertMcpConnectorBindings(wrongType, connector, gateway), /CONTINUITY_MEMORY/);
});

test("frontend builds run Marketing then Web while activation retains its dependency order", () => {
  const targets = explicitReleaseTargets("marketing,web,gateway,mcp-connector,mcp-gateway");
  assert.deepEqual(targets.slice(-2), ["web", "marketing"]);
  assert.deepEqual(releaseBuildTargets(targets), [
    ...targets.slice(0, -2), "marketing", "web",
  ]);
  assert.deepEqual(releaseBuildTargets(["gateway"]), ["gateway"]);
  assert.deepEqual(releaseBuildTargets(["marketing"]), ["marketing"]);
  assert.deepEqual(releaseBuildTargets(["web"]), ["web"]);
});

const fixtureCommands = `pnpm() { printf "%s\\n" "$*" >> "$RELEASE_CALLS"; }
node() { printf 'node %s\\n' "$*" >> "$RELEASE_CALLS"; }`;
const fixtureNamedCommands = `pnpm() { printf 'pnpm %s\\n' "$*" >> "$RELEASE_CALLS"; }
node() { printf 'node %s\\n' "$*" >> "$RELEASE_CALLS"; }`;

test("the actual release build loop builds Marketing before Web", async (t) => {
  const directory = await mkdtemp(join(tmpdir(), "frontend-build-order-"));
  t.after(() => rm(directory, { recursive: true, force: true }));
  const source = await readFile(join(root, "scripts/release/circleci-production.sh"), "utf8");
  const start = source.indexOf('for service in "${BUILD_TARGETS[@]}"; do\n  echo "BUILD + PREFLIGHT');
  const end = source.indexOf("\ndone", start) + 5;
  assert.ok(start >= 0 && end > start);
  const calls = join(directory, "calls.txt");
  const order = releaseBuildTargets(explicitReleaseTargets("web,marketing"));
  const result = spawnSync(bash, ["-c", `set -e\n${fixtureCommands}\nBUILD_TARGETS=(${order.join(" ")})\n${source.slice(start, end)}`], {
    cwd: root, encoding: "utf8", env: { PATH: "/usr/bin:/bin", RELEASE_CALLS: calls },
  });
  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual((await readFile(calls, "utf8")).trim().split("\n"), [
    "--filter @spineworkspace/marketing test",
    "exec turbo run build --filter=@spineworkspace/marketing^...",
    "--filter @spineworkspace/marketing build:cf:prod",
    "exec wrangler deploy -c apps/marketing/wrangler.jsonc --env prod --dry-run",
    "exec turbo run build --filter=@spineworkspace/web^...",
    "--filter @spineworkspace/web build:cf:prod",
    "exec wrangler deploy -c apps/web/wrangler.jsonc --env prod --dry-run",
  ]);
});

test("Platform builds its workspace dependencies before its Cloudflare build", async (t) => {
  const directory = await mkdtemp(join(tmpdir(), "platform-build-order-"));
  t.after(() => rm(directory, { recursive: true, force: true }));
  const source = await readFile(join(root, "scripts/release/circleci-production.sh"), "utf8");
  const start = source.indexOf('for service in "${BUILD_TARGETS[@]}"; do\n  echo "BUILD + PREFLIGHT');
  const end = source.indexOf("\ndone", start) + 5;
  assert.ok(start >= 0 && end > start);
  const calls = join(directory, "calls.txt");
  const result = spawnSync(bash, ["-c", `set -e\n${fixtureCommands}\nBUILD_TARGETS=(platform)\n${source.slice(start, end)}`], {
    cwd: root, encoding: "utf8", env: { PATH: "/usr/bin:/bin", RELEASE_CALLS: calls },
  });
  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual((await readFile(calls, "utf8")).trim().split("\n"), [
    "exec turbo run build --filter=@spineworkspace/platform^...",
    "--filter @spineworkspace/platform build:cf:prod",
    "exec wrangler deploy -c apps/platform/wrangler.jsonc --env prod --dry-run",
  ]);
});

test("MCP and Tenants source checks run before their respective deployment dry-runs", async (t) => {
  const directory = await mkdtemp(join(tmpdir(), "mcp-connector-preflight-"));
  t.after(() => rm(directory, { recursive: true, force: true }));
  const source = await readFile(join(root, "scripts/release/circleci-production.sh"), "utf8");
  const start = source.indexOf('for service in "${BUILD_TARGETS[@]}"; do\n  echo "BUILD + PREFLIGHT');
  const end = source.indexOf("\ndone", start) + 5;
  assert.ok(start >= 0 && end > start);
  const calls = join(directory, "calls.txt");
  const result = spawnSync(bash, ["--noprofile", "--norc", "-c", `set -e\n${fixtureNamedCommands}\nBUILD_TARGETS=(mcp-connector tenants)\n${source.slice(start, end)}`], {
    cwd: root, encoding: "utf8", env: { PATH: "/usr/bin:/bin", RELEASE_CALLS: calls },
  });
  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual((await readFile(calls, "utf8")).trim().split("\n"), [
    "node scripts/release/mcp-connector-version.mjs source",
    "pnpm exec turbo run build --filter=./services/mcp-connector...",
    "pnpm run release:check -- --environment prod --service mcp-connector",
    "pnpm run release:deploy -- --environment prod --service mcp-connector --dry-run",
    "pnpm exec turbo run build --filter=./services/tenants...",
    "pnpm --filter @spineworkspace/tenants typecheck",
    "pnpm --filter @spineworkspace/tenants test",
    "pnpm exec wrangler deploy -c services/tenants/wrangler.toml --env production --keep-vars --dry-run",
  ]);
  assert.ok(source.indexOf('node scripts/release/mcp-connector-version.mjs "$(active_version mcp-connector)"')
    < source.indexOf('pnpm run release:verify'));
  assert.match(source, /liveSmokeCheck: \["gateway", "mcp-gateway", "web", "marketing", "platform"\]/);
  assert.match(source, /bindingCheck: \["gateway", "connector", "mcp-gateway", "mcp-connector", "tenants", "web", "marketing", "platform"\]/);
});

test("Tenants rollback restores the exact prior version in its production lane", async (t) => {
  const directory = await mkdtemp(join(tmpdir(), "tenants-rollback-lane-"));
  t.after(() => rm(directory, { recursive: true, force: true }));
  const source = await readFile(join(root, "scripts/release/circleci-production.sh"), "utf8");
  const helpers = source.slice(source.indexOf("config_for() {"), source.indexOf("worker_name() {"));
  const calls = join(directory, "calls.txt");
  const result = spawnSync(bash, ["--noprofile", "--norc", "-c", `set -e\n${fixtureNamedCommands}\n${helpers}\nrollback_service tenants previous-tenants`], {
    cwd: root, encoding: "utf8", timeout: 10_000, env: { PATH: "/usr/bin:/bin", RELEASE_CALLS: calls },
  });
  assert.equal(result.status, 0, result.stderr);
  assert.equal((await readFile(calls, "utf8")).trim(), "pnpm exec wrangler rollback previous-tenants -c services/tenants/wrangler.toml --env production --yes");
});

test("MCP gateway preflight checks ownership, typecheck, tests and dry-run in order", async (t) => {
  const directory = await mkdtemp(join(tmpdir(), "mcp-release-preflight-"));
  t.after(() => rm(directory, { recursive: true, force: true }));
  const source = await readFile(join(root, "scripts/release/circleci-production.sh"), "utf8");
  const start = source.indexOf('for service in "${BUILD_TARGETS[@]}"; do\n  echo "BUILD + PREFLIGHT');
  const end = source.indexOf("\ndone", start) + 5;
  assert.ok(start >= 0 && end > start);
  const calls = join(directory, "calls.txt");
  const result = spawnSync(bash, ["-c", `set -e\n${fixtureNamedCommands}\nBUILD_TARGETS=(mcp-gateway)\n${source.slice(start, end)}`], {
    cwd: root, encoding: "utf8", env: { PATH: "/usr/bin:/bin", RELEASE_CALLS: calls },
  });
  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual((await readFile(calls, "utf8")).trim().split("\n"), [
    "node scripts/release/mcp-gateway-version.mjs preflight",
    "pnpm --filter spine-mcp-gateway typecheck",
    "pnpm --filter spine-mcp-gateway test",
    "pnpm exec wrangler deploy -c services/mcp-gateway/wrangler.toml --env production --keep-vars --dry-run",
  ]);
});


test("public MCP gateway rollback uses the saved version and production Wrangler lane", async (t) => {
  const directory = await mkdtemp(join(tmpdir(), "mcp-release-rollback-"));
  t.after(() => rm(directory, { recursive: true, force: true }));
  const source = await readFile(join(root, "scripts/release/circleci-production.sh"), "utf8");
  const functions = source.slice(source.indexOf("config_for() {"), source.indexOf("active_version() {"));
  assert.ok(functions.includes("rollback_service()"));
  const calls = join(directory, "calls.txt");
  const result = spawnSync(bash, ["-c",
    `set -e\n${fixtureCommands}\n${functions}\ntest "$(worker_name mcp-gateway)" = spineworkspace-mcp-gateway\nrollback_service mcp-gateway 12345678-1234-1234-1234-123456789012`], {
    cwd: root, encoding: "utf8",
    env: { PATH: "/usr/bin:/bin", RELEASE_CALLS: calls },
  });
  assert.equal(result.status, 0, result.stderr);
  assert.equal((await readFile(calls, "utf8")).trim(),
    "exec wrangler rollback 12345678-1234-1234-1234-123456789012 -c services/mcp-gateway/wrangler.toml --env production --yes");
});

test("protected batch marker uses a distinct CircleCI identity and exact source SHA", async (t) => {
  const directory = await mkdtemp(join(tmpdir(), "production-marker-"));
  t.after(() => rm(directory, { recursive: true, force: true }));
  const bin = join(directory, "bin");
  await mkdir(bin);
  await writeFile(join(bin, "circleci"),
    '#!/bin/sh\nprintf "%s\\n" "$*" >> "$MARKER_CALLS"\n', { mode: 0o700 });
  const source = await readFile(join(root, "scripts/release/circleci-production.sh"), "utf8");
  const functions = source.slice(source.indexOf('PRODUCTION_MARKER_NAME="'), source.indexOf('if [[ "$MODE" == rollback ]]'));
  assert.ok(functions.includes("plan_production_marker()") && functions.includes("update_production_marker()"));
  const calls = join(directory, "calls.txt");
  const result = spawnSync(bash, ["-c",
    `set -e\nSHA=1234567890abcdef1234567890abcdef12345678\n${functions}\nplan_production_marker\nupdate_production_marker RUNNING\nupdate_production_marker FAILED\nupdate_production_marker FAILED --keep-target-version-live\nupdate_production_marker SUCCESS`], {
    cwd: root, encoding: "utf8",
    env: { PATH: bin + ":/usr/bin:/bin", MARKER_CALLS: calls },
  });
  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual((await readFile(calls, "utf8")).trim().split("\n"), [
    "run release plan spineworkspace-production-batch --environment-name=prod --namespace=spineworkspace --component-name=production-batch --target-version=1234567890abcdef1234567890abcdef12345678",
    "run release update spineworkspace-production-batch --status=RUNNING",
    "run release update spineworkspace-production-batch --status=FAILED",
    "run release update spineworkspace-production-batch --status=FAILED --keep-target-version-live",
    "run release update spineworkspace-production-batch --status=SUCCESS",
  ]);
});

test("failed restore keeps the attempted batch live in CircleCI; completed restore does not", async (t) => {
  const directory = await mkdtemp(join(tmpdir(), "production-rollback-marker-"));
  t.after(() => rm(directory, { recursive: true, force: true }));
  const source = await readFile(join(root, "scripts/release/circleci-production.sh"), "utf8");
  const trap = source.slice(source.indexOf("rollback_published() {"), source.indexOf("trap 'rollback_published"));
  const previous = "12345678-1234-1234-1234-123456789012";
  for (const [scenario, rollbackFails, routeFails, expected] of [
    ["restored", false, false, "FAILED"],
    ["worker-restore-failed", true, false, "FAILED --keep-target-version-live"],
    ["route-restore-failed", false, true, "FAILED --keep-target-version-live"],
  ]) {
    const report = join(directory, scenario);
    await mkdir(report);
    if (routeFails) await writeFile(join(report, "frontend-routes.json"), "{}");
    const calls = join(report, "marker.txt");
    const result = spawnSync(bash, ["-c", `set -e
REPORT_DIR="${report}"
TAG=spine-release-20261031T000000Z-1234567890ab
PUBLISHED=(gateway)
declare -A PREVIOUS_VERSION=([gateway]="${previous}")
MARKER_PLANNED=true
TAG_PERSISTED=false
rollback_service() { [[ "$ROLLBACK_FAILS" != true ]]; }
active_version() { echo "${previous}"; }
node() { return 1; }
update_production_marker() { printf '%s' "$*" > "$MARKER_CALLS"; }
${trap}
rollback_published 7`], {
      cwd: root, encoding: "utf8",
      env: { MARKER_CALLS: calls, ROLLBACK_FAILS: String(rollbackFails) },
    });
    assert.equal(result.status, 7, result.stderr);
    assert.equal(await readFile(calls, "utf8"), expected);
  }
});

test("batch marker runs after validation and before publication; success follows receipt and tag", async () => {
  const source = await readFile(join(root, "scripts/release/circleci-production.sh"), "utf8");
  const at = (needle) => {
    const offset = source.lastIndexOf(needle);
    assert.ok(offset >= 0, `Missing ${needle}`);
    return offset;
  };
  assert.ok(at('if [[ "${RELEASE_VALIDATE_ONLY:-false}" == true ]]') < at('plan_production_marker\nMARKER_PLANNED=true'));
  assert.ok(at('push_release_tag --dry-run') < at('plan_production_marker\nMARKER_PLANNED=true'));
  assert.ok(at('plan_production_marker\nMARKER_PLANNED=true') < at('update_production_marker RUNNING\n'));
  assert.ok(at('update_production_marker RUNNING\n') < at('FRONTEND_TAG="'));
  assert.ok(at('update_production_marker RUNNING\n') < at('echo "DEPLOY $service"'));
  assert.ok(at('fs.writeFileSync(process.argv[11]') < at('push_release_tag origin'));
  assert.ok(at('push_release_tag origin') < at('TAG_PERSISTED=true')
    && at('TAG_PERSISTED=true') < at('update_production_marker SUCCESS\necho "SUCCESS'));
  assert.match(source, /if \[\[ "\$exit_code" -ne 0 && "\$TAG_PERSISTED" != true/);
});

test("validation-only exits without a marker; a planned failure emits FAILED", async (t) => {
  const directory = await mkdtemp(join(tmpdir(), "production-marker-lifecycle-"));
  t.after(() => rm(directory, { recursive: true, force: true }));
  const source = await readFile(join(root, "scripts/release/circleci-production.sh"), "utf8");
  const start = source.indexOf('if [[ "${RELEASE_VALIDATE_ONLY:-false}" == true ]]');
  const end = source.indexOf('\nfi', start) + 3;
  assert.ok(start >= 0 && end > start);
  const dry = spawnSync(bash, ["-c",
    `set -e\nRELEASE_VALIDATE_ONLY=true\nBUILD_TARGETS=(mcp-gateway)\nactive_version() { echo 12345678-1234-1234-1234-123456789012; }\n${source.slice(start, end)}\nprintf 'unexpected marker\\n' > "$MARKER_CALLS"`], {
    cwd: root, encoding: "utf8", env: { MARKER_CALLS: join(directory, "dry-marker.txt") },
  });
  assert.equal(dry.status, 0, dry.stderr);
  await assert.rejects(readFile(join(directory, "dry-marker.txt"), "utf8"), /ENOENT/);

  const trap = source.slice(source.indexOf("rollback_published() {"), source.indexOf("trap 'rollback_published"));
  assert.ok(trap.includes("update_production_marker FAILED"));
  for (const [tagPersisted, expected] of [[false, "FAILED"], [true, ""]]) {
    const calls = join(directory, `failed-${tagPersisted}.txt`);
    const result = spawnSync(bash, ["-c",
      `set -e\nREPORT_DIR="${directory}"\nTAG=spine-release-20261031T000000Z-1234567890ab\nPUBLISHED=()\nMARKER_PLANNED=true\nTAG_PERSISTED=${tagPersisted}\nupdate_production_marker() { printf '%s' "$1" > "$MARKER_CALLS"; }\n${trap}\nrollback_published 7`], {
      cwd: root, encoding: "utf8", env: { MARKER_CALLS: calls },
    });
    assert.equal(result.status, 7, result.stderr);
    if (expected) assert.equal(await readFile(calls, "utf8"), expected);
    else {
      await assert.rejects(readFile(calls, "utf8"), /ENOENT/);
      assert.match(result.stderr, /persisted tag and receipt/);
    }
  }
});


test("apps/platform is a release target: the canonical Console supersedes the Lovable implementation (ADR-2026-12-05-01)", () => {
  // A changed Console path selects the Console, and the Console is a registered target.
  assert.deepEqual(selectTargets(["apps/platform/app/(console)/integrate/page.tsx"]), ["platform"]);
  assert.equal(SERVICES.includes("platform"), true);
  assert.equal(releaseTarget("platform").type, "frontend");
  // Explicit selection resolves instead of being refused.
  assert.ok(explicitReleaseTargets("platform,marketing,web").includes("platform"));
  // The freeze is gone, but production hostname ownership is not: the Web Worker still holds platform.spineworkspace.com
  // until the ownership transfer is verified.
  const configs = readReleaseTargetConfigs(["web"], root);
  assert.equal(configs.web.env.prod.routes.some(route => route.pattern === "platform.spineworkspace.com"), false);
});
