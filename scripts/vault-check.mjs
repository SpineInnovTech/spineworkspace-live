#!/usr/bin/env node
/**
 * vault-check — verify every secret/env/key added in a change is registered
 * in the Infisical vault (iw-providers). Used by the secrets-vault workflow.
 *
 * Env: INFISICAL_TOKEN (service token, read scope), INFISICAL_PROJECT_ID,
 *      INFISICAL_ENV (default prod). Optional: BASE_REF (diff base; default origin/HEAD~1).
 * Exit 1 prints missing keys. --names-only prints discovered keys and exits 0.
 */
import { execSync } from "node:child_process";

const PROJECT = process.env.INFISICAL_PROJECT_ID || "6b21acb7-79c9-48bf-82e7-bf1a4dc9c031";
const ENV = process.env.INFISICAL_ENV || "prod";
const TOKEN = process.env.INFISICAL_TOKEN;
const NAMES_ONLY = process.argv.includes("--names-only");

const SECRET_KEY = /SECRET|_KEY|TOKEN|PASSWORD|CREDENTIAL|PRIVATE/i;
const NON_SECRET = /^(PATH|HOME|SHELL|TERM|PWD|LANG|EDITOR|USER|SHLVL|HOSTNAME|LOGNAME|TMPDIR|NODE_ENV|CI|GITHUB_)/;

function addedLines() {
  const base = process.env.BASE_REF || "origin/main";
  const diffs = [];
  for (const spec of [`git diff ${base}...HEAD`, `git diff ${base}`, "git diff HEAD~1"]) {
    try {
      const d = execSync(spec, { encoding: "utf8", maxBuffer: 20 * 1024 * 1024 });
      if (d) { diffs.push(d); break; }
    } catch { /* try next spec */ }
  }
  return diffs.join("\n").split("\n").filter((l) => l.startsWith("+") && !l.startsWith("+++"));
}

function candidateKeys(lines) {
  const keys = new Set();
  for (const l of lines) {
    const body = l.slice(1);
    // .env / .dev.vars style: KEY=value
    for (const m of body.matchAll(/^\s*([A-Z][A-Z0-9_]{3,60})\s*=/g)) keys.add(m[1]);
    // quoted config: "KEY": / "KEY": "..."
    for (const m of body.matchAll(/["']([A-Z][A-Z0-9_]{3,60})["']\s*:/g)) keys.add(m[1]);
    // wrangler secret put KEY
    for (const m of body.matchAll(/wrangler\s+secret\s+put\s+([A-Z][A-Z0-9_]+)/g)) keys.add(m[1]);
    // bindings = "KEY" in wrangler/env blocks
    for (const m of body.matchAll(/binding\s*=\s*"([A-Z][A-Z0-9_]{3,60})"/g)) keys.add(m[1]);
  }
  return [...keys].filter((k) => SECRET_KEY.test(k) && !NON_SECRET.test(k));
}

async function vaultKeys() {
  const url = `https://app.infisical.com/api/v3/secrets/raw?environment=${ENV}&workspaceId=${PROJECT}&secretPath=%2F&include_imports=true`;
  const r = await fetch(url, { headers: { Authorization: `Bearer ${TOKEN}` } });
  if (!r.ok) throw new Error(`infisical ${r.status}`);
  const d = await r.json();
  return new Set((d.secrets || []).map((s) => s.secretKey));
}

const candidates = candidateKeys(addedLines());
if (NAMES_ONLY) { console.log(candidates.join("\n")); process.exit(0); }
if (!TOKEN) { console.log("INFISICAL_TOKEN not set — skipping vault check"); process.exit(0); }

const existing = await vaultKeys();
const missing = candidates.filter((k) => !existing.has(k));

if (missing.length) {
  console.log(`Missing from Infisical (${ENV}/${PROJECT}):`);
  for (const k of missing) console.log(`  - ${k}`);
  console.log("\nRegister via the Infisical MCP or the secrets-vault dispatch workflow.");
  process.exit(1);
}
console.log(`vault-check OK — ${candidates.length} secret-like key(s) all registered`);
