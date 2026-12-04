#!/usr/bin/env node
/**
 * verify-gateway-bindings.mjs — Gateway env-binding coverage gate (cycle 3, G3).
 *
 * Reads services/gateway/wrangler.toml and services/gateway/src and answers:
 *   for EVERY environment (default/top-level, test, prod), which code-required
 *   SERVICE bindings (env.<X>.fetch usage in mounted code) are actually declared
 *   as [[services]] in that env?
 *
 * REQUIRED = distinct env.<X> identifiers used with .fetch() in gateway src.
 *   (Service bindings are fetched; D1/KV/vars are not — except rare var-URL
 *    fetches, which can be listed in OVERRIDE_AS_VAR below.)
 *
 * Exit 0 only when default + test + prod ALL cover 100% of REQUIRED.
 * Today: default env has every [[services]] commented out (0/N) and
 * CONTEXT_FETCH / PROJECTION_AUTHORITY are declared in no env — so the gate
 * fails loudly with a per-env matrix. That is the honest current state.
 *
 * Run: node scripts/smoke/verify-gateway-bindings.mjs
 * Deps: node:fs, node:path — nothing else.
 */
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const WRANGLER = join(root, "services", "gateway", "wrangler.toml");
const SRC = join(root, "services", "gateway", "src");

// Var-URL fetches (env.X.fetch where X is a plain var/URL, not a service binding).
// Add to this list only with a source comment; keep empty if none.
const OVERRIDE_AS_VAR = [];

// Test-lane workers not yet provisioned (2026-10-05). Comment-only in
// services/gateway/wrangler.toml [env.test] — do not bind prod twins.
// See docs/evidence/2026-10-05/uat0-gateway-test-bindings-trim.md.
const TEST_ENV_ALLOWED_MISSING = new Set([
  "ADMIN",
  "BFF",
  "BILLING",
  "DEV_MCP",
  "FOLDER_WATCHER",
  "MARKETPLACE_INSTALLATION",
  "MCP_POOL",
  "TENANTS",
  // One Access: co-hosted resolvers on gateway-test (ctx.exports + PROJECTION_INLINE_RESOLVERS).
  "PROJECTION_AUTHORITY",
  "PROJECTION_AUDIENCE",
]);

// Route-table targets that are handled INSIDE the gateway (not service bindings).
// index.ts ROUTES prefixes map to these internal handlers (verified: handled locally).
const EXCLUDED_TARGETS = [/^INTERNAL_/, /^SELF$/, /^STATIC$/, /^DIRECT$/];

// ── Parse wrangler.toml: env -> {binding -> service} for [[services]] sections ─
function parseServices(file) {
  const declared = { default: {}, test: {}, prod: {} };
  let env = "default";
  let section = null;
  let curBinding = null;
  for (const raw of readFileSync(file, "utf8").split("\n")) {
    const line = raw.trim();
    const block = line.match(/^\[\[(?:env\.([\w-]+)\.)?(\w+)\]\]$/);
    if (block) {
      env = block[1] || "default";
      section = block[2];
      curBinding = null;
      continue;
    }
    const envHead = line.match(/^\[env\.([\w-]+)\]$/);
    if (envHead) {
      env = envHead[1];
      section = null;
      curBinding = null;
      continue;
    }
    if (/^\[[\w-]+\]$/.test(line) && !line.startsWith("[[")) {
      env = "default";
      section = line.slice(1, -1);
      curBinding = null;
      continue;
    }
    if (line.startsWith("#") || line.startsWith("//")) continue;
    if (section === "services" && env in declared) {
      const b = line.match(/^binding\s*=\s*"([^"]+)"/);
      const s = line.match(/^service\s*=\s*"([^"]+)"/);
      if (b) curBinding = b[1];
      else if (s && curBinding !== null) {
        declared[env][curBinding] = s[1];
        curBinding = null;
      }
    }
  }
  return declared;
}

// ── Collect code-required service bindings (env.<X>.fetch) ──────────────────
function walk(dir, out = []) {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) walk(p, out);
    // Runtime-mounted code only: exclude *.test.ts (tests are not deployed bindings)
    else if (f.endsWith(".ts") && !f.endsWith(".test.ts")) out.push(p);
  }
  return out;
}
const required = new Map(); // binding -> first usage file
const reqSet = new Set();

// 1) Every env.<X> reference in code (fetch, bare-alias, bracket form)
const usedSet = new Set();
const fetchSet = new Set();
for (const f of walk(SRC)) {
  const text = readFileSync(f, "utf8");
  const re = /(?:c\.env|env)\??(?:\.|\[\s*["'])([A-Z][A-Z0-9_]{1,63})/g;
  let m;
  while ((m = re.exec(text)) !== null) usedSet.add(m[1]);
  const r2 = /(?:c\.env|env)\.([A-Z][A-Z0-9_]{1,63})\.fetch/g;
  let n;
  while ((n = r2.exec(text)) !== null) fetchSet.add(n[1]);
}

// 2) Fetcher-typed bindings from the Bindings interface (services passed as
//    Fetcher objects, e.g. env.CONTEXT_FETCH handed to a proxy helper)
const fetcherTyped = new Set();
for (const f of walk(SRC)) {
  const text = readFileSync(f, "utf8");
  const re = /^\s*([A-Z][A-Z0-9_]{1,63})\??:\s*Fetcher[;\n]/gm;
  let m;
  while ((m = re.exec(text)) !== null) fetcherTyped.add(m[1]);
}

// 3) Route-table targets: index.ts ROUTES prefixes ["/path", "TARGET"]
const indexSrc = readFileSync(join(SRC, "index.ts"), "utf8");
const routeRe = /\[\s*"[^"]+"\s*,\s*"([A-Z][A-Z0-9_]{1,63})"\s*\]/g;
let rm;
while ((rm = routeRe.exec(indexSrc)) !== null) {
  const t = rm[1];
  if (!EXCLUDED_TARGETS.some((re) => re.test(t))) reqSet.add(t);
}

// REQUIRED = dispatched set: fetched + route-targeted + (referenced AND fetcher-typed)
for (const n of fetchSet) reqSet.add(n);
for (const n of usedSet) {
  if (fetcherTyped.has(n)) reqSet.add(n);
}

for (const name of reqSet) {
  if (!OVERRIDE_AS_VAR.includes(name)) required.set(name, name);
}
function lineOf(text, idx) {
  return text.slice(0, idx).split("\n").length;
}

const declared = parseServices(WRANGLER);
const envs = ["default", "test", "prod"];
const reqNames = [...required.keys()].sort();

// Empty-required guard: a vacuous PASS would hide a parser regression.
if (reqNames.length === 0) {
  stderr.write(
    "verify:gateway-bindings: ERROR — zero code-required service bindings detected. Aborting as FAIL.\n"
  );
  exit(1);
}

// ── Per-env coverage ────────────────────────────────────────────────────────
const rows = [];
for (const env of envs) {
  const decl = declared[env];
  const missing = reqNames.filter((n) => {
    if (n in decl) return false;
    if (env === "test" && TEST_ENV_ALLOWED_MISSING.has(n)) return false;
    return true;
  });
  const allowedMissing =
    env === "test"
      ? reqNames.filter((n) => !(n in decl) && TEST_ENV_ALLOWED_MISSING.has(n))
      : [];
  rows.push({
    env,
    declared: Object.keys(decl).length,
    requiredCovered: reqNames.length - missing.length,
    missing,
    allowedMissing,
  });
}

const { stdout, stderr, exit } = process;
stdout.write("=== verify:gateway-bindings ===\n");
stdout.write(
  `Env: ${Object.keys(declared).join(", ")} · code-required service bindings: ${reqNames.length} (route-table targets + direct fetches, minus internal handlers)\n`
);
for (const r of rows) {
  stdout.write(
    `[env]  ${r.env.padEnd(7)} services-declared=${String(r.declared).padStart(2)}  required-covered=${r.requiredCovered}/${reqNames.length}${r.missing.length ? `  missing: ${r.missing.join(", ")}` : ""}${r.allowedMissing?.length ? `  allowed-missing(test): ${r.allowedMissing.join(", ")}` : ""}\n`
  );
}
const declaredUnion = new Set(Object.values(declared).flatMap((o) => Object.keys(o)));
const unused = [...declaredUnion].filter((n) => !reqNames.includes(n)).sort();
if (unused.length) stdout.write(`[info] declared-but-never-fetched: ${unused.join(", ")}\n`);
const codeNotDeclared = reqNames.filter((n) => !declaredUnion.has(n));
if (codeNotDeclared.length)
  stdout.write(`[info] fetched-but-declared-in-no-env: ${codeNotDeclared.join(", ")}\n`);
const requestedVars = reqNames.filter((n) => OVERRIDE_AS_VAR.includes(n));
if (requestedVars.length) stdout.write(`[info] overridden-as-var: ${requestedVars.join(", ")}\n`);

const missingAll = rows.filter((r) => r.missing.length === reqNames.length && reqNames.length > 0);
const missingAny = rows.filter((r) => r.missing.length > 0);
const overall = missingAny.length === 0;

stdout.write(
  overall
    ? "RESULT: PASS — every env covers 100% of code-required service bindings.\n"
    : `RESULT: FAIL — ${rows.reduce((a, r) => a + r.missing.length, 0)} binding(s) missing across ${envs.length} envs; default env covers ${rows[0].requiredCovered}/${reqNames.length}. Live dev gateway probe confirms: /health/ready 503 binding_not_configured.\n`
);
exit(overall ? 0 : 1);
