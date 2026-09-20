#!/usr/bin/env node
// resolve-external-accounts.mjs — Customer Zero P1: Provider & External-Account
// resolution over the discovered estate.
//
//   Provider → External Account → Connection Routes
//
// Invariant: deduplicate the business identity, never blindly deduplicate the
// physical connection. No connection is deleted, migrated, or recreated.
//
// Staged resolution (canon: no API calls to dedupe everything):
//   PASS 1 — existing snapshot metadata only
//   PASS 2 — host/config/account metadata (this pass)
//   PASS 3 — non-destructive provider identity probes      (NOT run here)
//   PASS 4 — human review for ambiguous identities         (reported, not auto)
//
// Usage: node scripts/resolve-external-accounts.mjs [--write]
//   --write  persist config/capabilities/ecosystem-graph.json
// Input:  config/capabilities/continuity-graph.json (run discover-host-estate
//         --snapshot first), config/providers/provider-registry.json

import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const SNAPSHOT = join(ROOT, "config/capabilities/continuity-graph.json");
const REGISTRY = join(ROOT, "config/providers/provider-registry.json");
const OUT = join(ROOT, "config/capabilities/ecosystem-graph.json");
const TENANT = process.env.IW_TENANT_ID || "iw-customer-zero";

const readJson = (p) => JSON.parse(readFileSync(p, "utf8"));
const snap = readJson(SNAPSHOT);
const preg = readJson(REGISTRY);

// ── Provider normalization — alias → canonical provider ─────────────────────
const aliasToProvider = new Map();
const providers = new Map();
for (const p of preg.providers || []) {
  providers.set(p.id, p);
  aliasToProvider.set(p.id.toLowerCase(), p.id);
  for (const a of p.aliases || []) aliasToProvider.set(String(a).toLowerCase(), p.id);
}
const normalizeProvider = (key, serverId, endpoint) => {
  for (const cand of [key, serverId]) {
    const hit = cand && aliasToProvider.get(String(cand).toLowerCase());
    if (hit) return hit;
  }
  try {
    const h = new URL(endpoint || "").hostname;
    const hit = aliasToProvider.get(h) || aliasToProvider.get(h.split(".").slice(-2).join("."));
    if (hit) return hit;
  } catch {}
  return key || serverId || "unknown";
};

// ── External-account evidence ───────────────────────────────────────────────
// Confidence weights per evidence type (PASS 1/2 metadata only).
const W = {
  human_verified: 1.0,
  provider_native_id: 0.95,
  authenticated_login: 0.9,
  host_account_same_host: 0.85,
  tenant_claim: 0.85,
  cli_account_cross_host: 0.6,
  account_hint_env: 0.5,
  secret_ref_correlation: 0.3,
  config_label: 0.2,
};
const RESOLVE_AT = 0.6; // below this an account stays unresolved — never merge weakly

const fp = (t, v) => `${t}:${v}`;
const hash12 = (s) => createHash("sha256").update(String(s)).digest("hex").slice(0, 12);

// Account candidates known per provider, built from host_accounts + registry
// knownAccounts. A candidate is an account that EXISTS; binding a route to a
// candidate still needs per-route evidence.
const candidates = new Map(); // provider -> Map(fingerprint -> candidate)
const addCandidate = (provider, cand) => {
  const m = candidates.get(provider) || new Map();
  const prev = m.get(cand.fingerprint);
  m.set(cand.fingerprint, prev
    ? { ...prev, confidence: Math.max(prev.confidence, cand.confidence), evidence: [...prev.evidence, ...cand.evidence] }
    : cand);
  candidates.set(provider, m);
};

for (const a of snap.host_accounts || []) {
  const provider = normalizeProvider(a.provider, a.provider, "");
  const p = providers.get(provider);
  const tmpl = (p?.fingerprintTemplates || [])[0] || `${provider}:account:{subject}`;
  const subject = String(a.account);
  const opaque = /^(id|mode):/.test(subject); // opaque handle — exists, can't bind other hosts' routes
  const fingerprint = tmpl.replace(/\{(login|subject|email|org|org_id|account_id|workspace_id|tenant_id|project_id|team_id|sub|slug|portal_id|stack_slug|instance_id|company_domain|org_slug|team_slug|ref|acct_id|department)\}/, subject);
  addCandidate(provider, {
    fingerprint,
    display_name: subject,
    account_type: a.kind || "account",
    confidence: opaque ? 0.4 : W.authenticated_login,
    evidence: [{ type: opaque ? "opaque_handle" : "authenticated_login", value: subject, via: a.host }],
    hosts: [a.host],
  });
}
for (const p of preg.providers || []) {
  for (const ka of p.knownAccounts || []) {
    addCandidate(p.id, {
      fingerprint: ka.fingerprint,
      display_name: ka.display_name,
      account_type: ka.account_type,
      confidence: W.human_verified,
      evidence: [{ type: "human_verified", value: ka.fingerprint }],
      hosts: [],
    });
  }
}

// ── Resolve each connection ─────────────────────────────────────────────────
const routes = [];
for (const c of snap.connections || []) {
  const providerId = normalizeProvider(c.provider_key, c.server_id, c.endpoint);
  const provider = providers.get(providerId);
  const evidence = [];
  let accountFp = null;
  let confidence = 0;

  // (a) same-host account record for this provider
  const sameHost = (snap.host_accounts || []).filter((a) => a.host === c.host && normalizeProvider(a.provider, a.provider, "") === providerId);
  if (sameHost.length === 1) {
    const cand = [...(candidates.get(providerId)?.values() || [])].find((x) => x.evidence.some((e) => e.value === sameHost[0].account));
    if (cand) {
      accountFp = cand.fingerprint;
      confidence = W.host_account_same_host;
      evidence.push({ type: "host_account_same_host", value: sameHost[0].account });
    }
  }

  // (b) tenant-claim hints — internal providers resolve to the tenant account
  const hints = c.account_hints || {};
  if (!accountFp && (hints.IW_TENANT_ID || hints.CUS0_TENANT_ID || hints.INTEGRATEWISE_TENANT_ID)) {
    const t = hints.IW_TENANT_ID || hints.CUS0_TENANT_ID || hints.INTEGRATEWISE_TENANT_ID;
    const cand = [...(candidates.get(providerId)?.values() || [])].find((x) => x.fingerprint.endsWith(`:${t}`));
    if (cand) {
      accountFp = cand.fingerprint;
      confidence = W.tenant_claim;
      evidence.push({ type: "tenant_claim", value: t });
    }
  }

  // (c) single-candidate providers — one known/observed account, no competition
  if (!accountFp) {
    const cands = [...(candidates.get(providerId)?.values() || [])];
    const strong = cands.filter((x) => x.confidence >= W.cli_account_cross_host);
    if (strong.length === 1) {
      accountFp = strong[0].fingerprint;
      confidence = strong[0].confidence === W.human_verified ? 0.8 : W.cli_account_cross_host;
      evidence.push({ type: "single_candidate", value: strong[0].fingerprint });
    } else if (strong.length > 1) {
      evidence.push({ type: "candidates", value: strong.map((x) => x.fingerprint).join(", ") });
    }
  }

  // (d) secret_ref correlation — same credential ref across hosts suggests the
  // same account; evidence only, never proof (canon).
  if (c.secret_ref) {
    const sharers = (snap.connections || []).filter((o) => o.secret_ref === c.secret_ref && normalizeProvider(o.provider_key, o.server_id, o.endpoint) === providerId);
    if (sharers.length > 1) evidence.push({ type: "secret_ref_correlation", value: `${c.secret_ref} shared by ${sharers.length} routes` });
    if (!accountFp) confidence = Math.max(confidence, W.secret_ref_correlation);
  }

  const routeFingerprint = hash12([TENANT, providerId, accountFp || "unresolved", c.host, c.access_surface, c.server_id, c.endpoint].join("|"));
  routes.push({
    route_id: `route_${routeFingerprint}`,
    tenant_id: TENANT,
    provider_id: providerId,
    external_account_fingerprint: accountFp,
    resolution_confidence: accountFp ? confidence : confidence || 0,
    evidence,
    host: c.host,
    access_surface: c.access_surface,
    server_id: c.server_id,
    configured_as: c.configured_as,
    endpoint: c.endpoint,
    transport: c.transport,
    auth: { auth_ref: c.auth_ref, secret_ref: c.secret_ref, auth_owner: c.auth_owner, vault_provider: c.vault_provider },
    source: c.source,
  });
}

// Synthesized native/CLI routes — a host account record implies a route the
// host owns natively (gh CLI logged in = a github route via gh-cli).
for (const a of snap.host_accounts || []) {
  const providerId = normalizeProvider(a.provider, a.provider, "");
  const cand = [...(candidates.get(providerId)?.values() || [])].find((x) => x.evidence.some((e) => e.value === a.account));
  const rf = hash12([TENANT, providerId, cand?.fingerprint || a.account, a.host, "native-cli", a.provider, ""].join("|"));
  routes.push({
    route_id: `route_${rf}`,
    tenant_id: TENANT,
    provider_id: providerId,
    external_account_fingerprint: cand?.fingerprint || `${providerId}:account:${a.account}`,
    resolution_confidence: W.authenticated_login,
    evidence: [{ type: /^(id|mode):/.test(String(a.account)) ? "opaque_handle" : "authenticated_login", value: a.account, via: a.host }],
    host: a.host,
    access_surface: "native-cli",
    server_id: `native:${a.provider}`,
    endpoint: "",
    transport: "native",
    auth: {},
    source: "host-account",
  });
}

// ── Dedup classification ────────────────────────────────────────────────────
const SUPERSEDED_HOSTS = new Set(["spine.spineworkspace.com", "mcp.integratewise.ai"]);
for (const r of routes) {
  const ep = (() => { try { return new URL(r.endpoint).hostname; } catch { return ""; } })();
  if (!providers.has(r.provider_id)) { r.classification = "UNKNOWN_PROVIDER"; continue; }
  if (SUPERSEDED_HOSTS.has(ep)) { r.classification = "SUPERSEDED_ROUTE"; continue; }
  if (r.auth?.auth_ref === "literal") { r.classification = "BROKEN_CONNECTION"; continue; }
  if (!r.external_account_fingerprint) {
    const cands = [...(candidates.get(r.provider_id)?.values() || [])].filter((x) => x.confidence >= W.cli_account_cross_host);
    r.classification = cands.length ? "SAME_PROVIDER_ACCOUNT_UNKNOWN" : "UNKNOWN_ACCOUNT";
    r.account_candidates = cands.map((x) => x.fingerprint);
    continue;
  }
  r.classification = "RESOLVED"; // refined below
}

// Same-account route relations
const byAccount = new Map();
for (const r of routes) if (r.external_account_fingerprint) {
  const k = `${r.provider_id}|${r.external_account_fingerprint}`;
  (byAccount.get(k) || byAccount.set(k, []).get(k)).push(r);
}
for (const group of byAccount.values()) {
  const byHostSurface = new Map();
  for (const r of group) {
    // stdio entries have no endpoint — distinguish by server_id so distinct
    // local servers on one host aren't false-flagged as duplicates.
    const k = `${r.host}|${r.access_surface}|${r.endpoint || r.server_id}`;
    (byHostSurface.get(k) || byHostSurface.set(k, []).get(k)).push(r);
  }
  for (const r of group) {
    if (r.classification !== "RESOLVED") continue;
    const sameHS = byHostSurface.get(`${r.host}|${r.access_surface}|${r.endpoint || r.server_id}`);
    r.classification = sameHS.length > 1 ? "SAME_ACCOUNT_DUPLICATE_ROUTE"
      : group.length > 1 ? "SAME_ACCOUNT_ALT_ROUTE" : "SINGLE_ROUTE";
  }
}
// DIFFERENT_ACCOUNT / CONFLICTING_IDENTITY surface in the graph output as
// multiple external_accounts under one provider — no per-route rewrite needed.

// ── Ecosystem graph ─────────────────────────────────────────────────────────
const graph = {
  generated_at: new Date().toISOString(),
  canon: "P1 — Provider → ExternalAccount → ConnectionRoute. Business identity deduplicated; physical routes preserved. No connection deleted/migrated/recreated.",
  tenant_id: TENANT,
  providers: [],
};
const byProvider = new Map();
for (const r of routes) (byProvider.get(r.provider_id) || byProvider.set(r.provider_id, []).get(r.provider_id)).push(r);
for (const [pid, rs] of [...byProvider.entries()].sort()) {
  const p = providers.get(pid);
  const accts = new Map();
  for (const r of rs) {
    const key = r.external_account_fingerprint || "unresolved";
    (accts.get(key) || accts.set(key, { fingerprint: r.external_account_fingerprint, routes: [] }).get(key)).routes.push(r);
  }
  const accounts = [...accts.values()].map((a) => {
    const cand = a.fingerprint && candidates.get(pid)?.get(a.fingerprint);
    return {
      fingerprint: a.fingerprint,
      display_name: cand?.display_name,
      account_type: cand?.account_type,
      resolution_confidence: cand?.confidence,
      evidence: cand?.evidence || [],
      routes: a.routes.map((r) => ({
        route_id: r.route_id, host: r.host, access_surface: r.access_surface,
        server_id: r.server_id, endpoint: r.endpoint, classification: r.classification,
        confidence: r.resolution_confidence,
        auth: r.auth,
      })),
    };
  });
  graph.providers.push({
    provider_id: pid,
    name: p?.name,
    category: p?.category || "undeclared",
    declared: !!p,
    external_accounts: accounts,
    route_count: rs.length,
    resolved_route_count: rs.filter((r) => r.external_account_fingerprint).length,
  });
}

// ── Report ──────────────────────────────────────────────────────────────────
const counts = {};
for (const r of routes) counts[r.classification] = (counts[r.classification] || 0) + 1;
const unresolved = routes.filter((r) => !r.external_account_fingerprint);
const report = {
  discovered_routes: routes.length,
  providers: byProvider.size,
  providers_declared: [...byProvider.keys()].filter((k) => providers.has(k)).length,
  resolved_external_accounts: byAccount.size,
  by_class: counts,
  unresolved_routes: unresolved.length,
  review_required: routes.filter((r) => r.classification === "SAME_PROVIDER_ACCOUNT_UNKNOWN" || r.classification === "CONFLICTING_IDENTITY").length,
};
graph.report = report;

if (process.argv.includes("--write")) writeFileSync(OUT, JSON.stringify(graph, null, 2) + "\n");

console.log(`resolve-external-accounts: ${report.discovered_routes} routes, ${report.providers} providers (${report.providers_declared} declared), ${report.resolved_external_accounts} external accounts`);
for (const [k, v] of Object.entries(counts).sort((a, b) => b[1] - a[1])) console.log(`  ${k.padEnd(32)} ${v}`);
console.log(`  review required (ambiguous identity): ${report.review_required}`);
if (process.argv.includes("--write")) console.log(`  wrote ${OUT}`);

// Per-provider tree for the top resolved providers
for (const p of graph.providers.filter((x) => x.resolved_route_count).sort((a, b) => b.route_count - a.route_count).slice(0, 12)) {
  console.log(`\n${p.name || p.provider_id}${p.declared ? "" : " (undeclared)"}`);
  for (const a of p.external_accounts) {
    console.log(`  ${a.fingerprint || "(unresolved)"}`);
    for (const r of a.routes.slice(0, 6)) console.log(`    ${r.host} / ${r.access_surface} / ${r.server_id}  [${r.classification}]`);
    if (a.routes.length > 6) console.log(`    … +${a.routes.length - 6} routes`);
  }
}
