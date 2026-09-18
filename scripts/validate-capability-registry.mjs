#!/usr/bin/env node
/**
 * validate-capability-registry.mjs — enforces the semantic capability contract
 * in config/capabilities/capability-registry.json.
 *
 * Checks:
 *   1. Required fields + enum values (access, risk_class, reversibility, route kinds).
 *   2. access=write ⇒ approval_required=true (governance invariant).
 *   3. risk_class>=high ⇒ approval_required=true.
 *   4. Every mcp_pool candidate references a real id in mcp-global.json.
 *   5. Every connector candidate is a valid provider key.
 *   6. Semantic purity: capability ids must not contain a known provider/integration id.
 *   7. Every capability hinted in mcp-global.json exists in the registry.
 *   8. Acceptance: intent "customer renewal" discovers the expected capability set.
 *
 * Exit 0 = pass. Exit 1 = violations on stderr.
 */
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => JSON.parse(readFileSync(join(root, p), "utf8"));

const ACCESS = new Set(["read", "write"]);
const RISK = new Set(["read", "low", "medium", "high", "critical"]);
const REV = new Set(["reversible", "compensatable", "irreversible"]);
const KINDS = new Set(["mcp_pool", "connector", "host", "iw_native"]);
const HIGH = new Set(["high", "critical"]);
const PROVIDER_KEY = /^[a-z0-9][a-z0-9._-]{0,63}$/;

const errors = [];
const warns = [];
const fail = (m) => errors.push(m);
const warn = (m) => warns.push(m);

const reg = read("config/capabilities/capability-registry.json");
const mcp = read("config/capabilities/mcp-global.json");
const caps = reg.capabilities ?? [];
const mcpById = new Map(mcp.servers.map((s) => [s.id, s]));
const capIds = new Set();

// ── 1-6: per-capability checks ───────────────────────────────────────────────
for (const c of caps) {
  const where = c.id ?? "(missing id)";
  if (!c.id) fail("capability missing id");
  if (capIds.has(c.id)) fail(`duplicate capability id: ${c.id}`);
  capIds.add(c.id);
  for (const f of ["domain", "name", "access", "risk_class", "reversibility", "candidates"])
    if (!(f in c)) fail(`${where}: missing field ${f}`);
  if (c.access && !ACCESS.has(c.access)) fail(`${where}: invalid access "${c.access}"`);
  if (c.risk_class && !RISK.has(c.risk_class)) fail(`${where}: invalid risk_class "${c.risk_class}"`);
  if (c.reversibility && !REV.has(c.reversibility)) fail(`${where}: invalid reversibility "${c.reversibility}"`);
  if (c.access === "write" && c.approval_required !== true)
    fail(`${where}: write capability must require approval`);
  if (c.risk_class && HIGH.has(c.risk_class) && c.approval_required !== true)
    fail(`${where}: ${c.risk_class} risk must require approval`);
  if (!Array.isArray(c.candidates) || c.candidates.length === 0)
    fail(`${where}: candidates must be a non-empty array`);
  if (!Array.isArray(c.keywords) || c.keywords.length === 0)
    warn(`${where}: no keywords — undiscoverable by intent matching`);

  for (const cand of c.candidates ?? []) {
    if (!KINDS.has(cand.kind)) fail(`${where}: invalid candidate kind "${cand.kind}"`);
    if (cand.kind === "mcp_pool") {
      const srv = mcpById.get(cand.integration);
      if (!srv) fail(`${where}: mcp_pool candidate "${cand.integration}" not in mcp-global.json`);
      else if (srv.state === "deprecated")
        warn(`${where}: candidate "${cand.integration}" is deprecated`);
      else if (srv.state === "disabled")
        warn(`${where}: candidate "${cand.integration}" is disabled (resolver will skip until enabled)`);
    }
    if (cand.kind === "connector" && !PROVIDER_KEY.test(cand.provider ?? ""))
      fail(`${where}: invalid connector provider key "${cand.provider}"`);
  }

  // semantic purity — the domain segment must not collide with a live
  // integration id (deprecated entries don't constrain vocabulary)
  const domain = (c.id ?? "").split(".")[0];
  const collider = mcpById.get(domain);
  if (collider && collider.state !== "deprecated")
    fail(`${where}: domain "${domain}" collides with integration id — violates semantic contract`);
}

// ── 7: mcp-global hints ⊆ registry ───────────────────────────────────────────
for (const s of mcp.servers) {
  for (const hint of s.capabilities ?? []) {
    if (!capIds.has(hint)) fail(`mcp-global "${s.id}" hints unknown capability "${hint}"`);
  }
}

// ── 8: acceptance — intent → capability discovery ────────────────────────────
function discover(intent) {
  const q = intent.toLowerCase();
  return caps
    .filter((c) => (c.keywords ?? []).some((kw) => q.includes(kw.toLowerCase())))
    .map((c) => c.id);
}
const EXPECTED = [
  "crm.account.read",
  "crm.account.update",
  "crm.opportunity.read",
  "email.search",
  "calendar.events.read",
  "context.business.read",
];
const found = discover("customer renewal");
for (const id of EXPECTED) {
  if (!found.includes(id)) fail(`acceptance: "customer renewal" did not discover ${id}`);
}

// ── report ───────────────────────────────────────────────────────────────────
for (const w of warns) console.warn(`  ⚠ ${w}`);
if (errors.length) {
  console.error(`validate-capability-registry: ${errors.length} violation(s)`);
  for (const e of errors) console.error(`  ✗ ${e}`);
  process.exit(1);
}
console.log(`validate-capability-registry: OK — ${caps.length} capabilities, ${mcp.servers.length} integrations, acceptance query passes (${found.length} discovered for "customer renewal")`);
