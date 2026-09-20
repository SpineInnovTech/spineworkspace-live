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
 *   --reports    prints one host-report payload per host, ready to POST to
 *                POST /api/v1/integrations/host-report (or to feed the MCP
 *                report_connected_connectors tool)
 *   (default)    human-readable summary only
 *
 * Credentials and content are NEVER read: only ids, names, transport/endpoint
 * shapes, file counts, and content HASHES (for dedup) are captured. Chat and
 * memory stores are indexed as counts only — contents never leave the host.
 */
import { readFileSync, writeFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { createHash } from "node:crypto";
import { homedir } from "node:os";
import { join, resolve, basename } from "node:path";

const ROOT = resolve(new URL("..", import.meta.url).pathname);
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

function fromServerMap(obj) {
  const out = [];
  for (const [name, cfg] of Object.entries(obj || {})) {
    if (!cfg || typeof cfg !== "object") continue;
    const endpoint = cfg.url || cfg.serverUrl || cfg.endpoint || "";
    const transport = cfg.type || cfg.transport || (endpoint ? "http" : "stdio");
    out.push({ name, transport, endpoint, ...classifyCommand(cfg.command) });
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
    out.push({ name, transport: url ? "http" : "stdio", endpoint: url, ...classifyCommand(command) });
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

// ── Per-host estate scanners ────────────────────────────────────────────────
// Every scanner returns raw objects; dedup happens when building the graph.

const ESTATE = {
  "claude-code": {
    mcp_paths: [join(HOME, ".claude.json")],
    mcp_extract: (d) => fromServerMap(d?.mcpServers),
    skills: [join(HOME, ".claude/skills"), join(ROOT, ".claude/skills")],
    plugins: [() => {
      const d = readJson(join(HOME, ".claude/plugins/installed_plugins.json"));
      return Object.keys(d?.plugins || {}).map((id) => ({ name: id.split("@")[0], marketplace: id.split("@")[1] }));
    }],
    context_files: [join(HOME, ".claude/CLAUDE.md"), join(ROOT, "CLAUDE.md")],
    agents: [join(HOME, ".claude/agents")],
    chat_stores: [{ name: "sessions", path: join(HOME, ".claude/projects"), ext: ".jsonl" }],
    memory_stores: [{ name: "auto-memory", path: join(HOME, ".claude/projects") }],
    accounts: [() => {
      // Which identity is this host logged in as? Opaque ids are hashed —
      // provenance survives, identifiers never ship in the committed artifact.
      const d = readJson(join(HOME, ".claude.json"));
      const uid = d?.userID;
      if (!uid) return [];
      return [{ provider: "anthropic", account: `id:${createHash("sha256").update(String(uid)).digest("hex").slice(0, 12)}`, kind: "logged_in" }];
    }],
  },
  "claude-desktop": {
    mcp_paths: [join(HOME, "Library/Application Support/Claude/claude_desktop_config.json")],
    mcp_extract: (d) => fromServerMap(d?.mcpServers),
  },
  cursor: {
    mcp_paths: [join(HOME, ".cursor/mcp.json")],
    mcp_extract: (d) => fromServerMap(d?.mcpServers),
    skills: [join(HOME, ".cursor/skills")],
    rules_dirs: [join(HOME, ".cursor/rules"), join(ROOT, ".cursor/rules")],
    plugins: [() => {
      const d = readJson(join(HOME, ".cursor/extensions/extensions.json"));
      return (d || []).map((e) => ({ name: e?.identifier?.id, version: e?.version })).filter((p) => p.name);
    }],
  },
  windsurf: {
    mcp_paths: [join(HOME, ".codeium/windsurf/mcp_config.json")],
    mcp_extract: (d) => fromServerMap(d?.mcpServers),
    rules_dirs: [join(HOME, ".windsurf/rules"), join(ROOT, ".windsurf/rules")],
    memory_stores: [{ name: "global-rules", path: join(HOME, ".codeium/windsurf/memories") }],
  },
  opencode: {
    mcp_paths: [join(HOME, ".config/opencode/opencode.json")],
    mcp_extract: (_d, p) => fromOpencode(p).servers,
    model_providers: [() => fromOpencode(join(HOME, ".config/opencode/opencode.json")).providers],
    skills: [join(HOME, ".config/opencode/skills")],
    commands: [join(HOME, ".config/opencode/command")],
    chat_stores: [{ name: "sessions", path: join(HOME, ".local/share/opencode/storage") }],
    agents: [join(HOME, ".config/opencode/agent")],
  },
  codex: {
    mcp_paths: [join(HOME, ".codex/config.toml")],
    mcp_extract: (_d, p) => fromCodexToml(p),
    chat_stores: [{ name: "sessions", path: join(HOME, ".codex/sessions"), ext: ".jsonl" }],
    accounts: [() => {
      const d = readJson(join(HOME, ".codex/auth.json"));
      if (!d?.auth_mode) return [];
      return [{ provider: "openai", account: `mode:${d.auth_mode}`, kind: "logged_in" }];
    }],
  },
  // gh CLI is a first-class access route: its logged-in accounts ARE
  // external_account_ids (P2: provider_id + external_account_id).
  "gh-cli": {
    kind: "cli",
    accounts: [() => {
      const txt = existsSync(join(HOME, ".config/gh/hosts.yml"))
        ? readFileSync(join(HOME, ".config/gh/hosts.yml"), "utf8") : "";
      const users = [...txt.matchAll(/^        ([A-Za-z0-9-]+):\s*$/gm)].map((m) => m[1]);
      const active = txt.match(/^    user:\s*([A-Za-z0-9-]+)\s*$/m)?.[1];
      return users.map((u) => ({
        provider: "github",
        account: u,
        kind: u === active ? "active" : "logged_in",
      }));
    }],
  },
  zed: {
    mcp_paths: [join(HOME, ".config/zed/settings.json")],
    mcp_extract: (d) =>
      Object.keys(d?.context_servers || {}).map((name) => ({
        name,
        transport: "stdio",
        endpoint: "",
      })),
  },
  devin: {
    mcp_paths: [join(ROOT, ".mcp.json")],
    mcp_extract: (d) => fromServerMap(d?.servers),
    skills: [join(HOME, ".devin/skills"), join(ROOT, ".devin/skills")],
    rules_dirs: [join(HOME, ".devin/rules"), join(ROOT, ".devin/rules")],
    plugins: [() => {
      const base = join(HOME, ".local/share/devin/cli/plugins/cache");
      return listDirs(base).map((d) => {
        const m = d.match(/plugins_(.+)-[0-9a-f]{8}$/);
        return { name: m ? m[1].replace(/_/g, "/") : d };
      });
    }],
    memory_stores: [{ name: "brain", path: join(ROOT, ".devin/memory") }],
    chat_stores: [{ name: "summaries", path: join(HOME, ".local/share/devin/cli/summaries"), ext: ".md" }],
  },
  "agents-shared": {
    // ~/.agents is a shared skill root consumed by multiple hosts
    skills: [join(HOME, ".agents/skills"), join(ROOT, ".agents/skills")],
  },
  workspace: {
    // the repository itself — workflows, shared rules, canonical context
    kind: "repo",
    context_files: [join(ROOT, "AGENTS.md"), join(ROOT, "CLAUDE.md"), join(ROOT, "README.md")],
    workflows: [join(ROOT, ".github/workflows")],
    model_routing: [ROUTING_PATH],
  },
};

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
  const estate = { mcp_servers: [], skills: [], plugins: [], context_files: [], rules: [], memory_stores: [], chat_stores: [], workflows: [], agents: [], commands: [], model_providers: [], accounts: [] };

  // MCP servers
  for (const p of spec.mcp_paths || []) {
    if (!existsSync(p)) continue;
    for (const e of spec.mcp_extract(readJson(p), p) || []) {
      const id = canonicalId(e.name);
      const entry = {
        id,
        configured_as: e.name !== id ? e.name : undefined,
        transport: e.transport === "sse" ? "http" : e.transport,
        endpoint: endpointShape(e.endpoint),
        command_kind: e.command_kind,
        package: e.package,
        source: tilde(p),
      };
      estate.mcp_servers.push(entry);
      addNode("mcp_server", bindingOf(id), host, id, { configured_as: entry.configured_as, transport: entry.transport, endpoint: entry.endpoint });
      const bk = bindingOf(id);
      const b = (bindingClusters[bk] ||= { ids: new Set(), hosts: new Set(), endpoints: new Set() });
      b.ids.add(id); b.hosts.add(host);
      if (entry.endpoint) b.endpoints.add(entry.endpoint);
      if (!registryIds.has(id)) unregistered.add(id);
    }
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
  for (const fn of spec.plugins || []) {
    for (const p of fn() || []) {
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
  for (const fn of spec.model_providers || []) {
    for (const p of fn() || []) {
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

  // HostAccounts — the logged-in identity per host (P2: provider_id +
  // external_account_id). Opaque ids are hashed before they enter the graph.
  for (const fn of spec.accounts || []) {
    for (const a of fn() || []) {
      estate.accounts.push(a);
      addNode("external_account", `${a.provider}:${a.account}`, host, a.account, { kind: a.kind });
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

const snapshot = {
  generated_at: new Date().toISOString(),
  note: "Continuity Resource Graph — docs/canonical/24. Hosts keep their resources; nodes are canonical identities with per-host bindings. Chat/memory stores are indexed by count only; credentials and content never leave the host. Regenerate: node scripts/discover-host-estate.mjs --snapshot",
  hosts: hostSummary,
  nodes: nodeList,
  mcp_bindings: bindingsOut,
  unregistered_mcp_ids: [...unregistered].sort(),
};

const args = process.argv.slice(2);
if (args.includes("--snapshot")) {
  writeFileSync(SNAPSHOT_PATH, JSON.stringify(snapshot, null, 2) + "\n");
}
if (args.includes("--reports")) {
  for (const [host, e] of Object.entries(hosts)) {
    if (!e.mcp_servers?.length && !e.skills?.length) continue;
    const payload = {
      host,
      origin: "host_composed",
      mcp_servers: (e.mcp_servers || [])
        .filter((s) => s.endpoint?.startsWith("https://"))
        .map((s) => ({ name: s.id, url: s.endpoint })),
      connectors: (e.mcp_servers || []).map((s) => {
        const acct = (e.accounts || []).find((a) => a.provider === bindingOf(s.id));
        return {
          provider: bindingOf(s.id),
          id: s.id,
          status: "connected",
          transport: s.transport,
          ...(acct && !String(acct.account).startsWith("id:") && !String(acct.account).startsWith("mode:")
            ? { account_label: acct.account }
            : {}),
        };
      }),
      objects: [
        ...(e.skills || []).map((s) => ({ object_type: "skill", object_key: `skill:${s}`, name: s })),
        ...(e.plugins || []).map((p) => ({ object_type: "plugin", object_key: `plugin:${p}`, name: p })),
        ...(e.context_files || []).map((c) => ({ object_type: "context", object_key: `context:${c.name}`, name: c.name })),
        ...(e.workflows || []).map((w) => ({ object_type: "workflow", object_key: `workflow:${w}`, name: w })),
        ...(e.agents || []).map((a) => ({ object_type: "agent", object_key: `agent:${a}`, name: a })),
        ...(e.memory_stores || []).map((m) => ({ object_type: "memory_store", object_key: `memory_store:${host}:${m.name}`, name: m.name, metadata: { files: m.files } })),
        ...(e.chat_stores || []).map((c) => ({ object_type: "chat_store", object_key: `chat_store:${host}:${c.name}`, name: c.name, metadata: { files: c.files } })),
        ...(e.accounts || []).map((a) => ({ object_type: "external_account", object_key: `external_account:${a.provider}:${a.account}`, name: `${a.provider} · ${a.account}`, metadata: { kind: a.kind } })),
      ],
    };
    console.log(JSON.stringify(payload, null, 2));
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
  console.log(`  ${h.padEnd(16)} ${Object.entries(c).map(([k, v]) => `${k}:${v}`).join(" ")}`);
}
if (unregistered.size) console.log(`  unregistered: ${[...unregistered].sort().join(", ")}`);
if (args.includes("--snapshot")) console.log(`  wrote ${SNAPSHOT_PATH}`);
