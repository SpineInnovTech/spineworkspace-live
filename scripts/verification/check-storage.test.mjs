import assert from "node:assert/strict";
import test from "node:test";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { STORAGE_SUITES, runStorageProof, storageEnvironment } from "./check-storage.mjs";
import { ROOT } from "./run-verification.mjs";

test("storage proof refuses implicit ownership or nonlocal port input and ignores ambient database credentials", () => {
  assert.throws(() => storageEnvironment({}), /explicitly owned/);
  for (const port of ["0", "65536", "remote:5432", "5432/database", "-1"])
    assert.throws(() => storageEnvironment({ SPINE_LOCAL_STORAGE_TEST_OWNED: "true", SPINE_STORAGE_TEST_PORT: port }), /Invalid/);
  const env = storageEnvironment({ SPINE_LOCAL_STORAGE_TEST_OWNED: "true", DATABASE_URL: "must-not-propagate", PGPASSWORD: "must-not-propagate" });
  assert.equal(env.DATABASE_URL, "");
  assert.equal(env.PGPASSWORD, undefined);
  assert.equal(env.SPINE_LOCAL_STORAGE_TEST_DATABASE_URL, "postgresql://postgres@127.0.0.1:5432/storage_review");
  assert.equal(env.SPINE_LOCAL_STORAGE_TEST_REQUIRED, "true");
});

for (const scenario of ["failure", "missing-report", "skipped", "missing-suite", "success"]) {
  test(`storage runner handles ${scenario} without false success`, async () => {
    const output = mkdtempSync(join(tmpdir(), "storage-gate-"));
    try {
      const execute = (_command, args, options) => {
        assert.equal(options.env.SPINE_LOCAL_STORAGE_TEST_REQUIRED, "true");
        assert.ok(args.includes("--no-file-parallelism"));
        if (scenario !== "missing-report") writeFileSync(join(output, "tests.json"), JSON.stringify({
          success: true, numPassedTests: 5, numFailedTests: 0, numPendingTests: scenario === "skipped" ? 1 : 0,
          testResults: (scenario === "missing-suite" ? STORAGE_SUITES.slice(1) : STORAGE_SUITES).map(file => ({
            name: resolve(ROOT, file), assertionResults: [{ status: "passed" }],
          })),
        }));
        return { status: scenario === "failure" ? 1 : 0 };
      };
      const promise = runStorageProof({ source: { SPINE_LOCAL_STORAGE_TEST_OWNED: "true" }, output, prepare: async () => {}, execute });
      if (scenario === "success") assert.equal((await promise).numPassedTests, 5);
      else await assert.rejects(promise);
    } finally { rmSync(output, { recursive: true, force: true }); }
  });
}
