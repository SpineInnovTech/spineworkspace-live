#!/usr/bin/env node
import { Client } from "pg";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync } from "node:fs";
import { resolve, join } from "node:path";
import { pathToFileURL } from "node:url";
import { ROOT, verificationEnvironment } from "./run-verification.mjs";

export const STORAGE_SUITES = [
  "services/pipeline/src/canonical/work-tenant-postgres.test.ts",
  "services/pipeline/src/canonical/work-retry-outbox.test.ts",
  "services/pipeline/src/goals/goal-binding-postgres.test.ts",
  "services/pipeline/src/goals/goal-tenant-references-postgres.test.ts",
  "services/spine/src/goals-tenant-reads-postgres.test.ts",
];
const DATABASES = ["storage_review", "goals_review", "goal_constraints_review"];

export function storageEnvironment(source) {
  if (source.SPINE_LOCAL_STORAGE_TEST_OWNED !== "true")
    throw new Error("Storage proofs require an explicitly owned disposable local PostgreSQL service");
  const port = source.SPINE_STORAGE_TEST_PORT ?? "5432";
  if (!/^\d+$/.test(port) || Number(port) < 1 || Number(port) > 65535)
    throw new Error("Invalid local storage test port");
  const url = name => `postgresql://postgres@127.0.0.1:${Number(port)}/${name}`;
  return {
    ...verificationEnvironment("candidate-fixtures", source),
    SPINE_LOCAL_STORAGE_TEST_OWNED: "true",
    SPINE_LOCAL_STORAGE_TEST_REQUIRED: "true",
    SPINE_LOCAL_STORAGE_TEST_DATABASE_URL: url(DATABASES[0]),
    SPINE_LOCAL_GOALS_TEST_DATABASE_URL: url(DATABASES[1]),
    SPINE_LOCAL_GOAL_CONSTRAINTS_TEST_DATABASE_URL: url(DATABASES[2]),
  };
}

async function provision(env) {
  const target = new URL(env.SPINE_LOCAL_STORAGE_TEST_DATABASE_URL);
  target.pathname = "/postgres";
  let client;
  for (let attempt = 0; attempt < 20; attempt++) {
    client = new Client({ connectionString: target.href, connectionTimeoutMillis: 1000, statement_timeout: 5000 });
    try { await client.connect(); break; }
    catch {
      await client.end().catch(() => {});
      if (attempt === 19) throw new Error("Owned local PostgreSQL service did not become ready");
      await new Promise(resolve => setTimeout(resolve, 500));
    }
  }
  try {
    for (const database of DATABASES) {
      const existing = await client.query("SELECT 1 FROM pg_database WHERE datname=$1", [database]);
      // Names are a closed constant list, never user-controlled SQL identifiers.
      if (!existing.rowCount) await client.query(`CREATE DATABASE "${database}"`);
    }
  } finally { await client.end(); }
}

export async function runStorageProof({
  source = process.env,
  root = ROOT,
  output = source.STORAGE_PROOF_OUTPUT_DIR ?? "/tmp/spine-storage-proof",
  prepare = provision,
  execute = spawnSync,
} = {}) {
  const env = storageEnvironment(source);
  for (const file of STORAGE_SUITES)
    if (!existsSync(join(root, file))) throw new Error(`Missing required storage suite: ${file}`);
  mkdirSync(output, { recursive: true });
  const reportPath = join(output, "tests.json");
  rmSync(reportPath, { force: true });
  await prepare(env);
  const result = execute("pnpm", ["exec", "vitest", "run", ...STORAGE_SUITES,
    "--maxWorkers=1", "--no-file-parallelism", "--reporter=default", "--reporter=json", `--outputFile=${reportPath}`],
  { cwd: root, env, stdio: "inherit", shell: false, timeout: 5 * 60 * 1000 });
  if (result.status !== 0 || result.signal || result.error)
    throw new Error("Required storage proof failed");
  const report = JSON.parse(readFileSync(reportPath, "utf8"));
  if (report.success !== true || report.numPassedTests < 1 || report.numFailedTests !== 0 || report.numPendingTests !== 0)
    throw new Error("Storage proof must execute passing tests without failures or skips");
  for (const file of STORAGE_SUITES) {
    const suite = report.testResults?.find(test => test.name === resolve(root, file));
    if (!suite?.assertionResults?.length || suite.assertionResults.some(test => test.status !== "passed"))
      throw new Error(`Storage suite did not fully execute: ${file}`);
  }
  return report;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  runStorageProof().then(report => console.log(`Local PostgreSQL/SQLite proof: ${report.numPassedTests} passed`))
    .catch(error => { console.error(error.message); process.exitCode = 1; });
}
