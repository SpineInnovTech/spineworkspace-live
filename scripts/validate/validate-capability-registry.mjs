#!/usr/bin/env node
/**
 * validate-capability-registry.mjs — enforces the semantic capability contract
 * in config/capabilities/capability-registry.json.
 *
 * Schema v2 (current registry shape):
 *   reg.semantic_capabilities[] = {
 *     id, domain, name, description, semantic_intent, input_schema,
 *     default_policy: { effect_class, risk_class, reversibility, requires_approval },
 *     evidence_requirements[], policy_refs[], activation_policy,
 *     candidate_routes[] = { route_kind, ... },
 *     discovery_keywords[]?
 *   }
 *
 * Checks:
 *   1. Required fields + enum values (effect_class, risk_class, reversibility, route kinds).
 *   2. effect_class=write ⇒ requires_approval=true (governance invariant).
 *   3. risk_class high|critical ⇒ requires_approval=true.
 *   4. Every mcp_pool candidate references a real id in mcp-global.json.
 *   5. Every connector candidate is a valid provider key + names an operation.
 *   6. Semantic purity: capability ids must not collide with a live integration id.
 *   7. Every capability hinted in mcp-global.json exists in the registry.
 *   8. Acceptance: intent "customer renewal" discovers the expected capability set.
 *   9. Every enabled connector candidate route resolves to a registered
 *      ToolCapability in packages/capability/src/catalog.ts matching
 *      provider + connectionType + operation — defined ≠ bindable.
 *
 * Exit 0 = pass. Exit 1 = violations on stderr.
 */
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const read = (p) => JSON.parse(readFileSync(join(root, p), "utf8"));

const EFFECT = new Set(["read", "write"]);
const RISK = new Set(["read", "low", "medium", "high", "critical"]);
const REV = new Set(["reversible", "compensatable", "irreversible"]);
const KINDS = new Set(["mcp_pool", "connector", "host", "iw_native", "spine_canonical", "spine_cache"]);
const HIGH = new Set(["high", "critical"]);
const PROVIDER_KEY = /^[a-z0-9][a-z0-9._-]{0,63}$/;

const errors = [];
const warns = [];
const fail = (m) => errors.push(m);
const warn = (m) => warns.push(m);

const reg = read("config/capabilities/capability-registry.json");
const mcp = read("config/capabilities/mcp-global.json");
const caps = reg.semantic_capabilities ?? [];

// Registered ToolCapability tuples from the canonical seed catalogue —
// connector routes must resolve to one of these to be bindable.
const catalogSrc = readFileSync(
  join(root, "packages/capability/src/catalog.ts"),
  "utf8"
);
const TOOL_KEYS = new Set();
for (const block of catalogSrc.split(/\n\s*\{\s*\n/).slice(1)) {
  const get = (k) => block.match(new RegExp(`${k}:\\s*"([^"]+)"`))?.[1];
  const provider = get("provider");
  const connectionType = get("connectionType");
  const operation = get("operation");
  if (provider && connectionType && operation)
    TOOL_KEYS.add(`${provider}|${connectionType}|${operation}`);
}
const mcpById = new Map(mcp.servers.map((s) => [s.id, s]));
const capIds = new Set();

// ── 1-6: per-capability checks ───────────────────────────────────────────────
for (const c of caps) {
  const where = c.id ?? "(missing id)";
  if (!c.id) fail("capability missing id");
  if (capIds.has(c.id)) fail(`duplicate capability id: ${c.id}`);
  capIds.add(c.id);
  for (const f of ["domain", "name", "description", "default_policy", "candidate_routes"])
    if (!(f in c)) fail(`${where}: missing field ${f}`);

  const p = c.default_policy ?? {};
  if (p.effect_class && !EFFECT.has(p.effect_class))
    fail(`${where}: invalid effect_class "${p.effect_class}"`);
  if (p.risk_class && !RISK.has(p.risk_class))
    fail(`${where}: invalid risk_class "${p.risk_class}"`);
  if (p.reversibility && !REV.has(p.reversibility))
    fail(`${where}: invalid reversibility "${p.reversibility}"`);
  if (p.effect_class === "write" && p.requires_approval !== true)
    fail(`${where}: write capability must require approval`);
  if (p.risk_class && HIGH.has(p.risk_class) && p.requires_approval !== true)
    fail(`${where}: ${p.risk_class} risk must require approval`);
  if (!Array.isArray(c.candidate_routes) || c.candidate_routes.length === 0)
    fail(`${where}: candidate_routes must be a non-empty array`);
  if (!Array.isArray(c.discovery_keywords) || c.discovery_keywords.length === 0)
    warn(`${where}: no discovery_keywords — weak intent matching`);

  for (const cand of c.candidate_routes ?? []) {
    if (!KINDS.has(cand.route_kind)) fail(`${where}: invalid route_kind "${cand.route_kind}"`);
    if (cand.route_kind === "mcp_pool") {
      const srv = mcpById.get(cand.integration_id);
      if (!srv) fail(`${where}: mcp_pool candidate "${cand.integration_id}" not in mcp-global.json`);
      else if (srv.state === "deprecated")
        warn(`${where}: candidate "${cand.integration_id}" is deprecated`);
      else if (srv.state === "disabled")
        warn(`${where}: candidate "${cand.integration_id}" is disabled (resolver will skip until enabled)`);
    }
    if (cand.route_kind === "connector") {
      if (!PROVIDER_KEY.test(cand.provider ?? ""))
        fail(`${where}: invalid connector provider key "${cand.provider}"`);
      if (!cand.operation) {
        warn(`${where}: connector candidate missing operation`);
      } else if (
        cand.enabled !== false &&
        !TOOL_KEYS.has(`${cand.provider}|${cand.connection_type}|${cand.operation}`)
      ) {
        fail(
          `${where}: connector route ${cand.provider}/${cand.connection_type}/${cand.operation} ` +
            `has no registered ToolCapability in catalog.ts — defined ≠ bindable`
        );
      }
    }
    // Spine-plane routes: provider is always "spine"; an enabled candidate
    // must resolve to a registered spine_native ToolCapability — declared ≠
    // bindable. Custody differs per plane: canonical reads
    // (spine.read.<capability>) need a spine-canonical source tool; cached
    // reads (spine.cache.<capability>) need a spine-cache source tool and are
    // additionally gated at runtime by the d1/021 freshness anchor.
    if (cand.route_kind === "spine_canonical" || cand.route_kind === "spine_cache") {
      if (cand.provider !== "spine")
        fail(`${where}: ${cand.route_kind} route provider must be "spine"`);
      if (!cand.operation) {
        fail(`${where}: ${cand.route_kind} candidate missing operation`);
      } else if (
        cand.enabled !== false &&
        !TOOL_KEYS.has(`spine|spine_native|${cand.operation}`)
      ) {
        fail(
          `${where}: ${cand.route_kind} route spine/${cand.operation} ` +
            `has no registered ToolCapability in catalog.ts — declared ≠ bindable`
        );
      }
    }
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
// Intent matching: discovery_keywords first; fall back to token match over
// id, name, description and semantic_intent.
function discover(intent) {
  const q = intent.toLowerCase();
  const tokens = q.split(/[^a-z0-9]+/).filter(Boolean);
  return caps
    .filter((c) => {
      const kws = c.discovery_keywords ?? [];
      if (kws.some((kw) => q.includes(kw.toLowerCase()))) return true;
      const hay = [c.id, c.name, c.description, c.semantic_intent]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return tokens.some((t) => hay.includes(t));
    })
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
const RENEWAL_VERTICAL = [
  "crm.account.read",
  "crm.opportunity.read",
  "support.ticket.read",
  "email.thread.read",
  "context.business.read",
  "action.prepare",
  "crm.task.create",
  "crm.task.read",
];
const found = discover("customer renewal");
for (const id of EXPECTED) {
  if (!found.includes(id)) fail(`acceptance: "customer renewal" did not discover ${id}`);
}
for (const id of RENEWAL_VERTICAL) {
  if (!capIds.has(id)) fail(`vertical: required capability ${id} missing from registry`);
}

// ── report ───────────────────────────────────────────────────────────────────
for (const w of warns) console.warn(`  ⚠ ${w}`);
if (errors.length) {
  console.error(`validate-capability-registry: ${errors.length} violation(s)`);
  for (const e of errors) console.error(`  ✗ ${e}`);
  process.exit(1);
}
console.log(`validate-capability-registry: OK — ${caps.length} capabilities, ${mcp.servers.length} integrations, acceptance query passes (${found.length} discovered for "customer renewal")`);
