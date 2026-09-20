#!/usr/bin/env node
/**
 * discover-host-mcps.mjs — host environment MCP discovery.
 *
 * The Connected Ecosystem rule: connections stay with their owning hosts.
 * We do not connect anything here — we DISCOVER what each host (Devin,
 * Claude Code/Desktop, Cursor, Windsurf, OpenCode, Codex, Zed, Perplexity…)
 * already has configured, normalize ids, cluster by binding key, and emit:
 *
 *   --snapshot   writes config/capabilities/host-discovery.json (committed
 *                evidence: which hosts hold which MCP surfaces today)
 *   --reports    prints one host-report payload per host, ready to POST to
 *                POST /api/v1/integrations/host-report (or to feed the MCP
 *                report_connected_connectors tool)
 *   (default)    human-readable summary only
 *
 * Credentials are NEVER read: only server id, transport, endpoint origin +
 * path shape, and command kind are captured. Env blocks, headers, tokens and
 * arguments are dropped entirely.
 */
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { homedir } from "node:os";
import { join, resolve } from "node:path";

const ROOT = resolve(new URL("..", import.meta.url).pathname);
const REGISTRY_PATH = join(ROOT, "config/capabilities/mcp-global.json");
const SNAPSHOT_PATH = join(ROOT, "config/capabilities/host-discovery.json");

// ── Host sources ────────────────────────────────────────────────────────────
// Each adapter extracts { name, transport, endpoint, command_kind, pkg }.
const HOME = homedir();

function readJson(path) {
  try {
    return JSON.parse(readFileSync(path, "utf8"));
  } catch {
    return null;
  }
}

function classifyCommand(command) {
  const str = Array.isArray(command) ? command.join(" ") : String(command || "");
  const pkg = str.match(/(@[a-z0-9._/-]+|[a-z0-9._-]+-mcp[a-z0-9._-]*|server-[a-z0-9-]+)/i)?.[0];
  const kind = str.match(/\b(npx|uvx|uv|docker|node|python3?|deno|bun)\b/)?.[1] ||
    (str ? "binary" : undefined);
  return { command_kind: kind, package: pkg };
}

function fromServerMap(obj) {
  // Generic { mcpServers: { name: {command|url|serverUrl|endpoint} } }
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
  return out;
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
    if (name.includes(".")) continue; // skip .env / .http_headers subtables
    const body = m[2];
    const url = body.match(/url\s*=\s*"([^"]+)"/)?.[1] || "";
    const command = body.match(/command\s*=\s*"([^"]+)"/)?.[1] || "";
    out.push({
      name,
      transport: url ? "http" : "stdio",
      endpoint: url,
      ...classifyCommand(command),
    });
  }
  return out;
}

const HOST_SOURCES = [
  {
    host: "claude-code",
    paths: [join(HOME, ".claude.json")],
    extract: (d) => fromServerMap(d?.mcpServers),
  },
  {
    host: "claude-desktop",
    paths: [join(HOME, "Library/Application Support/Claude/claude_desktop_config.json")],
    extract: (d) => fromServerMap(d?.mcpServers),
  },
  {
    host: "cursor",
    paths: [join(HOME, ".cursor/mcp.json")],
    extract: (d) => fromServerMap(d?.mcpServers),
  },
  {
    host: "windsurf",
    paths: [join(HOME, ".codeium/windsurf/mcp_config.json")],
    extract: (d) => fromServerMap(d?.mcpServers),
  },
  {
    host: "opencode",
    paths: [join(HOME, ".config/opencode/opencode.json")],
    extract: (_d, path) => fromOpencode(path),
  },
  {
    host: "codex",
    paths: [join(HOME, ".codex/config.toml")],
    extract: (_d, path) => fromCodexToml(path),
  },
  {
    host: "zed",
    paths: [join(HOME, ".config/zed/settings.json")],
    extract: (d) =>
      Object.keys(d?.context_servers || {}).map((name) => ({
        name,
        transport: "stdio",
        endpoint: "",
      })),
  },
  {
    host: "devin",
    paths: [join(ROOT, ".mcp.json")],
    extract: (d) => fromServerMap(d?.servers),
  },
];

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
    return u.origin + path; // query/fragment dropped — can carry keys
  } catch {
    return "";
  }
}

// ── Alias + binding normalization ───────────────────────────────────────────
// Registry is the authority; aliases collapse host-side id drift
// (Perplexity vs perplexity, neon vs mcp-server-neon, …) to the canonical id.
function loadRegistry() {
  const d = readJson(REGISTRY_PATH);
  const servers = Array.isArray(d?.servers) ? d.servers : Object.values(d?.servers || {});
  const byId = new Map();
  const aliasToId = new Map();
  for (const s of servers) {
    const id = s.id;
    byId.set(id, s);
    aliasToId.set(id.toLowerCase(), id);
    for (const a of s.known_aliases || []) aliasToId.set(String(a).toLowerCase(), id);
  }
  return { servers, byId, aliasToId };
}

function canonicalId(name, aliasToId) {
  return aliasToId.get(String(name).toLowerCase()) || name;
}

// ── Main ────────────────────────────────────────────────────────────────────
const args = process.argv.slice(2);
const doSnapshot = args.includes("--snapshot");
const doReports = args.includes("--reports");

const { servers: registry, aliasToId } = loadRegistry();
const registryIds = new Set(registry.map((s) => s.id));
const bindingOf = (id) => registry.find((s) => s.id === id)?.binding_key || id;

const hosts = {};
const unregistered = new Set();

for (const src of HOST_SOURCES) {
  const found = [];
  for (const p of src.paths) {
    if (!existsSync(p)) continue;
    const entries = src.extract(readJson(p), p) || [];
    for (const e of entries) {
      found.push({
        id: canonicalId(e.name, aliasToId),
        configured_as: e.name !== canonicalId(e.name, aliasToId) ? e.name : undefined,
        transport: e.transport === "sse" ? "http" : e.transport,
        endpoint: endpointShape(e.endpoint),
        command_kind: e.command_kind,
        package: e.package,
        source: p.replace(HOME, "~"),
      });
    }
  }
  if (found.length) hosts[src.host] = found;
}

// Binding clusters: binding_key → { hosts, ids }
const bindings = {};
for (const [host, servers] of Object.entries(hosts)) {
  for (const s of servers) {
    const bk = bindingOf(s.id);
    const b = (bindings[bk] ||= { binding_key: bk, ids: new Set(), hosts: new Set(), endpoints: new Set() });
    b.ids.add(s.id);
    b.hosts.add(host);
    if (s.endpoint) b.endpoints.add(s.endpoint);
    if (!registryIds.has(s.id)) unregistered.add(s.id);
  }
}
const bindingsOut = Object.fromEntries(
  Object.entries(bindings)
    .map(([k, v]) => [
      k,
      {
        ids: [...v.ids].sort(),
        hosts: [...v.hosts].sort(),
        endpoints: [...v.endpoints].sort(),
      },
    ])
    .sort((a, b) => b[1].hosts.length - a[1].hosts.length)
);

const snapshot = {
  generated_at: new Date().toISOString(),
  note: "Discovery-first evidence: which hosts hold which MCP surfaces. Connections stay with their owning host; this snapshot never carries credentials. Regenerate: node scripts/discover-host-mcps.mjs --snapshot",
  hosts: Object.fromEntries(
    Object.entries(hosts).map(([h, sv]) => [h, sv.map((s) => s.id).sort()])
  ),
  detail: hosts,
  bindings: bindingsOut,
  unregistered_ids: [...unregistered].sort(),
};

if (doSnapshot) {
  writeFileSync(SNAPSHOT_PATH, JSON.stringify(snapshot, null, 2) + "\n");
}

if (doReports) {
  for (const [host, servers] of Object.entries(hosts)) {
    const payload = {
      host,
      origin: "host_composed",
      mcp_servers: servers
        .filter((s) => s.endpoint.startsWith("https://"))
        .map((s) => ({ name: s.id, url: s.endpoint })),
      connectors: servers.map((s) => ({
        provider: bindingOf(s.id),
        id: s.id,
        status: "connected",
        transport: s.transport,
      })),
    };
    console.log(JSON.stringify(payload, null, 2));
  }
}

// Summary
const total = Object.values(hosts).reduce((n, s) => n + s.length, 0);
console.log(
  `discover-host-mcps: ${Object.keys(hosts).length} hosts, ${total} configured server entries, ` +
    `${Object.keys(bindingsOut).length} binding keys, ${unregistered.size} unregistered`
);
for (const [h, sv] of Object.entries(hosts)) console.log(`  ${h.padEnd(16)} ${sv.length}`);
if (unregistered.size)
  console.log(`  unregistered: ${[...unregistered].sort().join(", ")}`);
if (doSnapshot) console.log(`  wrote ${SNAPSHOT_PATH}`);
