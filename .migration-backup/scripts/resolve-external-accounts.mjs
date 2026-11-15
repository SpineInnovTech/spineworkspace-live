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
const TENANT = (process.env.IW_TENANT_ID || "").trim();
if (!TENANT) {
  console.error("IW_TENANT_ID is required — will not default to Customer Zero");
  process.exit(1);
}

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
  if (!accountFp && (hints.IW_TENANT_ID || hints.CUS0_TENANT_ID || hints.SPINEWORKSPACE_TENANT_ID)) {
    const t = hints.IW_TENANT_ID || hints.CUS0_TENANT_ID || hints.SPINEWORKSPACE_TENANT_ID;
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

  // AuthBinding identity (canon 29): keyed by CREDENTIAL OWNERSHIP, not route.
  // Same vault ref across 5 hosts = 1 binding / 5 routes; per-host OAuth =
  // one binding each. secret_ref IS the credential relationship — same ref is
  // the same stored credential object (not merely account evidence).
  const envVar = /^env:(.+)$/.exec(c.auth_ref || "")?.[1];
  const credKey = c.secret_ref ? `secret:${c.secret_ref}`
    : envVar ? `env:${envVar}`
    : c.host === "devin" ? `oauth-or-config:devin:${(c.configured_as || c.server_id || "").toLowerCase()}`
    : `config:${c.host}:${c.server_id}`;
  const routeFingerprint = hash12([TENANT, providerId, accountFp || "unresolved", c.host, c.access_surface, c.server_id, c.configured_as || "", c.endpoint, c.source || ""].join("|"));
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
    auth_binding_id: `ab_${hash12([TENANT, providerId, credKey].join("|"))}`,
    _credKey: credKey,
    _principal: hints.IW_USER_ID ? `usr:${hash12(hints.IW_USER_ID)}` : null,
    route_status: c.credential_state === "expired" ? "expired" : "observed",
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
    auth_binding_id: `ab_${hash12([TENANT, providerId, `cli:${a.host}:${a.provider}`].join("|"))}`,
    _credKey: `cli:${a.host}:${a.provider}`,
    _principal: null,
    route_status: "observed",
  });
}

// ── PASS 3: provider identity probes (opt-in: --probe[=provider]) ───────────
// Non-destructive identity-only calls using the host's OWN existing credential
// (oauth record or env ref). The credential is resolved in memory and never
// persisted or printed — the graph stores identity metadata only. This is how
// SpineWorkspace identifies the account behind an existing connection without
// taking ownership of it. Human-verified seeds remain the fallback for hosts
// that cannot expose a safe probe.
import { execFileSync } from "node:child_process";
import { globSync } from "node:fs";
import { homedir } from "node:os";

const probeArg = process.argv.find((a) => a === "--probe" || a.startsWith("--probe="));
const probeFilter = probeArg?.startsWith("--probe=") ? probeArg.slice(8).split(",") : null;

const OAUTH_DIR = `${homedir()}/.local/share/devin/mcp/oauth`;
const INF_PROJECT = "6b21acb7-79c9-48bf-82e7-bf1a4dc9c031";
const probeLog = [];

function infisicalGet(name) {
  try {
    const token = process.env.INFISICAL_TOKEN ||
      execFileSync("security", ["find-generic-password", "-s", "infisical-token", "-w"], { encoding: "utf8" }).trim();
    const out = execFileSync("infisical",
      ["secrets", "get", name, "--env", "prod", "--path", "/", "--projectId", INF_PROJECT, "--plain", "--token", token],
      { encoding: "utf8", timeout: 20000 });
    return out.trim() || null;
  } catch { return null; }
}

// Credentials for a route — in-memory only. Never stored, never printed.
// Multiple stored creds may exist per server entry (e.g. github ×
// github-mcp-server × devin/github-mcp-server) — each is probed separately;
// distinct identities become a CONFLICTING_IDENTITY finding.
function resolveCredentials(route) {
  const out = [];
  const ref = route.auth?.secret_ref || /^env:(.+)$/.exec(route.auth?.auth_ref || "")?.[1];
  if (ref) {
    const v = infisicalGet(ref);
    if (v) out.push({ type: "env-ref", ref, value: v });
  }
  // OAuth record — the dir belongs to Devin's MCP client; only probe Devin's
  // own routes against it, and only by exact server entry name (each entry's
  // credential is its own — never borrow a sibling's).
  if (route.host !== "devin") return out;
  try {
    for (const f of globSync(`${OAUTH_DIR}/*.json`)) {
      const d = readJson(f);
      const name = String(d?.server_name || "");
      const entryNames = [route.configured_as, route.server_id]
        .filter(Boolean).flatMap((s) => [String(s).toLowerCase(), String(s).toLowerCase().replace(/^oauth:/, "")]);
      const hit = entryNames.some((a) => name.toLowerCase() === a || name.toLowerCase() === `devin/${a}`);
      if (!hit || !d.access_token) continue;
      if (d.expires_at && new Date(d.expires_at).getTime() < Date.now()) {
        out.push({ type: "oauth-record", ref: name, expired: true });
        continue;
      }
      out.push({ type: "oauth-record", ref: name, value: d.access_token });
    }
  } catch {}
  return out;
}

const getPath = (obj, path) => String(path || "").split(".").reduce((o, k) => o?.[k], obj);

async function probeCredential(provider, route, cred) {
  const spec = provider.identityProbe;
  const headers = { Authorization: `Bearer ${cred.value}`, "User-Agent": "iw-identity-probe" };
  const res = await fetch(spec.url, { headers });
  if (!res.ok) { probeLog.push(`${route.host}/${route.server_id}: probe ${res.status} via ${cred.type} '${cred.ref}'`); return null; }
  const body = await res.json();
  const id = getPath(body, spec.idField);
  const login = getPath(body, spec.accountField);
  const fingerprint = (spec.fingerprint || `${provider.id}:account:{id}`).replace("{id}", id).replace("{login}", login);
  let orgs = [];
  if (spec.orgsUrl) {
    const or = await fetch(spec.orgsUrl, { headers });
    if (or.ok) {
      const ob = await or.json();
      const list = spec.orgsField ? getPath(ob, spec.orgsField) : ob;
      orgs = (Array.isArray(list) ? list : []).map((o) => o.login || o.slug || o.id).filter(Boolean);
    }
  }
  return { fingerprint, id, login, orgs, credType: cred.type, credRef: cred.ref };
}

if (probeArg) {
  const seen = new Set();
  for (const r of routes) {
    const provider = providers.get(r.provider_id);
    if (!provider?.identityProbe) continue;
    if (probeFilter && !probeFilter.includes(r.provider_id)) continue;
    const credKey = `${r.host}|${r.configured_as || r.server_id}`;
    if (seen.has(credKey)) continue;
    seen.add(credKey);
    const creds = resolveCredentials(r);
    if (!creds.length) { probeLog.push(`${r.host}/${r.server_id}: no resolvable credential — needs human_verified seed`); continue; }
    const live = creds.filter((c) => !c.expired);
    for (const c of creds.filter((c) => c.expired)) {
      probeLog.push(`${r.host}/${r.server_id}: oauth record '${c.ref}' expired — refresh or human review`);
      for (const r2 of routes) if (r2.auth_binding_id === r.auth_binding_id) r2.route_status = "expired";
      r._credExpired = true;
    }
    const probed = [];
    for (const c of live) {
      const got = await probeCredential(provider, r, c);
      if (got) probed.push(got);
      else probeLog.push(`${r.host}/${r.server_id}: probe failed via ${c.type} '${c.ref}'`);
    }
    const distinct = [...new Set(probed.map((g) => g.fingerprint))];
    if (!distinct.length) continue;
    for (const got of probed) {
      addCandidate(r.provider_id, {
        fingerprint: got.fingerprint,
        display_name: got.login,
        account_type: "account",
        confidence: W.provider_native_id,
        evidence: [{ type: "provider_probe", value: `${got.id} (${got.login})`, cred: got.credRef, verified_at: new Date().toISOString() }],
        hosts: [r.host],
        orgs: got.orgs,
      });
      for (const org of got.orgs) {
        addCandidate(r.provider_id, {
          fingerprint: (provider.identityProbe.orgFingerprint || `${r.provider_id}:org:{org}`).replace("{org}", org).replace("{login}", org),
          display_name: org,
          account_type: "org",
          confidence: W.provider_native_id,
          evidence: [{ type: "provider_probe_org_membership", value: org, via: got.login }],
          hosts: [],
        });
      }
    }
    // One distinct identity → bind. Several → conflicting creds on one entry.
    const fp = distinct.length === 1 ? distinct[0] : null;
    for (const r2 of routes) {
      if (r2.host === r.host && (r2.configured_as || r2.server_id) === (r.configured_as || r.server_id)) {
        if (fp) {
          r2.external_account_fingerprint = fp;
          r2.resolution_confidence = 1.0;
          r2.evidence = probed.map((g) => ({ type: "provider_probe", value: `${g.id} (${g.login})`, cred: g.credRef, verified_at: new Date().toISOString() }));
          r2.route_status = "reachable";
          r2._probeVerified = true;
        } else {
          r2.conflict_candidates = distinct;
        }
      }
    }
    probeLog.push(`${r.host}/${r.server_id}: ${fp ? `verified ${fp}` : `CONFLICT — ${distinct.length} identities: ${distinct.join(", ")}`}${probed[0]?.orgs.length ? ` orgs=[${probed[0].orgs.join(",")}]` : ""}`);
  }
}

// ── Candidate unification — same real account, different fingerprint forms ──
// e.g. gh-cli yields github:user:NirmalPrinceJ (login) while a probe yields
// github:user:174088690 (native id). Same display_name → same account;
// canonical fingerprint prefers the provider-native id form.
for (const [pid, cands] of candidates) {
  const byName = new Map();
  for (const c of cands.values()) {
    const k = String(c.display_name || "").toLowerCase();
    if (!k) continue;
    (byName.get(k) || byName.set(k, []).get(k)).push(c);
  }
  for (const group of byName.values()) {
    if (group.length < 2) continue;
    const native = group.find((c) => c.evidence.some((e) => e.type === "provider_probe"));
    if (!native) continue;
    for (const other of group) {
      if (other === native) continue;
      native.evidence.push(...other.evidence);
      native.hosts = [...new Set([...(native.hosts || []), ...(other.hosts || [])])];
      native.confidence = Math.max(native.confidence, other.confidence);
      cands.delete(other.fingerprint);
      for (const r of routes) {
        if (r.external_account_fingerprint === other.fingerprint) {
          r.external_account_fingerprint = native.fingerprint;
          r.evidence.push(...other.evidence.filter((e) => e.type === "authenticated_login"));
        }
      }
    }
  }
}

// ── Dedup classification ────────────────────────────────────────────────────
const SUPERSEDED_HOSTS = new Set(["spine.spineworkspace.com", "mcp.spineworkspace.ai"]);
for (const r of routes) {
  const ep = (() => { try { return new URL(r.endpoint).hostname; } catch { return ""; } })();
  if (!providers.has(r.provider_id)) { r.classification = "UNKNOWN_PROVIDER"; continue; }
  if (r.conflict_candidates?.length) { r.classification = "CONFLICTING_IDENTITY"; r.account_candidates = r.conflict_candidates; continue; }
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

// ── AuthBindings — deduplicated by credential ownership (canon 29 §3) ───────
// One binding per credential relationship; routes hang beneath it.
const bindings = new Map();
for (const r of routes) {
  let b = bindings.get(r.auth_binding_id);
  if (!b) {
    const kind = r._credKey.split(":")[0];
    b = {
      auth_binding_id: r.auth_binding_id,
      tenant_id: TENANT,
      principal_id: r._principal || "usr:unresolved",
      provider: r.provider_id,
      provider_principal_id: null,
      external_account_id: null,
      auth_type: kind === "secret" ? "token" : kind === "env" ? "token" : kind === "cli" ? "cli" : r.auth?.auth_ref === "brokered" ? "brokered" : "oauth",
      credential_owner: kind === "secret" || kind === "env" ? "shared-vault" : r.auth?.auth_owner || r.host,
      credential_key: r._credKey,
      secret_ref: r.auth?.secret_ref || null,
      vault_provider: r.auth?.vault_provider || null,
      status: "unknown",
      hosts: [],
      route_ids: [],
    };
    bindings.set(r.auth_binding_id, b);
  }
  b.route_ids.push(r.route_id);
  if (!b.hosts.includes(r.host)) b.hosts.push(r.host);
  if (!b.external_account_id && r.external_account_fingerprint) b.external_account_id = r.external_account_fingerprint;
  if (r._principal && b.principal_id === "usr:unresolved") b.principal_id = r._principal;
  if (r._probeVerified) b.status = "verified";
  else if (r._credExpired) b.status = "expired";
}
// Route status dimension (separate from dedup classification and auth status)
for (const r of routes) {
  if (r.classification === "BROKEN_CONNECTION") r.route_status = "broken";
  else if (r.classification === "SUPERSEDED_ROUTE") r.route_status = "observed"; // stale endpoint, route intact
  else if (r.route_status === "observed" && r._credExpired) r.route_status = "expired";
}
for (const r of routes) { delete r._credKey; delete r._principal; delete r._probeVerified; delete r._credExpired; }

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
      orgs: cand?.orgs,
      routes: a.routes.map((r) => ({
        route_id: r.route_id, host: r.host, access_surface: r.access_surface,
        server_id: r.server_id, endpoint: r.endpoint, classification: r.classification,
        confidence: r.resolution_confidence,
        auth: r.auth,
        auth_binding_id: r.auth_binding_id,
        route_status: r.route_status,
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

// Unified Authentication Graph (canon 29) — dimensions kept separate:
// ENTITLEMENT (IdP, none yet — no authority probe run) × CONNECTION (routes)
// × AUTH (bindings) × CAPABILITY. Composed ecosystem_state per account.
graph.auth_graph = {
  authority_set: [{ idp: "descope", primary_identity_authority: true }],
  entitlements: [], // IdP app-assignment discovery not yet run (V1.x enterprise)
  auth_bindings: [...bindings.values()],
  principals: [...new Set([...bindings.values()].map((b) => b.principal_id).filter((x) => x !== "usr:unresolved"))],
  bindings_by_status: [...bindings.values()].reduce((m, b) => { m[b.status] = (m[b.status] || 0) + 1; return m; }, {}),
  routes_by_status: routes.reduce((m, r) => { m[r.route_status] = (m[r.route_status] || 0) + 1; return m; }, {}),
};
// Composed ecosystem state per provider+account group.
for (const p of graph.providers) {
  for (const a of p.external_accounts) {
    const statuses = a.routes.map((r) => r.route_status);
    const authSt = [...new Set(a.routes.map((r) => bindings.get(r.auth_binding_id)?.status))];
    a.ecosystem_state = !a.fingerprint ? "CONNECTED_ACCOUNT_UNRESOLVED"
      : authSt.includes("verified") ? "CONNECTED_ACCOUNT_VERIFIED"
      : statuses.every((s) => s === "expired" || s === "broken") ? "CONNECTED_NOT_SSO_LISTED" // + degraded
      : "CONNECTED_NOT_SSO_LISTED";
  }
}

if (process.argv.includes("--write")) writeFileSync(OUT, JSON.stringify(graph, null, 2) + "\n");

console.log(`resolve-external-accounts: ${report.discovered_routes} routes, ${report.providers} providers (${report.providers_declared} declared), ${report.resolved_external_accounts} external accounts, ${bindings.size} auth bindings`);
for (const [k, v] of Object.entries(counts).sort((a, b) => b[1] - a[1])) console.log(`  ${k.padEnd(32)} ${v}`);
console.log(`  review required (ambiguous identity): ${report.review_required}`);
for (const line of probeLog) console.log(`  probe: ${line}`);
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
