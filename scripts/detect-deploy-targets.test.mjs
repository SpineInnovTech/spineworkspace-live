import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { test } from "node:test";

function detect(paths) {
  const bin = mkdtempSync(join(tmpdir(), "detect-deploy-"));
  try {
    writeFileSync(join(bin, "git"), '#!/bin/sh\nprintf "%s\\n" "$DEPLOY_TEST_PATHS"\n', { mode: 0o755 });
    const result = spawnSync("bash", ["scripts/detect-deploy-targets.sh", "base..head"], {
      encoding: "utf8", env: { ...process.env, PATH: `${bin}:${process.env.PATH}`, DEPLOY_TEST_PATHS: paths.join("\n") },
    });
    assert.equal(result.status, 0, result.stderr);
    return JSON.parse(result.stdout);
  } finally { rmSync(bin, { recursive: true, force: true }); }
}

test("Loader source selects its Worker without the obsolete Connector parent", () => {
  assert.deepEqual(detect(["services/loader/src/index.ts"]), ["loader"]);
});
test("Loader is retained when shared packages also change", () => {
  assert.ok(detect(["services/loader/src/index.ts", "packages/connectors/src/sync.ts"]).includes("loader"));
});
test("shared changes include Loader while preserving the Gateway boundary", () => {
  const targets = detect(["pnpm-lock.yaml"]);
  assert.ok(targets.includes("loader"));
  assert.ok(!targets.includes("gateway"));
});
test("personal managed-connection schema and shared contracts select Gateway", () => {
  assert.deepEqual(detect(["sql-migrations/d1/031_managed_connection_intents.sql"]), ["gateway"]);
  assert.deepEqual(detect(["sql-migrations/d1/033_personal_hubspot_company_grants.sql"]), ["gateway"]);
  assert.ok(detect(["packages/contracts/src/managed-connections.ts"]).includes("gateway"));
});
