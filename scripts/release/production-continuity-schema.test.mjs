import test from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { readFileSync, mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { readReleaseTargetConfigs } from "./circleci-release-plan.mjs";
import {
  CONTINUITY_ACCOUNT,
  PERSONAL_DATABASE,
  GOVERN_DATABASE,
  CONTINUITY_SOURCES,
  requiredContinuitySchemas,
  assertContinuityTargets,
  continuitySchema,
  reviewContinuityInventory,
  runContinuitySchema,
} from "./production-continuity-schema.mjs";
const sql = (kind) =>
  readFileSync(new URL("../../" + CONTINUITY_SOURCES[kind].path, import.meta.url), "utf8");
function fixture({ personal = true, refusal = true } = {}) {
  const personalDb = new DatabaseSync(":memory:"),
    governDb = new DatabaseSync(":memory:"),
    calls = [];
  if (personal) personalDb.exec(sql("personal"));
  governDb.exec(sql("authority"));
  if (refusal) governDb.exec(sql("refusal"));
  return {
    personalDb,
    governDb,
    calls,
    close() {
      personalDb.close();
      governDb.close();
    },
    async request(method, path, body) {
      assert.equal(method, "POST");
      const allowed = [
        `/accounts/${CONTINUITY_ACCOUNT}/d1/database/${PERSONAL_DATABASE}/query`,
        `/accounts/${CONTINUITY_ACCOUNT}/d1/database/${GOVERN_DATABASE}/query`,
      ];
      assert.ok(allowed.includes(path));
      assert.match(
        body.sql,
        /^SELECT type,name,tbl_name,sql FROM sqlite_master WHERE tbl_name IN \('/
      );
      assert.doesNotMatch(body.sql, /;|UPDATE |DELETE |INSERT |CREATE |PRAGMA /);
      calls.push({ path, sql: body.sql });
      const db = path.includes(PERSONAL_DATABASE) ? personalDb : governDb;
      return [{ success: true, results: db.prepare(body.sql).all() }];
    },
  };
}
test("schema consumers cover owners and consuming Gateway/Console without expanding publish targets", () => {
  assert.deepEqual(requiredContinuitySchemas(["pipeline"]), ["personal"]);
  assert.deepEqual(requiredContinuitySchemas(["govern"]), ["refusal"]);
  assert.deepEqual(requiredContinuitySchemas(["gateway"]), ["personal", "refusal"]);
  // apps/platform is frozen (ADR-2026-11-26-02): it is no longer a reviewed release target.
  assert.throws(() => requiredContinuitySchemas(["platform"]), /reviewed release targets/);
  assert.deepEqual(requiredContinuitySchemas(["marketing"]), []);
  // integration-management-mcp became a reviewed release target on 2026-11-28 (486959105). It binds no D1
  // database, so it requires neither continuity schema.
  assert.deepEqual(requiredContinuitySchemas(["integration-management-mcp"]), []);
  // A Worker that is not a release unit is still refused: the schema review never widens the publish targets.
  assert.throws(() => requiredContinuitySchemas(["dev-mcp"]), /reviewed release targets/);
});
for (const kind of ["personal", "refusal"])
  test(`missing ${kind} migration blocks with no write or backfill`, async () => {
    const f = fixture({ [kind]: false });
    try {
      await assert.rejects(
        runContinuitySchema({
          action: "preflight",
          targets: kind === "personal" ? ["pipeline"] : ["govern"],
          request: f.request,
        }),
        /prerequisite missing/
      );
      assert.equal(f.calls.length, 1);
      assert.equal(
        (kind === "personal" ? f.personalDb : f.governDb)
          .prepare("SELECT count(*) n FROM sqlite_master WHERE name=?")
          .get(kind === "personal" ? "personal_memory_records" : "execution_refusals").n,
        0
      );
    } finally {
      f.close();
    }
  });
test("exact immutable schema on both databases passes only schema readiness and preserves private data", async () => {
  const f = fixture();
  try {
    f.personalDb.exec(
      "INSERT INTO personal_memory_records VALUES('record','tenant','workspace','principal','thread',NULL,'" +
        "a".repeat(64) +
        "','/workspace/personal','private-title','private-content','2026-11-11',NULL)"
    );
    const result = await runContinuitySchema({
      action: "preflight",
      targets: ["gateway"],
      request: f.request,
    });
    assert.equal(result.status, "SCHEMA_READY");
    for (const field of [
      "mutationPerformed",
      "backfillPerformed",
      "legacyMemoryAdoptionPerformed",
      "liveBindingsVerified",
      "secretParityVerified",
      "ownerHealthVerified",
      "registryOwnerPublicationVerified",
      "fullReleaseReadinessVerified",
    ])
      assert.equal(result[field], false);
    assert.equal(result.schemas.length, 2);
    assert.equal(f.calls.length, 2);
    assert.equal(
      f.personalDb.prepare("SELECT content FROM personal_memory_records").get().content,
      "private-content"
    );
    assert.doesNotMatch(JSON.stringify(result), /private-content|private-title/);
    assert.match(JSON.stringify(result.limitations), /cohort expansion/);
  } finally {
    f.close();
  }
});
for (const trigger of [
  "personal_memory_commands_no_update",
  "personal_memory_commands_no_delete",
  "personal_memory_records_no_rewrite",
])
  test(`missing immutable ${trigger} blocks`, async () => {
    const f = fixture();
    try {
      f.personalDb.exec(`DROP TRIGGER ${trigger}`);
      await assert.rejects(
        runContinuitySchema({ action: "preflight", targets: ["pipeline"], request: f.request }),
        /schema drift/
      );
    } finally {
      f.close();
    }
  });
for (const trigger of [
  "execution_refusals_no_update",
  "execution_refusals_no_delete",
  "refusal_excludes_reconciliation",
  "reconciliation_excludes_refusal",
])
  test(`missing ${trigger} blocks refusal readiness`, async () => {
    const f = fixture();
    try {
      f.governDb.exec(`DROP TRIGGER ${trigger}`);
      await assert.rejects(
        runContinuitySchema({ action: "preflight", targets: ["govern"], request: f.request }),
        /schema drift/
      );
    } finally {
      f.close();
    }
  });
test("changed trigger predicate or extra write trigger fails even with matching object names/count", () => {
  const schema = continuitySchema("refusal"),
    modified = structuredClone(schema.definitions);
  modified.find((d) => d.name === "refusal_excludes_reconciliation").sql = modified
    .find((d) => d.name === "refusal_excludes_reconciliation")
    .sql.replace("r.tenant_id=NEW.tenant_id", "1=0");
  assert.throws(() => reviewContinuityInventory(schema, modified), /schema drift/);
  assert.throws(
    () =>
      reviewContinuityInventory(schema, [
        ...schema.definitions,
        {
          type: "trigger",
          name: "unexpected",
          tbl_name: "execution_refusals",
          sql: "CREATE TRIGGER unexpected",
        },
      ]),
    /schema drift/
  );
});
test("wrong uniqueness/checks or duplicate inventory objects fail", () => {
  for (const kind of ["personal", "refusal"]) {
    const schema = continuitySchema(kind),
      modified = structuredClone(schema.definitions),
      table = modified.find(
        (d) => d.name === (kind === "personal" ? "personal_memory_commands" : "execution_refusals")
      );
    table.sql = table.sql.replace("UNIQUE", "CHECK");
    assert.throws(() => reviewContinuityInventory(schema, modified), /schema drift/);
    assert.throws(
      () => reviewContinuityInventory(schema, [...schema.definitions, schema.definitions[0]]),
      /schema drift/
    );
  }
});
test("enforces source production shared DB and service edges, isolated Govern DB and single binding", () => {
  const config = readReleaseTargetConfigs([
    "gateway",
    "pipeline",
    "mcp-connector",
    "intelligence",
    "govern",
    "hermes",
  ]);
  assert.doesNotThrow(() => assertContinuityTargets(config, ["personal", "refusal"]));
  for (const alter of [
    (c) => {
      c.pipeline.env.prod.d1_databases.find((b) => b.binding === "CACHE_DB").database_id =
        GOVERN_DATABASE;
    },
    (c) => {
      c["mcp-connector"].env.prod.d1_databases[0].database_id = "test";
    },
    (c) => {
      c.govern.env.prod.d1_databases.find((b) => b.binding === "DB").database_id =
        PERSONAL_DATABASE;
    },
    (c) => {
      c.govern.env.prod.d1_databases.push({ ...c.govern.env.prod.d1_databases[0] });
    },
    (c) => {
      c.intelligence.env.prod.d1_databases[0].database_id = "other";
    },
    (c) => {
      c.gateway.env.prod.services.find((b) => b.binding === "MCP_CONNECTOR").service =
        "mcp-connector-test";
    },
    (c) => {
      c.hermes.env.prod.services.find((b) => b.binding === "GOVERN").entrypoint = "Wrong";
    },
    (c) => {
      c.govern.env.prod.services.find((b) => b.binding === "INTEGRATION_MANAGEMENT").service =
        "old";
    },
    (c) => {
      delete c.pipeline.env.prod;
    },
    (c) => {
      c.gateway.env.prod.account_id = "wrong";
    },
  ]) {
    const changed = structuredClone(config);
    alter(changed);
    assert.throws(
      () => assertContinuityTargets(changed, ["personal", "refusal"]),
      /Unexpected production/
    );
  }
});
test("forbids mutation and unconfirmed inventory response", async () => {
  let count = 0;
  await assert.rejects(
    runContinuitySchema({
      action: "apply",
      targets: ["pipeline"],
      request: async () => {
        count++;
      },
    }),
    /read-only/
  );
  assert.equal(count, 0);
  for (const response of [
    null,
    [],
    [{ success: false, results: [] }],
    [{ success: true }],
    [
      { success: true, results: [] },
      { success: true, results: [] },
    ],
  ])
    await assert.rejects(
      runContinuitySchema({
        action: "preflight",
        targets: ["pipeline"],
        request: async () => response,
      }),
      /inventory was not confirmed/
    );
});
test("changed exact migrations require new review before any remote read", () => {
  const root = mkdtempSync(join(tmpdir(), "continuity-prereq-"));
  try {
    for (const [sourceKind, def] of Object.entries(CONTINUITY_SOURCES)) {
      const path = join(root, def.path);
      mkdirSync(dirname(path), { recursive: true });
      writeFileSync(path, sql(sourceKind));
    }
    for (const kind of ["personal", "refusal", "authority"]) {
      const path = join(root, CONTINUITY_SOURCES[kind].path),
        original = readFileSync(path, "utf8");
      writeFileSync(path, original + "\n-- changed\n");
      assert.throws(
        () => continuitySchema(kind === "personal" ? "personal" : "refusal", root),
        /Review changed continuity migration/
      );
      writeFileSync(path, original);
    }
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
test("protected executor repeats read-only guards before approval and publication and retains evidence; CI test parity", () => {
  const shell = readFileSync(new URL("./circleci-production.sh", import.meta.url), "utf8");
  const matches = [
    ...shell.matchAll(
      /node scripts\/release\/production-continuity-schema\.mjs preflight "\$REPORT_DIR\/continuity-schema-(preflight|prepublish)\.json" "\$\{TARGETS\[@\]\}"/g
    ),
  ];
  assert.equal(matches.length, 2);
  const validation = shell.indexOf('if [[ "${RELEASE_VALIDATE_ONLY:-false}" == true ]]');
  assert.ok(matches[0].index < validation);
  assert.ok(
    matches[1].index > validation && matches[1].index < shell.indexOf('git tag "$TAG" "$SHA"')
  );
  assert.match(shell, /continuitySchemaEvidence:.*continuity-schema-prepublish.json/);
  for (const file of [
    ".circleci/config.yml",
    ".github/workflows/gate.yml",
    "scripts/vercel-ci/gates.json",
    "scripts/release/circleci-production.sh",
  ])
    assert.ok(
      readFileSync(new URL("../../" + file, import.meta.url), "utf8").includes(
        "scripts/release/production-continuity-schema.test.mjs"
      )
    );
});

test("receipt whitelists schema metadata instead of retaining unexpected provider fields", async () => {
  const f = fixture();
  try {
    const request = async (...args) => {
      const rows = await f.request(...args);
      rows[0].results = rows[0].results.map((row) => ({
        ...row,
        unexpected: "not-schema-evidence",
      }));
      return rows;
    };
    const result = await runContinuitySchema({
      action: "preflight",
      targets: ["pipeline"],
      request,
    });
    assert.doesNotMatch(JSON.stringify(result), /not-schema-evidence|unexpected/);
  } finally {
    f.close();
  }
});
