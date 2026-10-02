#!/usr/bin/env node
/**
 * P0.6 preview/prod deploy plan for certification-critical workers.
 *
 * Prints ordered operator commands — does NOT deploy. Requires operator
 * Cloudflare credentials at execution time.
 *
 * Usage:
 *   node scripts/p0-6-preview-deploy-plan.mjs
 *   node scripts/p0-6-preview-deploy-plan.mjs --json
 *   node scripts/p0-6-preview-deploy-plan.mjs --env test
 */
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const jsonOut = process.argv.includes("--json");
const targetEnv = process.argv.includes("--env")
  ? process.argv[process.argv.indexOf("--env") + 1] ?? "prod"
  : "prod";

function run(cmd, args, { allowFail = false } = {}) {
  try {
    const out = execFileSync(cmd, args, {
      cwd: root,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
    }).trim();
    return { ok: true, out };
  } catch (e) {
    const out = `${e.stdout ?? ""}${e.stderr ?? ""}`.trim();
    if (allowFail) return { ok: false, out };
    throw new Error(out);
  }
}

const readiness = run("node", ["scripts/p0-6-deploy-readiness.mjs", "--json"], {
  allowFail: true,
});
const readinessReport = readiness.ok ? JSON.parse(readiness.out) : null;

const migrationPath = "sql-migrations/d1/022_template_instances.sql";
const migrationPresent = existsSync(join(root, migrationPath));

const workerPlans = [
  {
    service: "continuity",
    cwd: "services/continuity",
    worker: targetEnv === "prod" ? "spineworkspace-continuity" : "continuity-test",
    env_flag: `--env=${targetEnv}`,
    post_deploy: [
      `pnpm exec wrangler secret put SUPERMEMORY_API_KEY --name ${targetEnv === "prod" ? "spineworkspace-continuity" : "continuity-test"}`,
    ],
    rationale: "C13 historical recall + G50 grounding mirror; Twin uses CONTINUITY binding",
  },
  {
    service: "iw-agent-runtime",
    cwd: "services/iw-agent-runtime",
    worker:
      targetEnv === "prod" ? "spineworkspace-agent-runtime" : "spineworkspace-agent-runtime-test",
    env_flag: `--env=${targetEnv}`,
    post_deploy: [],
    rationale: "Twin runtime + CONTINUITY recall path for C04/C13/C14",
  },
  {
    service: "context-fetch",
    cwd: "services/context-fetch",
    worker: "spineworkspace-context-fetch",
    env_flag: targetEnv === "prod" ? "--env=prod" : "",
    post_deploy: [],
    rationale: "C03 bounded active context — gateway CONTEXT_FETCH binding",
  },
];

const preDeploy = [
  "node scripts/p0-6-deploy-readiness.mjs",
  "node scripts/p0-6-preflight-validate.mjs  # must exit 0 before live C01",
];

if (migrationPresent) {
  preDeploy.push(
    `pnpm exec wrangler d1 execute spineworkspace-spine-cache --remote -c services/gateway/wrangler.toml --file=${migrationPath}  # G15 template_instances`
  );
}

const deployCommands = workerPlans.map((w) => ({
  service: w.service,
  command: `cd ${w.cwd} && env -u CLOUDFLARE_API_TOKEN pnpm exec wrangler deploy ${w.env_flag}`.trim(),
  worker: w.worker,
  post_deploy: w.post_deploy,
  rationale: w.rationale,
}));

const postDeploy = [
  "node scripts/p0-6-capture-revisions.mjs --apply",
  "node scripts/p0-6-c01-multi-source-harness.mjs",
  "node scripts/p0-6-g42-host-install-harness.mjs",
  "node scripts/p0-6-c14-harness.mjs",
];

const report = {
  program: "P0.6-preview-deploy-plan",
  target_env: targetEnv,
  ready_for_deploy_attempt: readinessReport?.ready_for_deploy_attempt ?? false,
  deploy_readiness: readinessReport?.checks ?? null,
  pre_deploy: preDeploy,
  deploy_commands: deployCommands,
  post_deploy: postDeploy,
  safety: [
    "Use preview/test env first unless operator explicitly certifies prod.",
    "unset CLOUDFLARE_API_TOKEN if ambient token belongs to wrong Cloudflare project (see deployment-validate skill).",
    "Never commit secret values — SUPERMEMORY_API_KEY via wrangler secret put only.",
    "This script prints commands only; it does not deploy.",
  ],
  boundary: "Deploy plan is not PRODUCTION PROVEN — live traces still required after deploy.",
};

if (jsonOut) {
  console.log(JSON.stringify(report, null, 2));
} else {
  console.log(`=== P0.6 deploy plan (target: ${targetEnv}) ===`);
  console.log(`ready_for_deploy_attempt: ${report.ready_for_deploy_attempt}`);
  console.log("");
  console.log("Pre-deploy:");
  for (const cmd of preDeploy) console.log(`  ${cmd}`);
  console.log("");
  console.log("Deploy (operator executes with valid Cloudflare auth):");
  for (const row of deployCommands) {
    console.log(`  # ${row.service}: ${row.rationale}`);
    console.log(`  ${row.command}`);
    for (const post of row.post_deploy) console.log(`  ${post}`);
    console.log("");
  }
  console.log("Post-deploy:");
  for (const cmd of postDeploy) console.log(`  ${cmd}`);
}

process.exit(report.ready_for_deploy_attempt ? 0 : 1);
