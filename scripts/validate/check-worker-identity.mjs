#!/usr/bin/env node
/**
 * Worker-identity regression check.
 *
 * Invariant (canon): a production environment name must resolve to the same
 * canonical worker identity that upstream service bindings target — and every
 * configured service-binding target must name a worker that actually exists
 * (deployed) or is declared by some wrangler.toml in the repo (deployable).
 *
 * Why: drifted env names ("loader env.production -> spineworkspace-prod",
 * gateway env.prod -> 15 dead "-prod" targets) both (a) create NEW workers on
 * deploy and (b) can overwrite an unrelated canonical worker. This check fails
 * the build rather than letting a deploy do damage.
 *
 * Usage:
 *   node scripts/validate/check-worker-identity.mjs            # vs committed snapshot
 *   node scripts/validate/check-worker-identity.mjs --refresh  # query CF API, rewrite snapshot
 *
 * Snapshot: scripts/inventory/worker-inventory.deployed.txt (one script name per line).
 */

import { readFileSync, writeFileSync } from "node:fs";
import { execSync } from "node:child_process";
import { readdirSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const SNAPSHOT = join(root, "scripts/inventory/worker-inventory.deployed.txt");

// Canonical prod identity per service dir — the worker upstream bindings must
// target. Migration rule (2026-09-30 rename): prod env name = "spineworkspace-" +
// service short-name. Legacy bare/*-prod identities are pre-migration state and
// fail this check until the staged deploys land.
const CANONICAL_PROD = {
  admin: "spineworkspace-admin",
  billing: "spineworkspace-billing",
  connector: "spineworkspace-connector",
  "connector-sync": "spineworkspace-connector-sync",
  continuity: "spineworkspace-continuity",
  gateway: "spineworkspace-gateway",
  govern: "spineworkspace-govern",
  hermes: "spineworkspace-hermes",
  intelligence: "spineworkspace-intelligence",
  "integration-management-mcp": "spineworkspace-integration-management-mcp",
  "iw-agent-runtime": "spineworkspace-agent-runtime",
  knowledge: "spineworkspace-knowledge",
  loader: "spineworkspace-loader",
  "marketplace-installation": "spineworkspace-marketplace-installation",
  "mcp-connector": "spineworkspace-mcp-connector",
  "mcp-gateway": "spineworkspace-mcp-gateway",
  "mcp-pool": "spineworkspace-mcp-pool",
  pipeline: "spineworkspace-pipeline",
  "schema-ai": "spineworkspace-schema-ai",
  "session-logs": "spineworkspace-session-logs",
  signals: "spineworkspace-signals",
  spine: "spineworkspace-spine",
  store: "spineworkspace-store",
  tenants: "spineworkspace-tenants",
  "twin-orchestrator": "spineworkspace-twin-orchestrator",
  "webhook-ingress": "spineworkspace-webhook-ingress",
  workflow: "spineworkspace-workflow",
};

const PROD_ENVS = new Set(["prod", "production"]);

function wranglerFiles() {
  const dirs = [join(root, "services"), join(root, "apps")];
  const out = [];
  for (const d of dirs) {
    for (const sub of readdirSync(d)) {
      const f = join(d, sub, "wrangler.toml");
      try { statSync(f); out.push([`${d.endsWith("apps") ? "apps/" : ""}${sub}`, f]); } catch {}
    }
  }
  return out;
}

/** Minimal TOML name/binding extraction — names and service targets only. */
function parseWrangler(src) {
  const top = (src.match(/^name\s*=\s*"([^"]+)"/m) || [])[1] ?? null;
  const envs = {};
  let cur = null;
  for (const line of src.split("\n")) {
    const em = line.match(/^\[env\.([A-Za-z0-9_-]+)\]/);
    if (em) { cur = em[1]; envs[cur] = { name: null }; continue; }
    if (/^\[/.test(line) && !em && !line.startsWith("[[env.")) {
      if (!line.startsWith("[[")) cur = cur; // keep — sub-tables inherit env
    }
    const nm = line.match(/^name\s*=\s*"([^"]+)"/);
    if (cur && nm) envs[cur].name = nm[1];
  }
  const targets = [];
  for (const m of src.matchAll(/binding\s*=\s*"([^"]+)"\s*\n\s*service\s*=\s*"([^"]+)"/g)) {
    targets.push({ binding: m[1], service: m[2] });
  }
  return { top, envs, targets };
}

function refreshDeployed() {
  const token = process.env.CLOUDFLARE_API_TOKEN;
  const acct = process.env.CLOUDFLARE_ACCOUNT_ID ?? "a1bbbb12a32cdbb68dd170b09fe8b5f3";
  if (!token) { console.error("CLOUDFLARE_API_TOKEN required for --refresh"); process.exit(2); }
  const res = execSync(
    `curl -s "https://api.cloudflare.com/client/v4/accounts/${acct}/workers/scripts?per_page=100" ` +
    `-H "Authorization: Bearer ${token}"`, { maxBuffer: 8e6 }).toString();
  const names = (JSON.parse(res).result ?? []).map((r) => r.id).sort();
  writeFileSync(SNAPSHOT, names.join("\n") + "\n");
  return names;
}

function main() {
  const deployed = new Set(
    process.argv.includes("--refresh")
      ? refreshDeployed()
      : readFileSync(SNAPSHOT, "utf8").split("\n").filter(Boolean)
  );

  const violations = [];
  const warnings = [];
  const declared = new Set(); // every name any wrangler could deploy to

  const files = wranglerFiles();
  const parsed = files.map(([svc, f]) => [svc, f, parseWrangler(readFileSync(f, "utf8"))]);
  for (const [, , p] of parsed) {
    if (p.top) declared.add(p.top);
    for (const e of Object.values(p.envs)) if (e.name) declared.add(e.name);
  }

  for (const [svc, f, p] of parsed) {
    const rel = f.replace(root + "/", "");
    const canonical = CANONICAL_PROD[svc];

    // R1: prod env name must equal canonical identity
    for (const [env, ev] of Object.entries(p.envs)) {
      if (!PROD_ENVS.has(env)) continue;
      const name = ev.name ?? p.top;
      if (canonical && name !== canonical) {
        violations.push(
          `${rel}: env.${env} name "${name}" != canonical "${canonical}" ` +
          `(deploy would ${deployed.has(name) ? "overwrite " + name : `create new worker "${name}"`} — ` +
          `bound identity is "${canonical}")`
        );
      }
    }
    // top-level deploy to a non-canonical prod name
    if (canonical && p.top && !deployed.has(p.top) && !Object.values(p.envs).some(e => PROD_ENVS.has(e[0]))) {
      // top name is not deployed and no prod env — deploy would create it
      if (!Object.keys(p.envs).some(e => PROD_ENVS.has(e))) {
        warnings.push(`${rel}: top-level name "${p.top}" not deployed (no prod env declared)`);
      }
    }

    // R2: every service-binding target must be deployed or declared
    for (const t of p.targets) {
      if (!deployed.has(t.service) && !declared.has(t.service)) {
        violations.push(`${rel}: binding ${t.binding} -> "${t.service}" is not deployed or declared anywhere`);
      } else if (!deployed.has(t.service)) {
        warnings.push(`${rel}: binding ${t.binding} -> "${t.service}" declared but not deployed`);
      }
    }

    // R3: env.prod name must not collide with another service's canonical identity
    for (const [env, ev] of Object.entries(p.envs)) {
      if (!PROD_ENVS.has(env)) continue;
      const name = ev.name ?? p.top;
      for (const [otherSvc, otherCanon] of Object.entries(CANONICAL_PROD)) {
        if (otherSvc !== svc && name === otherCanon) {
          violations.push(
            `${rel}: env.${env} name "${name}" collides with canonical identity of service "${otherSvc}" ` +
            `(deploy would OVERWRITE that worker)`
          );
        }
      }
    }
  }

  for (const w of warnings) console.log(`  WARN  ${w}`);
  if (violations.length) {
    console.log("\nworker-identity violations:");
    for (const v of violations) console.log(`  FAIL  ${v}`);
    process.exit(1);
  }
  console.log(`worker-identity: clean — ${files.length} configs, ${deployed.size} deployed workers, ${warnings.length} warnings`);
}

main();
