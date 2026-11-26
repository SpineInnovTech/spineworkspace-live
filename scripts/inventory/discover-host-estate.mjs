#!/usr/bin/env node
/**
 * discover-host-estate.mjs — host ecosystem estate discovery.
 *
 * Canonical model (docs/canonical/24-CONTINUITY-RESOURCE-GRAPH.md):
 * the object being unified is the FULL operational state of every host —
 * chats, work, context, memories, plugins, skills, workflows, automations,
 * agents, models, tools, MCPs. Connections stay with their owning hosts;
 * we DISCOVER, IDENTIFY, LINK, DEDUPLICATE, PRESERVE — never absorb.
 *
 * Emits:
 *   --snapshot   writes config/capabilities/continuity-graph.json (committed
 *                evidence: the Continuity Resource Graph — which hosts hold
 *                which resources, deduplicated into canonical nodes)
 *   --reports    prints one signed estate envelope per host (schema
 *                host-estate-report/1 — report_id, reported_at, summary,
 *                payload hash), ready to POST to
 *                POST /api/v1/integrations/host-report
 *   --submit     posts each envelope directly, authenticating with the host's
 *                own minted credential — the env var named by the adapter's
 *                `auth: descope-accesskey:env:<NAME>` declaration
 *                (e.g. DESCOPE_HOST_KEY_DEVIN). Optional --host <id> filters
 *                to one adapter. IW_GATEWAY_URL overrides the endpoint.
 *   (default)    human-readable summary only
 *
 * Credentials and content are NEVER read: only ids, names, transport/endpoint
 * shapes, file counts, and content HASHES (for dedup) are captured. Chat and
 * memory stores are indexed as counts only — contents never leave the host.
 */
import { hostModelObjects } from "../lib/host-model-observations.mjs";
import { readFileSync, writeFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { createHash } from "node:crypto";
import { homedir } from "node:os";
import { join, resolve, basename } from "node:path";

const ROOT = resolve(new URL("../..", import.meta.url).pathname);
const REGISTRY_PATH = join(ROOT, "config/capabilities/mcp-global.json");
const ROUTING_PATH = join(ROOT, "config/model-routing.toml");
const SNAPSHOT_PATH = join(ROOT, "config/capabilities/continuity-graph.json");
const HOME = homedir();
const tilde = (p) => p.replace(HOME, "~");

function readJson(path) {
  try {
    return JSON.parse(readFileSync(path, "utf8"));
  } catch {
    return null;
  }
}

function listDirs(path) {
  try {
    return readdirSync(path, { withFileTypes: true })
      .filter((e) => e.isDirectory() && !e.name.startsWith("."))
      .map((e) => e.name);
  } catch {
    return [];
  }
}

function listFiles(path) {
  try {
    return readdirSync(path, { withFileTypes: true })
      .filter((e) => e.isFile() && !e.name.startsWith("."))
      .map((e) => e.name);
  } catch {
    return [];
  }
}

function countFiles(path, ext) {
  // recursive file count — used for session/memory stores (counts only, never content)
  let n = 0;
  const walk = (d) => {
    let entries;
    try {
      entries = readdirSync(d, { withFileTypes: true });
    } catch {
      return;
    }
    for (const e of entries) {
      if (e.name.startsWith(".")) continue;
      const p = join(d, e.name);
      if (e.isDirectory()) walk(p);
      else if (!ext || e.name.endsWith(ext)) n++;
    }
  };
  walk(path);
  return n;
}

function contentHash(path) {
  try {
    return createHash("sha256").update(readFileSync(path)).digest("hex").slice(0, 16);
  } catch {
    return undefined;
  }
}

// ── MCP server extraction (unchanged semantics) ─────────────────────────────
function classifyCommand(command) {
  const str = Array.isArray(command) ? command.join(" ") : String(command || "");
  const pkg = str.match(/(@[a-z0-9._/-]+|[a-z0-9._-]+-mcp[a-z0-9._-]*|server-[a-z0-9-]+)/i)?.[0];
  const kind =
    str.match(/\b(npx|uvx|uv|docker|node|python3?|deno|bun)\b/)?.[1] || (str ? "binary" : undefined);
  return { command_kind: kind, package: pkg };
}

// Auth ref — the NAME of the credential placeholder only (env:X / input:x).
// Never the value: a literal bearer in a host config is itself a finding.
function authRef(cfg) {
  const h = cfg?.headers?.Authorization || cfg?.http_headers?.Authorization || "";
  const ph = String(h).match(/\$\{(?:(env|input):)?([A-Za-z0-9_]+)\}/i);
  if (ph) return `${(ph[1] || "env").toLowerCase()}:${ph[2]}`;
  if (String(h).trim()) return "literal"; // red flag — literal credential in config
  // Canon 27 brokered identity: X-IW-Host is a NON-SECRET identity claim —
  // the broker resolves the credential JIT; the config holds no ref at all.
  const iw = cfg?.headers?.["X-IW-Host"] || cfg?.http_headers?.["X-IW-Host"] || "";
  if (String(iw).trim()) return `broker:${String(iw).trim()}`;
  return undefined;
}

function fromServerMap(obj) {
  const out = [];
  for (const [name, cfg] of Object.entries(obj || {})) {
    if (!cfg || typeof cfg !== "object") continue;
    const endpoint = cfg.url || cfg.serverUrl || cfg.endpoint || "";
    const transport = cfg.type || cfg.transport || (endpoint ? "http" : "stdio");
    out.push({ name, transport, endpoint, auth_ref: authRef(cfg), account_hints: accountHints(cfg.env), ...classifyCommand(cfg.command) });
  }
  return out;
}

function fromOpencode(path) {
  const d = readJson(path);
  const out = [];
  for (const [name, cfg] of Object.entries(d?.mcp || {})) {
    if (!cfg || typeof cfg !== "object") continue;
    const endpoint = cfg.url || "";
    out.push({
      name,
      transport: endpoint ? "http" : "stdio",
      endpoint,
      auth_ref: authRef(cfg),
      account_hints: accountHints(cfg.env),
      ...classifyCommand(cfg.command),
    });
  }
  return { servers: out, providers: Object.keys(d?.provider || {}) };
}

function fromCodexToml(path) {
  let txt;
  try {
    txt = readFileSync(path, "utf8");
  } catch {
    return [];
  }
  const out = [];
  for (const m of txt.matchAll(/\[mcp_servers?\.([^\]\n]+)\]([^[]*)/g)) {
    const name = m[1].trim();
    if (name.includes(".")) continue;
    const body = m[2];
    const url = body.match(/url\s*=\s*"([^"]+)"/)?.[1] || "";
    const command = body.match(/command\s*=\s*"([^"]+)"/)?.[1] || "";
    let auth_ref = (body.match(/http_headers[^[]*"([^"]*\$\{(?:env|input):[A-Za-z0-9_]+\}[^"]*")/i)?.[1] || "")
      .match(/\$\{(env|input):([A-Za-z0-9_]+)\}/i);
    const iwHost = body.match(/"X-IW-Host"\s*=\s*"([a-z0-9-]+)"/i)?.[1];
    out.push({ name, transport: url ? "http" : "stdio", endpoint: url, auth_ref: auth_ref ? `${auth_ref[1].toLowerCase()}:${auth_ref[2]}` : iwHost ? `broker:${iwHost}` : undefined, ...classifyCommand(command) });
  }
  return out;
}

// ── Endpoint shape (structural only — never secrets) ────────────────────────
const SECRETISH = /(key|token|secret|bearer|auth|api)/i;
const LONG_ALNUM = /^[A-Za-z0-9_-]{24,}$/;

function endpointShape(raw) {
  if (!raw) return "";
  try {
    const u = new URL(raw.replace(/\$\{[^}]+\}/g, "VAR"));
    const path = u.pathname
      .split("/")
      .map((seg) => (LONG_ALNUM.test(seg) || SECRETISH.test(seg) ? "⟨id⟩" : seg))
      .join("/");
    return u.origin + path;
  } catch {
    return "";
  }
}

// ── Registry (canonical id authority) ───────────────────────────────────────
function loadRegistry() {
  const d = readJson(REGISTRY_PATH);
  const servers = Array.isArray(d?.servers) ? d.servers : Object.values(d?.servers || {});
  const aliasToId = new Map();
  const byId = new Map();
  for (const s of servers) {
    byId.set(s.id, s);
    aliasToId.set(s.id.toLowerCase(), s.id);
    for (const a of s.known_aliases || []) aliasToId.set(String(a).toLowerCase(), s.id);
  }
  return { servers, byId, aliasToId };
}

const { servers: registry, byId, aliasToId } = loadRegistry();
const registryIds = new Set(registry.map((s) => s.id));
const bindingOf = (id) => byId.get(id)?.binding_key || id;
const canonicalId = (name) => aliasToId.get(String(name).toLowerCase()) || name;

// ── Per-host estate scanners — DECLARATIVE adapter registry ─────────────────
// Hosts are declared in config/hosts/host-adapters.json, not programmed here.
// A host only appears when its probe paths exist on THIS machine — the same
// file works for any user/environment. Extend coverage by adding an adapter
// entry (or an extra registry file via IW_HOST_ADAPTERS=<path>), not code.

const ADAPTERS_PATH = join(ROOT, "config/hosts/host-adapters.json");
const PROVIDER_REGISTRY_PATH = join(ROOT, "config/providers/provider-registry.json");

// Identity-hint env keys — declared in the provider registry, never secret
// material. Only these keys may surface VALUES into the snapshot, and only
// when the value is not secret-shaped (no long opaque strings, no ${} refs
// are stored as the ref name only).
const HINT_KEYS = new Set(
  (readJson(PROVIDER_REGISTRY_PATH)?.accountHintEnvKeys || []).map((k) => k.toUpperCase())
);
function accountHints(env) {
  const out = {};
  for (const [k, v] of Object.entries(env || {})) {
    if (!HINT_KEYS.has(k.toUpperCase())) continue;
    const s = String(v ?? "");
    if (!s || LONG_ALNUM.test(s)) continue; // never emit secret-shaped values
    const ref = s.match(/^\$\{(env|input):([A-Za-z0-9_]+)\}$/i);
    out[k] = ref ? `${ref[1].toLowerCase()}:${ref[2]}` : s;
  }
  return out;
}

function resolvePath(p) {
  if (!p) return p;
  let out = p.replace(/^~\//, HOME + "/").replaceAll("{repo}", ROOT);
  out = out.replace(/\$\{env:([A-Z0-9_]+)\}/gi, (_m, v) => process.env[v] || `⟨unset:${v}⟩`);
  return out;
}

// Named extractors — the only code-bound part. Each takes a resolved path
// (and parsed JSON where relevant) and returns raw objects.
const MCP_EXTRACTORS = {
  serverMap: (data, _p, key) => fromServerMap(data?.[key || "mcpServers"]),
  opencode: (_d, p) => fromOpencode(p).servers,
  codexToml: (_d, p) => fromCodexToml(p),
  zedContextServers: (d) =>
    Object.entries(d?.context_servers || {}).map(([name, s]) => ({
      name,
      transport: s?.url ? "http" : "stdio",
      endpoint: s?.url || "",
      auth_ref: authRef(s),
      account_hints: accountHints(s?.env),
    })),
};

// OAuth-record stores — a host's connected-app credential estate. Names and
// expiry state only; token values are never read into the snapshot. A record
// proves a provider OAuth grant exists even when no MCP entry configures it
// (Devin's real estate ≫ its .mcp.json).
const OAUTH_EXTRACTORS = {
  devinOAuthRecords: (dir) => {
    if (!existsSync(dir)) return [];
    const out = [];
    for (const f of readdirSync(dir)) {
      if (!f.endsWith(".json")) continue;
      try {
        const d = readJson(join(dir, f));
        if (!d?.server_name) continue;
        out.push({
          name: String(d.server_name).replace(/^devin\//, ""),
          record: f.replace(/\.json$/, ""),
          credential_state: d.expires_at && new Date(d.expires_at).getTime() < Date.now() ? "expired" : d.access_token ? "live" : "no-token",
        });
      } catch {}
    }
    return out;
  },
};

const PLUGIN_EXTRACTORS = {
  claudePlugins: (path) => {
    const d = readJson(path);
    return Object.keys(d?.plugins || {}).map((id) => ({
      name: id.split("@")[0],
      marketplace: id.split("@")[1],
    }));
  },
  cursorExtensions: (path) =>
    (readJson(path) || [])
      .map((e) => ({ name: e?.identifier?.id, version: e?.version }))
      .filter((p) => p.name),
  devinPluginCache: (path) =>
    listDirs(path).map((d) => {
      const m = d.match(/plugins_(.+)-[0-9a-f]{8}$/);
      return { name: m ? m[1].replace(/_/g, "/") : d };
    }),
};

// Account extractors — which identity is this host logged in as?
// Opaque ids are hashed: provenance survives, identifiers never ship.
const ACCOUNT_EXTRACTORS = {
  claudeUserId: (path) => {
    const uid = readJson(path)?.userID;
    if (!uid) return [];
    const h = createHash("sha256").update(String(uid)).digest("hex").slice(0, 12);
    return [{ account: `id:${h}`, kind: "logged_in" }];
  },
  codexAuthMode: (path) => {
    const mode = readJson(path)?.auth_mode;
    return mode ? [{ account: `mode:${mode}`, kind: "logged_in" }] : [];
  },
  ghAccountsYaml: (path) => {
    const txt = existsSync(path) ? readFileSync(path, "utf8") : "";
    const users = [...txt.matchAll(/^        ([A-Za-z0-9-]+):\s*$/gm)].map((m) => m[1]);
    const active = txt.match(/^    user:\s*([A-Za-z0-9-]+)\s*$/m)?.[1];
    return users.map((u) => ({ account: u, kind: u === active ? "active" : "logged_in" }));
  },
};

const PROVIDER_EXTRACTORS = {
  opencodeProviders: (path) => fromOpencode(path).providers,
};

const MODEL_EXTRACTORS = {
  hostModel: (path) => {
    const data = readJson(path);
    if (!data || typeof data !== "object") return [];
    const models = [];
    const rawModel =
      data.model ||
      data["cursor.model"] ||
      data["aiService.model"] ||
      data.defaultModel ||
      data.active_model ||
      data.selectedModel;

    if (typeof rawModel === "string" && rawModel.trim()) {
      models.push({
        model_id: rawModel.trim(),
        is_active_model: true,
        enumeration_complete: false,
        attestation_level: "self_reported",
      });
    }
    return models;
  },
};

function loadAdapters() {
  const files = [ADAPTERS_PATH];
  if (process.env.IW_HOST_ADAPTERS) {
    for (const extra of process.env.IW_HOST_ADAPTERS.split(":").filter(Boolean)) files.push(extra);
  }
  const adapters = [];
  for (const f of files) {
    const d = readJson(f);
    for (const a of d?.adapters || []) adapters.push(a);
  }
  return adapters;
}

const ESTATE = {};
for (const a of loadAdapters()) {
  ESTATE[a.id] = {
    kind: a.kind,
    mcp: a.mcp
      ? { paths: (a.mcp.paths || []).map(resolvePath), extractor: a.mcp.extractor, key: a.mcp.key }
      : undefined,
    skills: (a.skills || []).map(resolvePath),
    rules_dirs: (a.rules_dirs || []).map(resolvePath),
    context_files: (a.context_files || []).map(resolvePath),
    plugins: (a.plugins || []).map((p) => ({ extractor: p.extractor, path: resolvePath(p.path) })),
    oauth_store: a.oauth_store ? { extractor: a.oauth_store.extractor, path: resolvePath(a.oauth_store.path) } : undefined,
    agents: (a.agents || []).map(resolvePath),
    commands: (a.commands || []).map(resolvePath),
    chat_stores: (a.chat_stores || []).map((s) => ({ ...s, path: resolvePath(s.path) })),
    memory_stores: (a.memory_stores || []).map((s) => ({ ...s, path: resolvePath(s.path) })),
    workflows: (a.workflows || []).map(resolvePath),
    model_routing: (a.model_routing || []).map(resolvePath),
    model_providers: (a.model_providers || []).map((p) => ({
      extractor: p.extractor,
      path: resolvePath(p.path),
    })),
    models: (a.models || []).map((m) => ({
      extractor: m.extractor,
      path: resolvePath(m.path),
    })),
    accounts: (a.accounts || []).map((acc) => ({
      provider: acc.provider,
      extractor: acc.extractor,
      path: resolvePath(acc.path),
    })),
  };
}

// ── Graph builder ───────────────────────────────────────────────────────────
// node: { id, object_type, identity_key, bindings: [{host, ref, detail?}] }
const nodes = new Map();
const addNode = (objectType, identityKey, host, ref, detail) => {
  // node ids obey the object_key contract (lowercase); display value lives in bindings[].ref
  const id = `${objectType}:${String(identityKey).toLowerCase()}`;
  const n = nodes.get(id) || { id, object_type: objectType, identity_key: identityKey, bindings: [] };
  n.bindings.push({ host, ref, ...(detail || {}) });
  nodes.set(id, n);
};

const hosts = {};
const unregistered = new Set();
const mcpDetail = {};
const bindingClusters = {};

for (const [host, spec] of Object.entries(ESTATE)) {
  const estate = { mcp_servers: [], skills: [], plugins: [], context_files: [], rules: [], memory_stores: [], chat_stores: [], workflows: [], agents: [], commands: [], model_providers: [], accounts: [], oauth_records: [] };

  // MCP servers
  const mcpExtract = spec.mcp ? MCP_EXTRACTORS[spec.mcp.extractor] : undefined;
  for (const p of spec.mcp?.paths || []) {
    if (!existsSync(p) || !mcpExtract) continue;
    for (const e of mcpExtract(readJson(p), p, spec.mcp.key) || []) {
      const id = canonicalId(e.name);
      const entry = {
        id,
        configured_as: e.name !== id ? e.name : undefined,
        transport: e.transport === "sse" ? "http" : e.transport,
        endpoint: endpointShape(e.endpoint),
        auth_ref: e.auth_ref,
        account_hints: Object.keys(e.account_hints || {}).length ? e.account_hints : undefined,
        // canon 27 — secret REFERENCE metadata only; the value never appears.
        secret_ref: /^env:(.+)/.exec(e.auth_ref || "")?.[1],
        auth_owner: e.auth_ref ? host : undefined,
        vault_provider: e.auth_ref?.startsWith("env:") ? "infisical/iw-providers" : undefined,
        command_kind: e.command_kind,
        package: e.package,
        source: tilde(p),
      };
      estate.mcp_servers.push(entry);
      addNode("mcp_server", bindingOf(id), host, id, { configured_as: entry.configured_as, transport: entry.transport, endpoint: entry.endpoint, auth_ref: e.auth_ref });
      const bk = bindingOf(id);
      const b = (bindingClusters[bk] ||= { ids: new Set(), hosts: new Set(), endpoints: new Set() });
      b.ids.add(id); b.hosts.add(host);
      if (entry.endpoint) b.endpoints.add(entry.endpoint);
      if (!registryIds.has(id)) unregistered.add(id);
    }
  }

  // OAuth-record store — connected-app credentials. Matching a configured
  // MCP entry annotates that route's credential_state; unmatched records are
  // their own observed routes (the app grant exists without an MCP entry).
  if (spec.oauth_store && OAUTH_EXTRACTORS[spec.oauth_store.extractor]) {
    estate.oauth_records = OAUTH_EXTRACTORS[spec.oauth_store.extractor](spec.oauth_store.path) || [];
  }

  // Skills — identity by directory name; same skill in N hosts = one node, N bindings
  for (const dir of spec.skills || []) {
    for (const name of listDirs(dir)) {
      const hasManifest = existsSync(join(dir, name, "SKILL.md"));
      estate.skills.push(name);
      addNode("skill", name, host, tilde(join(dir, name)), { manifest: hasManifest });
    }
  }

  // Plugins — identity by plugin name/marketplace id
  for (const src of spec.plugins || []) {
    const extract = PLUGIN_EXTRACTORS[src.extractor];
    if (!extract || !existsSync(src.path)) continue;
    for (const p of extract(src.path) || []) {
      estate.plugins.push(p.name);
      addNode("plugin", p.name, host, p.marketplace || p.version || "", {});
    }
  }

  // Context files + rules — identity by normalized basename; content hash on node
  const contextFiles = [...(spec.context_files || [])];
  for (const dir of spec.rules_dirs || []) {
    for (const f of listFiles(dir)) contextFiles.push(join(dir, f));
  }
  for (const f of contextFiles) {
    if (!existsSync(f)) continue;
    const norm = basename(f).replace(/\.(md|mdc|txt)$/, "").toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const hash = contentHash(f);
    const entry = { name: norm, ref: tilde(f), hash };
    estate.context_files.push(entry);
    const id = `context:${norm}`;
    const n = nodes.get(id) || { id, object_type: "context", identity_key: norm, bindings: [], content_hashes: [] };
    n.bindings.push({ host, ref: tilde(f), hash });
    if (hash && !n.content_hashes.includes(hash)) n.content_hashes.push(hash);
    nodes.set(id, n);
  }

  // Memory + chat stores — federated: host-scoped identity, counts only
  for (const s of spec.memory_stores || []) {
    if (!existsSync(s.path)) continue;
    const count = countFiles(s.path);
    estate.memory_stores.push({ name: s.name, ref: tilde(s.path), files: count });
    addNode("memory_store", `${host}:${s.name}`, host, tilde(s.path), { files: count });
  }
  for (const s of spec.chat_stores || []) {
    if (!existsSync(s.path)) continue;
    const count = countFiles(s.path, s.ext);
    estate.chat_stores.push({ name: s.name, ref: tilde(s.path), files: count });
    addNode("chat_store", `${host}:${s.name}`, host, tilde(s.path), { files: count });
  }

  // Workflows — repo-scoped identity (shared across hosts that use the repo)
  for (const dir of spec.workflows || []) {
    for (const f of listFiles(dir)) {
      const name = f.replace(/\.(ya?ml)$/, "");
      estate.workflows.push(name);
      addNode("workflow", name, host, tilde(join(dir, f)), {});
    }
  }

  // Agents, commands, model providers
  for (const dir of spec.agents || []) {
    for (const f of [...listDirs(dir), ...listFiles(dir).map((x) => x.replace(/\.(md|toml|json)$/, ""))]) {
      estate.agents.push(f);
      addNode("agent", f, host, tilde(join(dir, f)), {});
    }
  }
  for (const dir of spec.commands || []) {
    for (const f of listFiles(dir)) {
      estate.commands.push(f.replace(/\.(md|toml)$/, ""));
      addNode("command", f.replace(/\.(md|toml)$/, ""), host, tilde(join(dir, f)), {});
    }
  }
  for (const src of spec.model_providers || []) {
    const extract = PROVIDER_EXTRACTORS[src.extractor];
    if (!extract || !existsSync(src.path)) continue;
    for (const p of extract(src.path) || []) {
      estate.model_providers.push(p);
      addNode("model_provider", p, host, p, {});
    }
  }
  for (const p of spec.model_routing || []) {
    if (!existsSync(p)) continue;
    const txt = readFileSync(p, "utf8");
    const combos = new Set([...txt.matchAll(/"(iw-[a-z0-9-]+)"/g)].map((m) => m[1]));
    for (const c of combos) {
      estate.model_providers.push(c);
      addNode("model_profile", c, host, tilde(p), {});
    }
  }

  for (const src of spec.models || []) {
    const extract = MODEL_EXTRACTORS[src.extractor];
    if (!extract || (src.path && !existsSync(src.path))) continue;
    for (const m of extract(src.path) || []) {
      estate.models = estate.models || [];
      estate.models.push(m.model_id);
      addNode("model_profile", `model:${host}:${m.model_id}`, host, m.model_id, {
        model_id: m.model_id,
        is_active_model: m.is_active_model ?? true,
        enumeration_complete: m.enumeration_complete ?? false,
        attestation_level: m.attestation_level ?? "self_reported",
      });
    }
  }

  // HostAccounts — the logged-in identity per host (P2: provider_id +
  // external_account_id). Opaque ids are hashed before they enter the graph.
  for (const src of spec.accounts || []) {
    const extract = ACCOUNT_EXTRACTORS[src.extractor];
    if (!extract || (src.path && !existsSync(src.path))) continue;
    for (const a of extract(src.path) || []) {
      const acct = { provider: src.provider, account: a.account, kind: a.kind };
      estate.accounts.push(acct);
      addNode("external_account", `${src.provider}:${a.account}`, host, a.account, { kind: a.kind });
    }
  }

  if (Object.values(estate).some((v) => v.length)) hosts[host] = estate;
  if (estate.mcp_servers.length) mcpDetail[host] = estate.mcp_servers;
}

// ── Summary + snapshot ──────────────────────────────────────────────────────
const bindingsOut = Object.fromEntries(
  Object.entries(bindingClusters)
    .map(([k, v]) => [k, { ids: [...v.ids].sort(), hosts: [...v.hosts].sort(), endpoints: [...v.endpoints].sort() }])
    .sort((a, b) => b[1].hosts.length - a[1].hosts.length)
);

const nodeList = [...nodes.values()].sort((a, b) => a.id.localeCompare(b.id));
const byType = {};
for (const n of nodeList) {
  byType[n.object_type] ||= { nodes: 0, bindings: 0, multi_host: 0 };
  byType[n.object_type].nodes++;
  byType[n.object_type].bindings += n.bindings.length;
  if (new Set(n.bindings.map((b) => b.host)).size > 1) byType[n.object_type].multi_host++;
}

const hostSummary = Object.fromEntries(
  Object.entries(hosts).map(([h, e]) => [
    h,
    Object.fromEntries(Object.entries(e).filter(([, v]) => v.length).map(([k, v]) => [k, v.length])),
  ])
);

// One Auth coverage — which hosts carry a binding to the canonical gateway
// (iw-spine / mcp.spineworkspace.com) and what credential REFERENCE it uses
// (placeholder name only). A host with no gateway binding is not yet on the
// shared trust boundary; "literal" auth_ref is a security finding.
const gatewayAuth = {};
for (const [host, e] of Object.entries(hosts)) {
  const isGatewayHost = (ep) => {
    try {
      const h = new URL(ep).hostname;
      return h === "mcp.spineworkspace.com" || h === "spine.spineworkspace.com";
    } catch {
      return false;
    }
  };
  const gw = (e.mcp_servers || []).find(
    (s) => s.id === "iw-spine" || isGatewayHost(s.endpoint || "")
  );
  if (!gw) {
    gatewayAuth[host] = { bound: false };
    continue;
  }
  const loopback = /^https?:\/\/(127\.0\.0\.1|localhost|\[::1\])(:|\/|$)/.test(gw.endpoint || "");
  // loopback = local auth-brokering proxy holds the credential; direct =
  // config carries the credential ref itself; none = bound, no ref visible.
  gatewayAuth[host] = {
    bound: true,
    via: loopback ? "local-proxy" : "direct",
    endpoint: gw.endpoint,
    auth_ref: gw.auth_ref || (loopback ? "proxy-held" : "none"),
    configured_as: gw.configured_as,
  };
}

// Flat connection records — the P1 resolver's input surface. One row per
// (host × mcp_server binding). host_accounts carry the discovered login
// identities per host (provider, account label, kind).
const connections = [];
for (const [host, e] of Object.entries(hosts)) {
  const oauth = e.oauth_records || [];
  const claimed = new Set();
  for (const s of e.mcp_servers || []) {
    // An OAuth record whose server_name matches this entry IS its credential
    // — annotate the route, don't mint a second one.
    const rec = oauth.find((r) => !claimed.has(r.record) &&
      [s.id, s.configured_as].filter(Boolean).map((x) => x.toLowerCase()).includes(r.name.toLowerCase()));
    if (rec) claimed.add(rec.record);
    connections.push({
      host,
      server_id: s.id,
      configured_as: s.configured_as,
      provider_key: bindingOf(s.id),
      transport: s.transport,
      endpoint: s.endpoint,
      access_surface: s.transport === "stdio" ? "stdio" : "mcp-http",
      auth_ref: s.auth_ref || (rec ? "oauth-record" : undefined),
      secret_ref: s.secret_ref,
      auth_owner: s.auth_owner || (rec ? host : undefined),
      vault_provider: s.vault_provider,
      credential_state: rec?.credential_state,
      account_hints: s.account_hints,
      source: s.source,
    });
  }
  // Unmatched OAuth grants — connected apps with no MCP entry.
  for (const r of oauth.filter((x) => !claimed.has(x.record))) {
    connections.push({
      host,
      server_id: `oauth:${r.name}`,
      configured_as: `record:${r.record}`,
      provider_key: bindingOf(r.name),
      transport: "oauth",
      endpoint: "",
      access_surface: "oauth-record",
      auth_ref: "oauth-record",
      auth_owner: host,
      credential_state: r.credential_state,
      source: "oauth-store",
    });
  }
}
const hostAccounts = [];
for (const [host, e] of Object.entries(hosts)) {
  for (const a of e.accounts || []) {
    hostAccounts.push({ host, provider: a.provider, account: a.account, kind: a.kind });
  }
}

const snapshot = {
  generated_at: new Date().toISOString(),
  note: "Continuity Resource Graph — docs/canonical/24. Hosts keep their resources; nodes are canonical identities with per-host bindings. Chat/memory stores are indexed by count only; credentials and content never leave the host. Regenerate: node scripts/inventory/discover-host-estate.mjs --snapshot",
  hosts: hostSummary,
  nodes: nodeList,
  connections,
  host_accounts: hostAccounts,
  mcp_bindings: bindingsOut,
  gateway_auth: gatewayAuth,
  unregistered_mcp_ids: [...unregistered].sort(),
};

const args = process.argv.slice(2);
if (args.includes("--snapshot")) {
  writeFileSync(SNAPSHOT_PATH, JSON.stringify(snapshot, null, 2) + "\n");
}

// --reports prints one envelope per host; --submit posts each envelope to the
// gateway with the host's own minted credential (descope-accesskey:env:X in
// config/hosts/host-adapters.json). report_id identifies this capture, so retrying its payload is idempotent.
// A later unchanged capture refreshes evidence without changing the content hash. Credentials are never read into the
// report; the bearer key IS the signature (gateway binds host_adapter claim).
const GATEWAY = process.env.IW_GATEWAY_URL || "https://gateway.spineworkspace.com";
const ADAPTER_LIST = loadAdapters();
const adapterAuthEnv = (hostId) => {
  const auth = ADAPTER_LIST.find((a) => a.id === hostId)?.auth || "";
  return auth.match(/^descope-accesskey:env:([A-Z0-9_]+)/)?.[1] || null;
};

if (args.includes("--reports") || args.includes("--submit")) {
  const onlyHost = args.includes("--host") ? args[args.indexOf("--host") + 1] : null;
  const reportedAt = new Date().toISOString();
  for (const [host, e] of Object.entries(hosts)) {
    if (onlyHost && host !== onlyHost) continue;
    const modelObjects = hostModelObjects(nodeList, host);
    const objectCount = modelObjects.length + (e.skills?.length || 0) + (e.plugins?.length || 0) + (e.context_files?.length || 0) +
      (e.workflows?.length || 0) + (e.agents?.length || 0) + (e.memory_stores?.length || 0) +
      (e.chat_stores?.length || 0) + (e.accounts?.length || 0);
    if (!e.mcp_servers?.length && !objectCount) continue;
    const mcpServers = (e.mcp_servers || [])
      .filter((s) => s.endpoint?.startsWith("https://"))
      .map((s) => ({ name: s.id, url: s.endpoint }));
    const connectors = (e.mcp_servers || []).map((s) => {
      const acct = (e.accounts || []).find((a) => a.provider === bindingOf(s.id));
      return {
        provider: bindingOf(s.id),
        id: s.id,
        status: "connected",
        transport: s.transport,
        // canon 27 — secret references and ownership, never values
        ...(s.secret_ref ? { secret_ref: s.secret_ref } : {}),
        ...(s.auth_owner ? { auth_owner: s.auth_owner } : {}),
        ...(s.vault_provider ? { vault_provider: s.vault_provider } : {}),
        ...(acct && !String(acct.account).startsWith("id:") && !String(acct.account).startsWith("mode:")
          ? { account_label: acct.account }
          : {}),
      };
    });
    const objects = [
      ...modelObjects,
      ...(e.skills || []).map((s) => ({ object_type: "skill", object_key: `skill:${s}`, name: s })),
      ...(e.plugins || []).map((p) => ({ object_type: "plugin", object_key: `plugin:${p}`, name: p })),
      ...(e.context_files || []).map((c) => ({ object_type: "context", object_key: `context:${c.name}`, name: c.name })),
      ...(e.workflows || []).map((w) => ({ object_type: "workflow", object_key: `workflow:${w}`, name: w })),
      ...(e.agents || []).map((a) => ({ object_type: "agent", object_key: `agent:${a}`, name: a })),
      ...(e.memory_stores || []).map((m) => ({ object_type: "memory_store", object_key: `memory_store:${host}:${m.name}`, name: m.name, metadata: { files: m.files } })),
      ...(e.chat_stores || []).map((c) => ({ object_type: "chat_store", object_key: `chat_store:${host}:${c.name}`, name: c.name, metadata: { files: c.files } })),
      ...(e.accounts || []).map((a) => ({ object_type: "external_account", object_key: `external_account:${a.provider}:${a.account}`, name: `${a.provider} · ${a.account}`, metadata: { kind: a.kind } })),
    ];
    const estateHash = createHash("sha256")
      .update(JSON.stringify({ connectors, mcp_servers: mcpServers, objects }))
      .digest("hex")
      .slice(0, 32);
    const payload = {
      report: {
        schema_version: "host-estate-report/1",
        report_id: `hr_${createHash("sha256").update(`${host}:${reportedAt}:${estateHash}`).digest("hex")}`,
        host,
        reported_at: reportedAt,
        summary: {
          connectors: connectors.length,
          mcp_servers: mcpServers.length,
          objects: objects.length,
          // Per-type breakdown so consumers can render without re-deriving
          // from the object list (plural keys match the estate vocabulary).
          ...objects.reduce((m, o) => {
            const t = `${o.object_type}s`;
            m[t] = (m[t] || 0) + 1;
            return m;
          }, {}),
        },
        evidence: {
          payload_sha256: estateHash,
          generator: "scripts/inventory/discover-host-estate.mjs",
        },
      },
      origin: "host_composed",
      connectors,
      mcp_servers: mcpServers,
      objects,
    };
    if (args.includes("--submit")) {
      const envName = adapterAuthEnv(host);
      const key = envName ? process.env[envName] : null;
      if (!key) {
        console.log(`${host}: skipped (no ${envName || "descope-accesskey env binding"} in env)`);
        continue;
      }
      const res = await fetch(`${GATEWAY}/api/v1/integrations/host-report`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
        body: JSON.stringify(payload),
      });
      const body = await res.json().catch(() => ({}));
      console.log(`${host}: ${res.status} ${body.duplicate ? "(duplicate)" : ""} report=${payload.report.report_id}${res.ok ? "" : ` ${JSON.stringify(body)}`}`);
    } else {
      console.log(JSON.stringify(payload, null, 2));
    }
  }
}

const totalMcp = Object.values(hosts).reduce((n, e) => n + (e.mcp_servers?.length || 0), 0);
console.log(
  `discover-host-estate: ${Object.keys(hosts).length} hosts, ${nodeList.length} graph nodes, ` +
    `${totalMcp} MCP entries, ${Object.keys(bindingsOut).length} binding keys, ${unregistered.size} unregistered`
);
for (const [t, s] of Object.entries(byType)) {
  console.log(`  ${t.padEnd(15)} ${String(s.nodes).padStart(4)} nodes, ${String(s.bindings).padStart(4)} bindings, ${s.multi_host} multi-host`);
}
for (const [h, c] of Object.entries(hostSummary)) {
  const gw = gatewayAuth[h];
  const gwTag = gw?.bound ? `gateway:${gw.via === "local-proxy" ? "local-proxy" : gw.auth_ref}` : "gateway:—";
  console.log(`  ${h.padEnd(16)} ${gwTag.padEnd(26)} ${Object.entries(c).map(([k, v]) => `${k}:${v}`).join(" ")}`);
}
const unbound = Object.entries(gatewayAuth).filter(([, g]) => !g.bound).map(([h]) => h);
const literal = Object.entries(gatewayAuth).filter(([, g]) => g.auth_ref === "literal").map(([h]) => h);
if (unbound.length) console.log(`  not on gateway: ${unbound.join(", ")}`);
if (literal.length) console.log(`  SECURITY: literal credential in config: ${literal.join(", ")}`);
if (unregistered.size) console.log(`  unregistered: ${[...unregistered].sort().join(", ")}`);
if (args.includes("--snapshot")) console.log(`  wrote ${SNAPSHOT_PATH}`);
