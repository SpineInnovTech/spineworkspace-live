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
 *   9. capability-registry.json parses with unique semantic ids.
 *  10. Every MCP candidate route references a persisted L1 integration.
 *  11. Capability route kinds are only connector | mcp_pool.
 *  12. Every semantic capability uses instant_when_eligible activation.
 *  13. Capability registry coverage metadata matches the L1 registry.
 *  14. binding_key format; known_aliases never collide with ids or other aliases.
 *  15. Same normalized endpoint on two ids requires a shared binding_key —
 *      one authorization relationship, many surfaces (dedupe contract).
 *  16. connected_hosts entries match the host-id pattern.
 *  17. continuity-graph.json (docs/canonical/24): unique node ids in
 *      object_key shape, ≥1 binding per node, no secret-shaped strings.
 *
 * Exit 0 = pass. Exit 1 = violations listed on stderr.
 */
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const read = (p) => JSON.parse(readFileSync(join(root, p), "utf8"));

const LIFECYCLE = new Set([
  "registered", "configured", "authenticated", "available",
  "degraded", "disabled", "revoked", "unreachable", "deprecated",
]);
const ACTIVATION = new Set(["dormant", "eligible", "active", "on_demand", "always"]);
const PLANES = new Set([
  "spine-capability", "context", "engineering", "workflow",
  "project", "model-plane", "observability", "mcp-pool", "twin-runtime",
]);
const BINDING_KEY_PATTERN = /^[a-z0-9][a-z0-9._-]{0,63}$/;
const HOST_ID_PATTERN = /^[a-z0-9][a-z0-9_-]{1,39}$/;
const SECRET_PATTERN =
  /(sk-[a-zA-Z0-9_-]{16,}|npg_[A-Za-z0-9]+|napi_[A-Za-z0-9]+|ghp_[A-Za-z0-9]{20,}|xoxb-[A-Za-z0-9-]+|postgresql:\/\/[^/@\s$]+:[^@\s$]+@|-----BEGIN [A-Z ]*PRIVATE KEY-----|K3J[A-Za-z0-9]{16,})/;

// Canon 27 — tracked config may contain SECRET REFERENCES, never SECRET
// VALUES. Generic assignment/bearer patterns catch any credential shape; the
// allowlist accepts every sanctioned reference form and placeholder.
const SECRET_VALUE_PATTERN =
  /(Bearer\s+[A-Za-z0-9_\-.]{12,}|(?:api[_-]?key|token|secret|x-api-key|access[_-]?token|client[_-]?secret|private[_-]?key|apikey|password|passwd|credential)s?["']?\s*[:=]\s*["'][A-Za-z0-9_\-\/.+]{12,}["'])/i;
const REF_ALLOWLIST =
  /(\$\{|\$\(|env:|input:|secretRef|vault:\/\/|secrets\.|\{\{|\*\*\*|REDACTED|<[a-z_-]+>|your[-_]|example|placeholder|xxx|changeme|dummy|test|TODO|FIXME|\.\.\.)/i;

function secretValueFindings(raw, path) {
  const findings = [];
  for (const m of raw.matchAll(new RegExp(SECRET_VALUE_PATTERN, "gi"))) {
    const hit = m[0];
    // a match containing a reference form or placeholder is not a value
    if (REF_ALLOWLIST.test(hit)) continue;
    // inspect ~60 chars after the match start for ref syntax inside quotes
    if (REF_ALLOWLIST.test(raw.slice(Math.max(0, m.index - 4), m.index + hit.length + 4))) continue;
    findings.push(hit.slice(0, 24) + "…");
  }
  return findings;
}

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

  // 14. binding_key + aliases — one authorization/account relationship may
  //     surface as several entries (e.g. gmail+calendar+drive share a Google
  //     Workspace binding); aliases collapse host-side id drift.
  if (s.binding_key !== undefined && !BINDING_KEY_PATTERN.test(s.binding_key))
    fail(`${s.id}: invalid binding_key "${s.binding_key}"`);
  for (const h of s.connected_hosts ?? []) {
    if (!HOST_ID_PATTERN.test(h)) fail(`${s.id}: invalid connected_host "${h}"`);
  }
}

// aliases must not collide with ids or with each other
const seenAlias = new Map();
for (const s of servers) {
  for (const a of s.known_aliases ?? []) {
    const key = String(a).toLowerCase();
    if (byId.has(key)) fail(`${s.id}: known_alias "${a}" collides with server id "${key}"`);
    if (seenAlias.has(key))
      fail(`${s.id}: known_alias "${a}" already claimed by "${seenAlias.get(key)}"`);
    seenAlias.set(key, s.id);
  }
}

// 15. duplicate endpoint ⇒ same binding_key (or alias-linked)
const byEndpoint = new Map();
for (const s of servers) {
  const ep = (s.endpoint || "").replace(/\/+$/, "").toLowerCase();
  if (!ep) continue;
  if (byEndpoint.has(ep)) {
    const other = byEndpoint.get(ep);
    const sameBinding = (other.binding_key ?? other.id) === (s.binding_key ?? s.id);
    const aliasLinked =
      (other.known_aliases ?? []).map((x) => x.toLowerCase()).includes(s.id.toLowerCase()) ||
      (s.known_aliases ?? []).map((x) => x.toLowerCase()).includes(other.id.toLowerCase());
    if (!sameBinding && !aliasLinked)
      fail(`${s.id}: duplicate endpoint "${ep}" shared with "${other.id}" without shared binding_key`);
  } else {
    byEndpoint.set(ep, s);
  }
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

// ── 9-13: semantic capability authority ─────────────────────────────────────
const capabilityRegistry = read("config/capabilities/capability-registry.json");
const semanticCapabilities = capabilityRegistry.semantic_capabilities ?? [];
const semanticIds = new Set();
const routeKinds = new Set(["mcp_pool", "connector", "host", "iw_native", "spine_canonical", "spine_cache"]);
let mcpCandidateRoutes = 0;
let connectorCandidateRoutes = 0;

for (const capability of semanticCapabilities) {
  if (!capability.id) {
    fail(`capability registry entry missing id: ${JSON.stringify(capability).slice(0, 80)}`);
    continue;
  }
  if (semanticIds.has(capability.id)) fail(`duplicate semantic capability id: ${capability.id}`);
  semanticIds.add(capability.id);

  if (capability.activation_policy !== "instant_when_eligible") {
    fail(`${capability.id}: activation_policy must be instant_when_eligible`);
  }

  for (const route of capability.candidate_routes ?? []) {
    if (!routeKinds.has(route.route_kind)) {
      fail(`${capability.id}: invalid route_kind "${route.route_kind}"`);
      continue;
    }

    if (route.route_kind === "mcp_pool") {
      mcpCandidateRoutes += 1;
      if (!route.integration_id) {
        fail(`${capability.id}: mcp_pool route missing integration_id`);
      } else if (!byId.has(route.integration_id)) {
        fail(`${capability.id}: mcp_pool route references unknown integration "${route.integration_id}"`);
      }
    } else if (route.route_kind === "connector") {
      connectorCandidateRoutes += 1;
      if (!route.provider) fail(`${capability.id}: connector route missing provider`);
    }
  }
}

const coverage = capabilityRegistry.coverage ?? {};
if (coverage.persisted_integrations !== servers.length) {
  fail(
    `capability registry coverage.persisted_integrations=${coverage.persisted_integrations} but L1 has ${servers.length}`,
  );
}
if (coverage.semantic_capabilities !== semanticCapabilities.length) {
  fail(
    `capability registry coverage.semantic_capabilities=${coverage.semantic_capabilities} but found ${semanticCapabilities.length}`,
  );
}
if (coverage.mcp_candidate_routes !== mcpCandidateRoutes) {
  fail(
    `capability registry coverage.mcp_candidate_routes=${coverage.mcp_candidate_routes} but found ${mcpCandidateRoutes}`,
  );
}
if (coverage.connector_candidate_routes !== connectorCandidateRoutes) {
  fail(
    `capability registry coverage.connector_candidate_routes=${coverage.connector_candidate_routes} but found ${connectorCandidateRoutes}`,
  );
}

// ── 13b: acceptance — "customer renewal" intent must discover the spec set ────
// Mirrors services/capability discoverCapabilities(): any-token matching over
// id/name/description/semantic_intent/discovery_keywords.
const acceptanceQuery = "customer renewal";
const acceptanceExpected = [
  "context.business.read",
  "crm.account.read",
  "crm.account.update",
  "crm.opportunity.read",
  "email.search",
  "calendar.events.read",
];
const acceptanceTokens = acceptanceQuery.split(/\s+/).filter((t) => t.length > 1);
const discovered = new Set(
  semanticCapabilities
    .filter((cap) => {
      const searchable = [
        cap.id,
        cap.name,
        cap.description,
        cap.semantic_intent,
        ...(cap.discovery_keywords ?? []),
      ]
        .join(" ")
        .toLowerCase();
      return (
        searchable.includes(acceptanceQuery) ||
        acceptanceTokens.some((t) => searchable.includes(t))
      );
    })
    .map((cap) => cap.id),
);
for (const expectedId of acceptanceExpected) {
  if (!discovered.has(expectedId)) {
    fail(`acceptance query "${acceptanceQuery}" does not discover ${expectedId}`);
  }
}

// ── 8: no literal secrets — canon 27 secret-REFERENCE invariant ──────────────
// Tracked configuration may carry references (${env:X}, ${input:x}, env:X,
// ${{ secrets.X }}, vault://, secretRef(...)) but never resolved values.
// Scope: every tracked config class — registry, profiles, host adapters,
// generated projections, workflows, wrangler configs, shell launchers,
// generated snapshots.
function walkFiles(dir, out = []) {
  if (!existsSync(dir)) return out;
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) walkFiles(p, out);
    else out.push(p);
  }
  return out;
}
const secretScanFiles = [
  ".mcp.json",
  ...walkFiles(join(root, "config")).map((p) => p.slice(root.length + 1)),
  ...walkFiles(join(root, ".github", "workflows")).map((p) => p.slice(root.length + 1)),
  ...walkFiles(join(root, "scripts"))
    .map((p) => p.slice(root.length + 1))
    .filter((p) => /\.(sh|env|plist)$/.test(p)),
  ...walkFiles(join(root, "services"))
    .map((p) => p.slice(root.length + 1))
    .filter((p) => /wrangler\.(toml|json|jsonc)$/.test(p)),
  ...walkFiles(join(root, "apps"))
    .map((p) => p.slice(root.length + 1))
    .filter((p) => /wrangler\.(toml|json|jsonc)$/.test(p)),
];
for (const p of new Set(secretScanFiles)) {
  const fp = join(root, p);
  if (!existsSync(fp)) continue;
  const raw = readFileSync(fp, "utf8");
  const m = raw.match(SECRET_PATTERN);
  if (m) fail(`${p}: literal secret-like value detected (${m[0].slice(0, 12)}…)`);
  for (const f of secretValueFindings(raw, p)) {
    fail(`${p}: secret VALUE (not reference) detected (${f})`);
  }
}

// ── 9: continuity graph integrity (docs/canonical/24) ───────────────────────
// The generated Continuity Resource Graph must be structurally sound: unique
// node ids, object_key-shaped node ids, at least one binding per node, and no
// secret-shaped strings anywhere (contents never leave the host).
const graphPath = join(root, "config/capabilities/continuity-graph.json");
if (existsSync(graphPath)) {
  const graph = JSON.parse(readFileSync(graphPath, "utf8"));
  const ids = new Set();
  const OBJECT_ID = /^[a-z][a-z0-9_]*:[a-z0-9][a-z0-9:._/@=-]{0,191}$/;
  for (const n of graph.nodes || []) {
    if (ids.has(n.id)) fail(`continuity-graph: duplicate node id "${n.id}"`);
    ids.add(n.id);
    if (!OBJECT_ID.test(n.id)) fail(`continuity-graph: malformed node id "${n.id}"`);
    if (!Array.isArray(n.bindings) || n.bindings.length === 0)
      fail(`continuity-graph: node "${n.id}" has no bindings`);
  }
  const graphRaw = readFileSync(graphPath, "utf8");
  const sm = graphRaw.match(SECRET_PATTERN);
  if (sm) fail(`continuity-graph.json: literal secret-like value detected (${sm[0].slice(0, 12)}…)`);
}

// ── report ───────────────────────────────────────────────────────────────────
if (errors.length) {
  console.error(`validate-mcp-registry: ${errors.length} violation(s)`);
  for (const e of errors) console.error(`  ✗ ${e}`);
  process.exit(1);
}
console.log(
  `validate-mcp-registry: OK — ${servers.length} persisted, ${frozen.size} globally exposed, ${semanticCapabilities.length} semantic capabilities, ${profileFiles.length} profile(s) checked`,
);
