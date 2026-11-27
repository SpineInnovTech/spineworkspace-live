#!/usr/bin/env node
/**
 * P0.6 deploy readiness checklist — config/bindings/secrets/migrations without deploy.
 *
 * Usage:
 *   node scripts/p0-6-deploy-readiness.mjs
 *   node scripts/p0-6-deploy-readiness.mjs --json
 */
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const jsonOut = process.argv.includes("--json");

function run(cmd, args, { allowFail = false } = {}) {
  try {
    const out = execFileSync(cmd, args, {
      cwd: root,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
    });
    return { ok: true, tail: out.trim().split("\n").slice(-3).join("\n") };
  } catch (e) {
    const tail = `${e.stdout ?? ""}${e.stderr ?? ""}`.trim().split("\n").slice(-5).join("\n");
    if (allowFail) return { ok: false, tail };
    throw new Error(tail);
  }
}

const checks = [];

const gateway = run("node", ["scripts/smoke/verify-gateway-bindings.mjs"]);
checks.push({ id: "gateway-bindings", status: "PASS", tail: gateway.tail });

const agentRuntime = run("node", ["scripts/smoke/verify-agent-runtime-bindings.mjs"]);
checks.push({ id: "agent-runtime-bindings", status: "PASS", tail: agentRuntime.tail });

const c00 = run("node", ["scripts/p0-6-c00-environment-freeze.mjs"], { allowFail: true });
checks.push({
  id: "c00-prod-worker-declarations",
  status: c00.ok ? "PASS" : "FAIL",
  tail: c00.tail,
});

const continuityToml = readFileSync(
  join(root, "services/continuity/wrangler.toml"),
  "utf8"
);
const supermemoryDocumented = /SUPERMEMORY_API_KEY/.test(continuityToml);
checks.push({
  id: "continuity-supermemory-secret-documented",
  status: supermemoryDocumented ? "PASS" : "FAIL",
  tail: supermemoryDocumented
    ? "SUPERMEMORY_API_KEY documented in continuity wrangler.toml"
    : "missing SUPERMEMORY_API_KEY comment/docs",
});

const g15Migration = existsSync(
  join(root, "sql-migrations/d1/022_template_instances.sql")
);
checks.push({
  id: "g15-d1-migration-present",
  status: g15Migration ? "PASS" : "FAIL",
  tail: g15Migration
    ? "sql-migrations/d1/022_template_instances.sql present"
    : "migration missing",
});

const continuityProdBinding = /name = "spineworkspace-continuity"/.test(
  continuityToml
);
checks.push({
  id: "continuity-prod-worker-name",
  status: continuityProdBinding ? "PASS" : "FAIL",
  tail: continuityProdBinding
    ? "prod worker spineworkspace-continuity declared"
    : "prod name missing",
});

const contextFetchToml = readFileSync(
  join(root, "services/context-fetch/wrangler.toml"),
  "utf8"
);
const contextFetchProd = /\[env\.prod\]\s*\nname\s*=\s*"spineworkspace-context-fetch"/.test(
  contextFetchToml
);
const contextFetchProdBindings =
  contextFetchProd &&
  /\[\[env\.prod\.d1_databases\]\]/.test(contextFetchToml) &&
  /\[\[env\.prod\.vectorize\]\]/.test(contextFetchToml) &&
  /\[env\.prod\.durable_objects\]/.test(contextFetchToml) &&
  /\[\[env\.prod\.services\]\]\s*\nbinding = "SPINE"/.test(contextFetchToml) &&
  !/\[\[env\.prod\.kv_namespaces\]\]/.test(contextFetchToml);
checks.push({
  id: "context-fetch-prod-env",
  status: contextFetchProdBindings ? "PASS" : "FAIL",
  tail: contextFetchProdBindings
    ? "context-fetch env.prod reads Neon via SPINE + D1 edge cache + Vectorize + memory DO (no KV context replica)"
    : contextFetchProd
      ? "context-fetch env.prod missing Spine bindings or still declares KV"
      : "context-fetch missing env.prod block",
});

const agentToml = readFileSync(
  join(root, "services/iw-agent-runtime/wrangler.toml"),
  "utf8"
);
const continuityBinding = /binding = "CONTINUITY"[\s\S]*?service = "spineworkspace-continuity"/.test(
  agentToml
);
checks.push({
  id: "agent-runtime-continuity-binding",
  status: continuityBinding ? "PASS" : "FAIL",
  tail: continuityBinding
    ? "CONTINUITY -> spineworkspace-continuity in iw-agent-runtime prod"
    : "CONTINUITY binding missing",
});

const fail = checks.filter((c) => c.status === "FAIL").length;
const report = {
  program: "P0.6-deploy-readiness",
  checks,
  summary: { pass: checks.length - fail, fail },
  ready_for_deploy_attempt: fail === 0,
  boundary: [
    "Config readiness only — does not deploy or prove live runtime.",
    "SUPERMEMORY_API_KEY must be set via wrangler secret put before C13 live proof.",
    "D1 migration must be applied in target environment before G15 live use.",
  ],
};

if (jsonOut) {
  console.log(JSON.stringify(report, null, 2));
} else {
  console.log("=== P0.6 deploy readiness ===");
  for (const c of checks) console.log(`[${c.status}] ${c.id}`);
  console.log(`ready_for_deploy_attempt: ${report.ready_for_deploy_attempt}`);
}

process.exit(fail > 0 ? 1 : 0);
