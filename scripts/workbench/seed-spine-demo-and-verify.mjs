#!/usr/bin/env node
/**
 * Workbench demo spine — seed (TEST lane) + verify projection surfaces read fabric data.
 *
 * Lanes:
 *   --local-verify     Hit mock gateway (:8786) compose + goals context (no cloud).
 *   --seed-d1          Run scripts/uat/seed-demo-tenant.ts --oauth (needs wrangler OAuth).
 *   --seed-neon        Run scripts/uat/seed-demo-tenant-neon.ts --apply (needs UAT_NEON_TEST_URL).
 *   --dry-run-test     Run scripts/uat/dry-run-demo-tenant.ts against gateway.test (optional UAT_BEARER).
 *
 * Usage:
 *   node scripts/workbench/seed-spine-demo-and-verify.mjs --local-verify
 *   node scripts/workbench/seed-spine-demo-and-verify.mjs --seed-d1 --seed-neon
 *   GATEWAY_URL=<gateway origin> node scripts/workbench/seed-spine-demo-and-verify.mjs --dry-run-test
 */
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "../..");
const argv = process.argv.slice(2);
const flag = (name) => argv.includes(`--${name}`);

const MOCK_GATEWAY =
  process.env.IW_GATEWAY_URL ||
  process.env.GATEWAY_URL ||
  process.env.NEXT_PUBLIC_IW_API_URL ||
  "http://127.0.0.1:8786";

function run(cmd, args, env = {}) {
  const result = spawnSync(cmd, args, {
    cwd: ROOT,
    env: { ...process.env, ...env },
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  });
  if (result.stdout) process.stdout.write(result.stdout);
  if (result.stderr) process.stderr.write(result.stderr);
  return result.status ?? 1;
}

async function localVerify() {
  const checks = [];
  const base = MOCK_GATEWAY.replace(/\/$/, "");

  async function get(path) {
    const res = await fetch(`${base}${path}`, {
      headers: { accept: "application/json", authorization: "Bearer mock-session" },
      signal: AbortSignal.timeout(8_000),
    });
    const body = await res.json().catch(() => null);
    return { ok: res.ok, status: res.status, body };
  }

  const health = await get("/health");
  checks.push({ name: "mock gateway health", pass: health.ok, detail: health.status });

  const compose = await get(
    "/api/v1/projections/compose/account-success?view=cs-accounts-hub&account_id=demo-uat-acme-acct-northwind"
  );
  const accounts =
    compose.body?.workbench?.entities?.account ??
    compose.body?.payload?.workbench?.entities?.account ??
    [];
  const northwind = Array.isArray(accounts)
    ? accounts.find((a) => String(a.name ?? a.account_name ?? "").includes("Northwind"))
    : null;
  checks.push({
    name: "account-success compose projects demo accounts",
    pass: compose.ok && Boolean(northwind),
    detail: northwind ? northwind.name ?? northwind.account_name : `compose ${compose.status}`,
  });

  const goals = await get("/api/v1/spine/goals/context?account_id=demo-uat-acme-acct-northwind");
  const evalCount = Array.isArray(goals.body?.evaluations) ? goals.body.evaluations.length : 0;
  checks.push({
    name: "spine goals context (ribbon path)",
    pass: goals.ok && evalCount > 0,
    detail: `evaluations=${evalCount}`,
  });

  const pipeline = await get("/api/v1/pipeline/entities?type=ticket&limit=5");
  const ticketCount = Array.isArray(pipeline.body?.entities) ? pipeline.body.entities.length : 0;
  checks.push({
    name: "pipeline entities (L1 hydrate path)",
    pass: pipeline.ok && ticketCount > 0,
    detail: `tickets=${ticketCount}`,
  });

  console.log("\nLocal verify summary:");
  let failed = 0;
  for (const c of checks) {
    const mark = c.pass ? "PASS" : "FAIL";
    if (!c.pass) failed += 1;
    console.log(`  [${mark}] ${c.name} — ${c.detail}`);
  }
  if (failed > 0) {
    console.error(
      `\nStart mock gateway: node .cursor/mock-gateway.mjs (or .cursor/cloud-agent-start.sh)\nThen set IW_GATEWAY_URL=${base} on apps/web dev.`
    );
    return 1;
  }
  console.log("\nWorkbench can project demo spine data locally when web points at this gateway.");
  return 0;
}

function main() {
  if (!flag("local-verify") && !flag("seed-d1") && !flag("seed-neon") && !flag("dry-run-test")) {
    console.log(`Workbench spine demo orchestrator

Flags (combine as needed):
  --local-verify   Verify mock gateway compose + goals + pipeline entities
  --seed-d1        Seed TEST D1 (tenant-demo-uat-acme) via wrangler OAuth
  --seed-neon      Mirror fixture to cz-test Neon (requires UAT_NEON_TEST_URL)
  --dry-run-test   HTTP step table against gateway.test

See docs/evidence/2026-10-24/workbench-spine-demo-seed.md
See docs/operations/seeded-uat-demo-tenant.md`);
    return 0;
  }

  let code = 0;

  if (flag("seed-d1")) {
    console.log("=== Seed TEST D1 (Spine fabric edge store) ===");
    code = run("pnpm", ["exec", "tsx", "scripts/uat/seed-demo-tenant.ts", "--oauth"]) || code;
  }

  if (flag("seed-neon")) {
    if (!process.env.UAT_NEON_TEST_URL && !process.env.DATABASE_URL) {
      console.error("FAIL: set UAT_NEON_TEST_URL (cz-test) or DATABASE_URL before --seed-neon");
      code = 1;
    } else {
      console.log("=== Seed cz-test Neon (Business Context spine tables) ===");
      code =
        run("pnpm", ["exec", "tsx", "scripts/uat/seed-demo-tenant-neon.ts", "--apply"]) || code;
    }
  }

  if (flag("dry-run-test")) {
  const gateway = process.env.GATEWAY_URL?.replace(/\/$/, "");
  if (!gateway) {
    console.error("GATEWAY_URL is required for --dry-run-test (the TEST fleet was removed; there is no default target).");
    process.exit(2);
  }
    console.log(`=== Dry run against ${gateway} ===`);
    const args = ["exec", "tsx", "scripts/uat/dry-run-demo-tenant.ts", "--gateway-url", gateway];
    if (!process.env.UAT_BEARER) args.push("--no-auth");
    code = run("pnpm", args) || code;
  }

  if (flag("local-verify")) {
    console.log("=== Local mock gateway verify ===");
    localVerify().then((c) => {
      process.exitCode = code || c;
    });
    return;
  }

  process.exitCode = code;
}

main();
