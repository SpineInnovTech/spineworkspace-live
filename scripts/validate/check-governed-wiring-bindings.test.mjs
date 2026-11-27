import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtemp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import {
  readGovernedWiringConfigs,
  validateGovernedWiringBindings,
} from "./check-governed-wiring-bindings.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const names = {
  gateway: ["gateway-test", "spineworkspace-gateway"],
  continuity: ["continuity-test", "spineworkspace-continuity"],
  "mcp-pool": ["spineworkspace-mcp-pool-test", "spineworkspace-mcp-pool"],
  "iw-agent-runtime": ["iw-agent-runtime-test", "spineworkspace-agent-runtime"],
  govern: ["govern-test", "spineworkspace-govern"],
  hermes: ["spineworkspace-hermes-test", "spineworkspace-hermes"],
  intelligence: ["intelligence-test", "spineworkspace-intelligence"],
  pipeline: ["pipeline-test", "spineworkspace-pipeline"],
  connector: ["connector-test", "spineworkspace-connector"],
  "integration-management-mcp": [
    "spineworkspace-integration-management-mcp-test",
    "spineworkspace-integration-management-mcp",
  ],
};

function fixture() {
  const configs = Object.fromEntries(
    Object.entries(names).map(([service, [testName, prodName]]) => [
      service,
      {
        name: prodName,
        env: { test: { name: testName }, prod: { name: prodName } },
      },
    ]),
  );
  for (const lane of ["test", "prod"]) {
    const target = (service) => configs[service].env[lane].name;
    configs.gateway.env[lane].services = [
      { binding: "GOVERN", service: target("govern") },
      { binding: "HERMES", service: target("hermes") },
      { binding: "CONTINUITY", service: target("continuity") },
    ];
    for (const source of ["mcp-pool", "iw-agent-runtime"])
      configs[source].env[lane].services = [{ binding: "CONTINUITY", service: target("continuity") }];
    configs.intelligence.env[lane].services = [
      { binding: "CAPABILITY_GOVERN", service: target("govern") },
      { binding: "HERMES", service: target("hermes") },
    ];
    configs.hermes.env[lane].services = [
      { binding: "PIPELINE", service: target("pipeline") },
      { binding: "GOVERN", service: target("govern") },
      { binding: "CONNECTOR", service: target("connector") },
    ];
    configs.govern.env[lane].services = [
      {
        binding: "INTEGRATION_MANAGEMENT",
        service: target("integration-management-mcp"),
      },
    ];
  }
  return configs;
}

async function tomlFixture(t) {
  const directory = await mkdtemp(join(tmpdir(), "governed-wiring-"));
  t.after(() => rm(directory, { recursive: true, force: true }));
  for (const [service, config] of Object.entries(fixture())) {
    const serviceDirectory = join(directory, "services", service);
    await mkdir(serviceDirectory, { recursive: true });
    const lines = [
      `name = ${JSON.stringify(config.name)}`,
      'main = "src/index.ts"',
      'compatibility_date = "2026-04-01"',
    ];
    for (const lane of ["test", "prod"]) {
      lines.push(
        `[env.${lane}]`,
        `name = ${JSON.stringify(config.env[lane].name)}`,
      );
      for (const binding of config.env[lane].services ?? []) {
        lines.push(
          `[[env.${lane}.services]]`,
          `binding = ${JSON.stringify(binding.binding)}`,
          `service = ${JSON.stringify(binding.service)}`,
        );
      }
    }
    await writeFile(
      join(serviceDirectory, "wrangler.toml"),
      lines.join("\n") + "\n",
    );
  }
  return directory;
}

const errorsFor = (configs, lane = "prod") =>
  validateGovernedWiringBindings(configs, lane);
const governBinding = (configs, lane = "prod") =>
  configs.gateway.env[lane].services.find((item) => item.binding === "GOVERN");
const prodGovernToml =
  '[[env.prod.services]]\nbinding = "GOVERN"\nservice = "spineworkspace-govern"\n';

test("valid explicit lanes pass with distinct Worker identities", () => {
  for (const lane of ["test", "prod"])
    assert.deepEqual(errorsFor(fixture(), lane), []);
});

test("committed configuration passes both lanes and detects the original missing prod GOVERN regression", () => {
  const configs = readGovernedWiringConfigs(root);
  assert.deepEqual(errorsFor(configs, "test"), []);
  assert.deepEqual(errorsFor(configs, "prod"), []);
  configs.gateway.env.prod.services = configs.gateway.env.prod.services.filter(
    (item) => item.binding !== "GOVERN",
  );
  assert.ok(
    errorsFor(configs).some((message) =>
      /prod gateway.GOVERN.*found 0/.test(message),
    ),
  );
  assert.deepEqual(errorsFor(configs, "test"), []);
});

test("TOML comments, top-level and dev declarations cannot supply a production binding", async (t) => {
  const directory = await tomlFixture(t);
  const path = join(directory, "services/gateway/wrangler.toml");
  let source = (await readFile(path, "utf8")).replace(
    prodGovernToml,
    prodGovernToml
      .split("\n")
      .filter(Boolean)
      .map((line) => `# ${line}`)
      .join("\n") + "\n",
  );
  source = source.replace(
    "[env.test]",
    '[[services]]\nbinding = "GOVERN"\nservice = "spineworkspace-govern"\n[env.test]',
  );
  source +=
    '[env.dev]\nname = "gateway-dev"\n[[env.dev.services]]\nbinding = "GOVERN"\nservice = "spineworkspace-govern"\n';
  await writeFile(path, source);
  const configs = readGovernedWiringConfigs(directory);
  assert.ok(
    errorsFor(configs).some((message) =>
      /prod gateway.GOVERN.*found 0/.test(message),
    ),
  );
  assert.deepEqual(errorsFor(configs, "test"), []);
});

for (const [kind, replacement] of [
  ["KV", '[[env.prod.kv_namespaces]]\nbinding = "GOVERN"\nid = "abc"\n'],
  [
    "D1",
    '[[env.prod.d1_databases]]\nbinding = "GOVERN"\ndatabase_name = "govern"\ndatabase_id = "11111111-1111-1111-1111-111111111111"\n',
  ],
  ["vars", '[env.prod.vars]\nGOVERN = "spineworkspace-govern"\n'],
]) {
  test(`${kind} cannot impersonate the required service binding`, async (t) => {
    const directory = await tomlFixture(t);
    const path = join(directory, "services/gateway/wrangler.toml");
    await writeFile(
      path,
      (await readFile(path, "utf8")).replace(prodGovernToml, replacement),
    );
    assert.ok(
      errorsFor(readGovernedWiringConfigs(directory)).some((message) =>
        /prod gateway.GOVERN.*found 0/.test(message),
      ),
    );
  });
}

test("Wrangler resolves the configured implicit TEST name without inheriting services", async (t) => {
  const directory = await tomlFixture(t);
  const path = join(
    directory,
    "services/integration-management-mcp/wrangler.toml",
  );
  await writeFile(
    path,
    (await readFile(path, "utf8")).replace(
      'name = "spineworkspace-integration-management-mcp-test"\n',
      'vars = { ENVIRONMENT = "test" }\n',
    ),
  );
  const configs = readGovernedWiringConfigs(directory);
  assert.equal(
    configs["integration-management-mcp"].env.test.name,
    "spineworkspace-integration-management-mcp-test",
  );
  assert.deepEqual(errorsFor(configs, "test"), []);
});

test("invalid TOML fails closed", async (t) => {
  const directory = await tomlFixture(t);
  await writeFile(
    join(directory, "services/gateway/wrangler.toml"),
    '[env.prod\nname = "broken"\n',
  );
  assert.throws(() => readGovernedWiringConfigs(directory));
});

test("missing named lane is not supplied by a valid root declaration", () => {
  const configs = fixture();
  configs.gateway.services = configs.gateway.env.prod.services;
  delete configs.gateway.env.prod;
  assert.ok(
    errorsFor(configs).some(
      (message) => message === "prod gateway: missing explicit environment",
    ),
  );
  assert.ok(
    errorsFor(configs).some((message) =>
      /gateway.GOVERN.*found 0/.test(message),
    ),
  );
});

test("missing destination lane or unresolved identity fails closed", () => {
  for (const missing of ["lane", "name"]) {
    const configs = fixture();
    if (missing === "lane") delete configs.govern.env.prod;
    else delete configs.govern.env.prod.name;
    assert.ok(
      errorsFor(configs).some((message) =>
        /prod govern: missing/.test(message),
      ),
    );
    assert.ok(
      errorsFor(configs).some((message) =>
        /prod gateway.GOVERN: expected govern environment Worker/.test(message),
      ),
    );
  }
});

for (const lane of ["test", "prod"]) {
  test(`${lane} cannot bind the opposite lane's Govern`, () => {
    const configs = fixture();
    governBinding(configs, lane).service =
      configs.govern.env[lane === "test" ? "prod" : "test"].name;
    assert.ok(
      errorsFor(configs, lane).some((message) =>
        message.startsWith(`${lane} gateway.GOVERN: expected `),
      ),
    );
  });
}

test("Govern TEST must bind the TEST Integration Management Worker", () => {
  const configs = fixture();
  configs.govern.env.test.services[0].service =
    configs["integration-management-mcp"].env.prod.name;
  assert.ok(
    errorsFor(configs, "test").some((message) =>
      /test govern.INTEGRATION_MANAGEMENT: expected spineworkspace-integration-management-mcp-test/.test(
        message,
      ),
    ),
  );
});

test("duplicate binding fails even when one target is correct", () => {
  const configs = fixture();
  configs.gateway.env.prod.services.push({
    binding: "GOVERN",
    service: "govern-test",
  });
  assert.ok(
    errorsFor(configs).some((message) =>
      /prod gateway.GOVERN.*found 2/.test(message),
    ),
  );
});

for (const override of ["", "test", "production"]) {
  test(`legacy environment override ${JSON.stringify(override)} cannot alter the selected named Worker`, () => {
    const configs = fixture();
    governBinding(configs).environment = override;
    assert.ok(
      errorsFor(configs).some((message) =>
        /gateway.GOVERN: environment overrides/.test(message),
      ),
    );
  });
}

test("matching the same Worker from both lanes does not prove isolation", () => {
  const configs = fixture();
  configs.govern.env.prod.name = configs.govern.env.test.name;
  governBinding(configs).service = configs.govern.env.test.name;
  const errors = errorsFor(configs);
  assert.ok(
    errors.some((message) =>
      /production must not target a TEST Worker/.test(message),
    ),
  );
  assert.ok(
    errors.some((message) => /TEST and production share Worker/.test(message)),
  );
});

test("a binding without a service target is rejected", () => {
  const configs = fixture();
  delete governBinding(configs).service;
  assert.ok(
    errorsFor(configs).some((message) =>
      /prod gateway.GOVERN: expected spineworkspace-govern; actual <missing>/.test(
        message,
      ),
    ),
  );
});

test("unsupported lanes fail in the validator and CLI", () => {
  assert.deepEqual(errorsFor(fixture(), "staging"), [
    "Expected test or prod environment",
  ]);
  const result = spawnSync(
    process.execPath,
    [join(root, "scripts/validate/check-governed-wiring-bindings.mjs"), "staging"],
    { encoding: "utf8" },
  );
  assert.equal(result.status, 1);
  assert.match(
    result.stderr,
    /Expected no argument \(both lanes\) or test\|prod/,
  );
});

test("an entirely absent lane service list does not inherit valid root bindings", async (t) => {
  const directory = await tomlFixture(t);
  const path = join(directory, "services/gateway/wrangler.toml");
  let source = await readFile(path, "utf8");
  const pattern =
    /\[\[env\.test\.services\]\]\nbinding = "[^"]+"\nservice = "[^"]+"\n/g;
  const bindings = source.match(pattern);
  assert.equal(bindings.length, 3);
  source = source
    .replace(pattern, "")
    .replace(
      "[env.test]",
      bindings.join("").replaceAll("[[env.test.services]]", "[[services]]") +
        "[env.test]",
    );
  await writeFile(path, source);
  const configs = readGovernedWiringConfigs(directory);
  assert.equal(configs.gateway.env.test.services, undefined);
  const errors = errorsFor(configs, "test");
  assert.ok(
    errors.some((message) => /test gateway.GOVERN.*found 0/.test(message)),
  );
  assert.ok(
    errors.some((message) => /test gateway.HERMES.*found 0/.test(message)),
  );
  assert.deepEqual(errorsFor(configs, "prod"), []);
});

for (const source of ["gateway", "mcp-pool", "iw-agent-runtime"]) {
  test(`${source} cannot send TEST continuity to an obsolete or production Worker`, () => {
    for (const wrong of ["continuity", "spineworkspace-continuity"]) {
      const configs = fixture();
      configs[source].env.test.services.find(item => item.binding === "CONTINUITY").service = wrong;
      assert.ok(validateGovernedWiringBindings(configs, "test").some(message =>
        message.includes(`${source}.CONTINUITY`) && message.includes("expected continuity-test")));
    }
  });
}
