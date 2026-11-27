#!/usr/bin/env node
// pplx-web-resync.mjs — refresh the perplexity-web OmniRoute connection from the
// Perplexity daemon vault, then probe health.
//
// daemon vault → session cookies → OmniRoute encrypted store → probe pplx-auto
// + one named model → report OK/DEGRADED.
//
// Rules: never print cookie values or fragments, never write plaintext session
// material to disk, never bypass a real Perplexity login challenge — on auth
// failure the connection is marked inactive and the script exits non-zero.
//
// Usage: node scripts/maintenance/pplx-web-resync.mjs [--profile work] [--dry-run]
// Env:   OMNIROUTE_API_KEY (required), OMNIROUTE_BASE_URL (default http://localhost:20128)

import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { homedir } from "node:os";
import { pathToFileURL } from "node:url";

const args = process.argv.slice(2);
const flag = (n, d) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : d; };
const PROFILE = flag("--profile", "work");
const DRY_RUN = args.includes("--dry-run");
// OMNIROUTE_BASE_URL may carry a /v1 suffix (OpenAI-compat path); admin API
// lives at /api, completions at /v1. Normalize to the origin root.
const ORIGIN = (process.env.OMNIROUTE_BASE_URL || "http://localhost:20128")
  .replace(/\/$/, "")
  .replace(/\/v1\/?$/, "");
const REQUIRED_COOKIES = ["__Secure-next-auth.session-token"];
const PROBE_MODELS = ["pplx-auto", "pplx-sonnet"];

const fail = (msg, code = 1) => { console.error(`FAIL ${msg}`); process.exit(code); };
const ok = (msg) => console.log(`OK   ${msg}`);

if (!process.env.OMNIROUTE_API_KEY) fail("OMNIROUTE_API_KEY not set (source scripts/mcp-env.sh)");

// --- locate the daemon's vault chunk (exports class Vault) -------------------
function serverDirs() {
  const dirs = [];
  const bundled = join(homedir(), ".perplexity-mcp", "bundled-path.json");
  if (existsSync(bundled)) {
    try { dirs.push(dirname(JSON.parse(readFileSync(bundled, "utf8")).fsPath)); } catch {}
  }
  for (const root of [join(homedir(), ".devin/extensions"), join(homedir(), ".vscode/extensions")]) {
    if (!existsSync(root)) continue;
    for (const e of readdirSync(root)) {
      if (e.startsWith("nskha.perplexity-vscode")) dirs.push(join(root, e, "dist/mcp"));
    }
  }
  return [...new Set(dirs)];
}

async function loadVault() {
  for (const dir of serverDirs()) {
    let files = [];
    try { files = readdirSync(dir).filter((f) => /^chunk-.+\.mjs$/.test(f)); } catch { continue; }
    for (const f of files) {
      const p = join(dir, f);
      try {
        if (!/export\s*\{[^}]*\bVault\b/s.test(readFileSync(p, "utf8"))) continue;
        const mod = await import(pathToFileURL(p).href);
        if (typeof mod.Vault === "function") { ok(`vault module: ${p}`); return new mod.Vault(); }
      } catch {}
    }
  }
  fail("no daemon vault module found (is the Perplexity extension installed?)");
}

// --- OmniRoute ---------------------------------------------------------------
const api = (path, opts = {}) =>
  fetch(`${ORIGIN}${path}`, {
    ...opts,
    headers: {
      Authorization: `Bearer ${process.env.OMNIROUTE_API_KEY}`,
      "Content-Type": "application/json",
      ...(opts.headers || {}),
    },
  });

async function findConnection() {
  const r = await api("/api/providers");
  if (!r.ok) fail(`providers list HTTP ${r.status}`);
  const d = await r.json().catch(() => ({}));
  const items = Array.isArray(d) ? d : d.connections || d.providers || [];
  const conn =
    items.find((c) => c.provider === "perplexity-web" && c.isActive !== false) ||
    items.find((c) => c.provider === "perplexity-web");
  if (!conn) fail("no perplexity-web connection in OmniRoute");
  ok(`connection: ${conn.id} (${conn.name || "unnamed"})`);
  return conn;
}

async function updateConnection(id, patch) {
  for (const method of ["PATCH", "PUT"]) {
    const r = await api(`/api/providers/${id}`, { method, body: JSON.stringify(patch) });
    if (r.ok) return true;
    if (r.status !== 404 && r.status !== 405) {
      const t = await r.text().catch(() => "");
      fail(`connection update HTTP ${r.status} ${t.slice(0, 200)}`);
    }
  }
  return false;
}

async function probe(model) {
  const r = await api("/v1/chat/completions", {
    method: "POST",
    body: JSON.stringify({
      model: `perplexity-web/${model}`,
      messages: [{ role: "user", content: "Reply with one word: ok" }],
      max_tokens: 10,
    }),
  });
  if (!r.ok) return { ok: false, status: r.status };
  const d = await r.json().catch(() => ({}));
  const content = d?.choices?.[0]?.message?.content;
  return { ok: typeof content === "string" && content.length > 0, status: r.status };
}

// --- run ---------------------------------------------------------------------
const vault = await loadVault();
const raw = await vault.get(PROFILE, "cookies").catch(() => null);
if (!raw) fail(`no session in daemon vault for profile '${PROFILE}' — run perplexity_login`, 2);

let cookies;
try { cookies = JSON.parse(raw); } catch { fail("vault cookies unreadable"); }
if (!Array.isArray(cookies) || cookies.length === 0) fail("vault cookie set empty", 2);

const names = new Set(cookies.map((c) => c.name));
const missing = REQUIRED_COOKIES.filter((n) => !names.has(n));
if (missing.length) {
  // session genuinely absent — degrade, do not fake it
  const conn = await findConnection().catch(() => null);
  if (conn && !DRY_RUN) await updateConnection(conn.id, { isActive: false }).catch(() => {});
  fail(`required session cookies missing — human reauth needed; connection marked inactive`, 2);
}
ok(`session material present (${cookies.length} cookies)`);

if (DRY_RUN) { ok("dry-run: not writing to OmniRoute"); process.exit(0); }

const conn = await findConnection();
const header = cookies.map((c) => `${c.name}=${c.value}`).join("; ");
if (!(await updateConnection(conn.id, { apiKey: header }))) {
  fail("OmniRoute refused connection update (PATCH/PUT both 404/405)");
}
ok("credential rotated into OmniRoute store");

let allOk = true;
for (const m of PROBE_MODELS) {
  const p = await probe(m);
  if (p.ok) ok(`probe ${m}: live`);
  else { allOk = false; console.error(`FAIL probe ${m}: HTTP ${p.status}`); }
}

if (!allOk) {
  await updateConnection(conn.id, { isActive: false }).catch(() => {});
  fail("probe failed after resync — connection marked inactive; reauth may be required", 2);
}
ok("perplexity-web resynced and healthy");
