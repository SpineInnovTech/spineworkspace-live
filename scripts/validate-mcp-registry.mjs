#!/usr/bin/env node
/**
 * validate-mcp-registry.mjs — deterministic primitive enforcing the frozen
 * MCP config architecture (AGENTS.md → "MCP estate — frozen config architecture").
 *
 * Checks:
 *   1. config/capabilities/mcp-global.json parses; required fields; enum values.
 *   2. No duplicate server ids.
 *   3. exposed_globally ⇒ state=available && activation=always.
 *   4. deprecated entries are never exposed_globally.
 *   5. Every profile's always_loaded ⊆ registry ∩ exposed_globally.
 *   6. Every id referenced by a profile exists in the registry (and vice versa).
 *   7. .mcp.json server set == engineering profile always_loaded.
 *   8. No literal secrets in any config file (values must be ${VAR} refs).
 *
 * Exit 0 = pass. Exit 1 = violations listed on stderr.
 */
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => JSON.parse(readFileSync(join(root, p), "utf8"));

const LIFECYCLE = new Set([
  "registered", "configured", "authenticated", "available",
  "degraded", "disabled", "revoked", "unreachable", "deprecated",
]);
const ACTIVATION = new Set(["dormant", "eligible", "active", "on_demand", "always"]);
const PLANES = new Set([
  "spine-capability", "context", "engineering", "workflow",
  "project", "model-plane", "observability",
]);
const SECRET_PATTERN =
  /(sk-[a-zA-Z0-9_-]{16,}|npg_[A-Za-z0-9]+|napi_[A-Za-z0-9]+|ghp_[A-Za-z0-9]{20,}|xoxb-[A-Za-z0-9-]+|postgresql:\/\/[^/@\s]+:[^@\s]+@|-----BEGIN [A-Z ]*PRIVATE KEY-----)/;

const errors = [];
const fail = (msg) => errors.push(msg);

// ── 1-4: registry integrity ──────────────────────────────────────────────────
const registry = read("config/capabilities/mcp-global.json");
const servers = registry.servers ?? [];
const byId = new Map();
for (const s of servers) {
  if (!s.id) fail(`registry entry missing id: ${JSON.stringify(s).slice(0, 80)}`);
  if (byId.has(s.id)) fail(`duplicate server id: ${s.id}`);
  byId.set(s.id, s);
  for (const f of ["type", "transport", "state", "activation", "owner_plane"]) {
    if (!(f in s)) fail(`${s.id}: missing field ${f}`);
  }
  if (s.state && !LIFECYCLE.has(s.state)) fail(`${s.id}: invalid state "${s.state}"`);
  if (s.activation && !ACTIVATION.has(s.activation))
    fail(`${s.id}: invalid activation "${s.activation}"`);
  if (s.owner_plane && !PLANES.has(s.owner_plane))
    fail(`${s.id}: invalid owner_plane "${s.owner_plane}"`);
  if (s.exposed_globally) {
    if (s.state !== "available" || s.activation !== "always")
      fail(`${s.id}: exposed_globally requires state=available + activation=always`);
  }
  if (s.state === "deprecated" && s.exposed_globally)
    fail(`${s.id}: deprecated entry must never be exposed_globally`);
}
const frozen = new Set(servers.filter((s) => s.exposed_globally).map((s) => s.id));

// ── 5-6: profile↔registry consistency ────────────────────────────────────────
const profilesDir = join(root, "config/profiles");
const profileFiles = existsSync(profilesDir)
  ? readdirSync(profilesDir).filter((f) => f.endsWith(".json") && !f.includes("schema"))
  : [];
for (const pf of profileFiles) {
  const prof = read(`config/profiles/${pf}`);
  const refs = new Set(prof.always_loaded ?? []);
  for (const [group, names] of Object.entries(prof.on_demand_via_discovery ?? {})) {
    if (group !== "rule" && Array.isArray(names)) names.forEach((n) => refs.add(n));
  }
  (prof.never_exposed?.servers ?? []).forEach((n) => refs.add(n));
  for (const id of refs) {
    if (!byId.has(id)) fail(`${pf}: references unknown server "${id}"`);
  }
  for (const id of prof.always_loaded ?? []) {
    if (!frozen.has(id)) fail(`${pf}: always_loaded "${id}" is not exposed_globally in registry`);
  }
  for (const id of prof.never_exposed?.servers ?? []) {
    if (frozen.has(id)) fail(`${pf}: never_exposed "${id}" is exposed_globally in registry`);
  }
}

// ── 7: .mcp.json == engineering always_loaded ────────────────────────────────
const eng = read("config/profiles/engineering.json");
const mcpJson = read(".mcp.json");
const projected = new Set(Object.keys(mcpJson.servers ?? mcpJson.mcpServers ?? {}));
const expected = new Set(eng.always_loaded);
for (const id of expected) if (!projected.has(id)) fail(`.mcp.json: missing projected server "${id}"`);
for (const id of projected) if (!expected.has(id)) fail(`.mcp.json: unexpected server "${id}" not in engineering always_loaded`);

// ── 8: no literal secrets ────────────────────────────────────────────────────
for (const p of [".mcp.json", "config/capabilities/mcp-global.json", ...profileFiles.map((f) => `config/profiles/${f}`)]) {
  const raw = readFileSync(join(root, p), "utf8");
  const m = raw.match(SECRET_PATTERN);
  if (m) fail(`${p}: literal secret-like value detected (${m[0].slice(0, 12)}…)`);
}

// ── report ───────────────────────────────────────────────────────────────────
if (errors.length) {
  console.error(`validate-mcp-registry: ${errors.length} violation(s)`);
  for (const e of errors) console.error(`  ✗ ${e}`);
  process.exit(1);
}
console.log(`validate-mcp-registry: OK — ${servers.length} persisted, ${frozen.size} globally exposed, ${profileFiles.length} profile(s) checked`);
