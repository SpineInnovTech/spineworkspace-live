#!/usr/bin/env node
/** Validation only. Never supplies deployment credentials or publishes Workers. */
import { readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import { resolve } from "node:path";
import { parse } from "yaml";

const ROOT = fileURLToPath(new URL("../../", import.meta.url));
export const POSTGRES_IMAGE = "postgres@sha256:029660641a0cfc575b14f336ba448fb8a75fd595d42e1fa316b9fb4378742297";

export function validateGates(gates, circle) {
  const expected = circle.jobs.gate.steps.filter(step => step.run?.name?.includes("(hard gate)"))
    .map(({ run }) => ({ name: run.name, command: run.command }));
  if (!Array.isArray(gates) || JSON.stringify(gates) !== JSON.stringify(expected)) {
    throw new Error("Vercel CI hard gates drifted from CircleCI; reconcile gates.json before running");
  }
  return gates;
}

export function runGates(gates, env, run = spawnSync) {
  for (const gate of gates) {
    console.log(`\n=== ${gate.name} ===`);
    const result = run("bash", ["-euo", "pipefail", "-c", gate.command], { cwd: ROOT, env, stdio: "inherit" });
    if (result.error || result.status !== 0) return result.status || 1;
  }
  return 0;
}

export function main(run = spawnSync) {
  const gates = validateGates(
    JSON.parse(readFileSync(new URL("./gates.json", import.meta.url), "utf8")),
    parse(readFileSync(resolve(ROOT, ".circleci/config.yml"), "utf8")),
  );
  // Use only a disposable local database, never inherited provider credentials.
  const env = { ...process.env, CI: "true", TURBO_TELEMETRY_DISABLED: "1",
    TURBO_CONCURRENCY: "2", SPINE_LOCAL_STORAGE_TEST_OWNED: "true", SPINE_STORAGE_TEST_PORT: "5432" };
  for (const key of Object.keys(env)) {
    if (/DATABASE_URL|CLOUDFLARE.*TOKEN|CLOUDFLARE.*KEY|VERCEL_TOKEN|INFISICAL_TOKEN/.test(key)) delete env[key];
  }
  const name = `spine-vercel-ci-postgres-${process.pid}`;
  const docker = (args, stdio = "inherit") => run("docker", args, { cwd: ROOT, env, stdio });
  const started = docker(["run", "--detach", "--rm", "--name", name,
    "--publish", "127.0.0.1:5432:5432", "--env", "POSTGRES_HOST_AUTH_METHOD=trust",
    "--env", "POSTGRES_DB=postgres", POSTGRES_IMAGE]);
  if (started.error || started.status !== 0) {
    console.error("Cannot start disposable PostgreSQL. Docker is required; no remote database fallback.");
    return 1;
  }
  try {
    const ready = run("bash", ["-euo", "pipefail", "-c",
      'for attempt in $(seq 1 120); do if docker exec "$1" pg_isready -h 127.0.0.1 -U postgres >/dev/null 2>&1; then exit 0; fi; sleep 1; done; echo "PostgreSQL readiness timed out" >&2; exit 1',
      "wait-for-postgres", name], { cwd: ROOT, env, stdio: "inherit" });
    if (ready.error || ready.status !== 0) return 1;
    return runGates(gates, env, run);
  } finally {
    const stopped = docker(["rm", "--force", name]);
    if (stopped.error || stopped.status !== 0) console.error("Disposable PostgreSQL cleanup failed.");
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  process.exitCode = main();
}
