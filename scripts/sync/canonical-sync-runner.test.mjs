import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import {
  checkTargetDir,
  planSynchronization,
  syncToTargetDir,
} from "./canonical-sync-runner.mjs";

const REPO_ROOT = resolve(import.meta.dirname, "../..");

test("planSynchronization maps frontend-safe packages accurately and skips backend/docs-only edits", () => {
  const docsPlan = planSynchronization(REPO_ROOT, {
    changedFilesCsv: "docs/canon/README.md,README.md",
  });
  assert.equal(docsPlan.docsOnly, true);
  assert.deepEqual(docsPlan.affectedPackages, []);
  assert.deepEqual(docsPlan.targetConsumers, []);

  const backendPlan = planSynchronization(REPO_ROOT, {
    changedFilesCsv: "services/pipeline/src/index.ts,services/mcp-pool/src/index.ts",
  });
  assert.equal(backendPlan.docsOnly, false);
  assert.deepEqual(backendPlan.affectedPackages, []);
  assert.deepEqual(backendPlan.targetConsumers, []);

  const workbenchPlan = planSynchronization(REPO_ROOT, {
    changedFilesCsv: "packages/workbenches/src/account-success/index.ts",
  });
  assert.ok(workbenchPlan.affectedPackages.includes("workbench"));
  assert.deepEqual(workbenchPlan.targetConsumers, ["account-success"]);

  const contractPlan = planSynchronization(REPO_ROOT, {
    changedFilesCsv:
      "services/gateway/src/platform-contract.json,packages/contracts/src/mcp-provisioning.ts",
  });
  assert.equal(contractPlan.requiresCompatibilityReview, true);
  assert.deepEqual(contractPlan.targetConsumers, ["account-success", "archive-to-app-bridge-85"]);
});

test("syncToTargetDir exports frontend-safe contract lock & detects post-sync edits", async () => {
  const targetDir = mkdtempSync(join(tmpdir(), "canonical-sync-test-"));
  try {
    mkdirSync(targetDir, { recursive: true });
    writeFileSync(
      join(targetDir, "spine-sync.consumer.json"),
      JSON.stringify(
        {
          version: "spine-sync-consumer.v1",
          consumer: "NirmalPrinceJ/archive-to-app-bridge-85",
          canonicalSource: "SpineInnovTech/spineworkspace-live",
          canonicalBranch: "main",
          direction: "one-way-from-canonical",
          lockManifestPath: "spine-sync.lock.json",
          contractLockPath: "spine-contract.lock.json",
          allowedPackages: ["gateway-sdk", "contracts", "design-system", "mcp-registry-contracts"],
          optionalPackages: ["workbench"],
          forbiddenPackages: ["backend-runtime", "database-migrations", "infrastructure-secrets"],
        },
        null,
        2
      )
    );

    const res = await syncToTargetDir(REPO_ROOT, "archive-to-app-bridge-85", targetDir);
    assert.ok(res.commit.length >= 7);

    const lock = JSON.parse(readFileSync(join(targetDir, "spine-contract.lock.json"), "utf8"));
    assert.equal(lock.branch, "main");
    assert.equal(lock.sourceCommit, res.commit);
    assert.equal(lock.gateway, "https://gateway.spineworkspace.com");
    assert.ok(Array.isArray(lock.operations) && lock.operations.length > 0);
    assert.ok(lock.packages["gateway-sdk"]);
    assert.ok(lock.packages.contracts);
    assert.ok(lock.packages["design-system"]);
    assert.ok(lock.packages["mcp-registry-contracts"]);

    const syncLock = JSON.parse(readFileSync(join(targetDir, "spine-sync.lock.json"), "utf8"));
    assert.equal(syncLock.source, "SpineInnovTech/spineworkspace-live");
    assert.equal(syncLock.branch, "main");
    assert.equal(syncLock.sourceCommit, res.commit);
    assert.equal(syncLock.packages["backend-runtime"], undefined);

    // Never leaks backend services or SQL migrations
    assert.equal(existsSync(join(targetDir, "services")), false);
    assert.equal(existsSync(join(targetDir, "sql-migrations")), false);

    // Verification passes cleanly
    const verified = checkTargetDir(targetDir, { source: REPO_ROOT });
    assert.equal(verified.sourceCommit, res.commit);

    // Hand edit triggers integrity failure
    const opsPath = join(targetDir, "src/lib/spine-contract/operations.generated.ts");
    writeFileSync(opsPath, `${readFileSync(opsPath, "utf8")}\n// tampered`);
    assert.throws(() => checkTargetDir(targetDir), /hash mismatch/);

    // Verify second consumer (account-success) receives workbench/sdk vendor packages + clean lock
    const accountSuccessDir = mkdtempSync(join(tmpdir(), "canonical-sync-cs-"));
    try {
      const csRes = await syncToTargetDir(REPO_ROOT, "account-success", accountSuccessDir);
      const csLock = JSON.parse(
        readFileSync(join(accountSuccessDir, "spine-contract.lock.json"), "utf8")
      );
      assert.equal(csLock.sourceCommit, csRes.commit);
      assert.ok(
        existsSync(join(accountSuccessDir, "vendor/packages/workbenches/src/account-success"))
      );
      assert.ok(existsSync(join(accountSuccessDir, "vendor/packages/gateway-sdk")));
      assert.equal(existsSync(join(accountSuccessDir, "vendor/services")), false);
      checkTargetDir(accountSuccessDir, { source: REPO_ROOT });
    } finally {
      rmSync(accountSuccessDir, { recursive: true, force: true });
    }
  } finally {
    rmSync(targetDir, { recursive: true, force: true });
  }
});
