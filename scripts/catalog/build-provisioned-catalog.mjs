#!/usr/bin/env node
/**
 * Builds the Platform's provisioned catalog: what exists and how it connects.
 *
 * The catalog is versioned product data, shipped with each release, so a Platform page never
 * renders empty because a runtime call failed. Connection state stays a runtime overlay from
 * the Gateway. Inputs are the canonical registries; the output keeps only fields that are safe
 * to show a signed-in user. It drops endpoints, headers, auth and secret references, commands,
 * environment, local config paths and free-text notes.
 *
 *   node scripts/catalog/build-provisioned-catalog.mjs          # write
 *   node scripts/catalog/build-provisioned-catalog.mjs --check  # fail if stale
 */
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
export const OUTPUT = "apps/platform/lib/catalog/provisioned-catalog.generated.ts";
export const SOURCES = Object.freeze({
  mcpRegistry: "config/capabilities/mcp-global.json",
  hosts: "config/hosts/host-adapters.json",
  capabilities: "config/capabilities/capability-registry.json",
  composio: "infrastructure/config/connectors/composio-provisioning.json",
});

/** Composio publishes each toolkit's mark here (the toolkit API's meta.logo). */
export const COMPOSIO_LOGO_CDN = "https://logos.composio.dev/api";
/** Simple Icons, pinned as in the design system's app-logo foundation. */
export const SIMPLE_ICONS_CDN = "https://cdn.jsdelivr.net/npm/simple-icons@15.22.0/icons";

/** Each AI host's mark: a Composio toolkit where one exists, else its Simple Icons slug. */
const HOST_MARKS = {
  cursor: ["composio", "cursor"], codex: ["composio", "openai"], "openai-chatgpt": ["composio", "openai"],
  perplexity: ["composio", "perplexityai"], gemini: ["composio", "gemini"], "google-gemini": ["composio", "gemini"],
  antigravity: ["composio", "gemini"], jules: ["composio", "gemini"], grok: ["composio", "grok"], "gh-cli": ["composio", "github"],
  "claude-code": ["simple", "claude"], "claude-desktop": ["simple", "claude"], windsurf: ["simple", "windsurf"],
  zed: ["simple", "zedindustries"], kiro: ["simple", "kiro"], devin: ["simple", "devin"], opencode: ["simple", "opencode"],
  lovable: ["simple", "lovable"],
};
const mark = ([cdn, slug]) => (cdn === "composio" ? `${COMPOSIO_LOGO_CDN}/${slug}` : `${SIMPLE_ICONS_CDN}/${slug}.svg`);

/** Configuration roots in host-adapters.json that are not hosts a person uses. */
const NON_HOST_KINDS = new Set(["shared-root", "repo"]);

const WORDS = {
  ai: "AI", api: "API", aws: "AWS", cli: "CLI", crm: "CRM", db: "DB", gh: "GitHub", github: "GitHub",
  gitlab: "GitLab", hubspot: "HubSpot", iw: "IW", linkedin: "LinkedIn", llm: "LLM", mcp: "MCP",
  openai: "OpenAI", opencode: "OpenCode", postgres: "Postgres", sql: "SQL", ui: "UI", url: "URL",
  youtube: "YouTube", chatgpt: "ChatGPT", devops: "DevOps", jira: "Jira", posthog: "PostHog",
  sendgrid: "SendGrid", clickup: "ClickUp", paypal: "PayPal", quickbooks: "QuickBooks",
  bigquery: "BigQuery", huggingface: "Hugging Face", supabase: "Supabase", neon: "Neon",
};

export function displayName(id) {
  return id
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .split(/[-_.\s]+/)
    .filter(Boolean)
    .map((part) => WORDS[part.toLowerCase()] ?? part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

const list = (value) => (Array.isArray(value) ? value.filter((item) => typeof item === "string") : []);
const sha256 = (text) => createHash("sha256").update(text).digest("hex");

export function buildProvisionedCatalog(read = (path) => readFileSync(resolve(ROOT, path), "utf8")) {
  const raw = Object.fromEntries(Object.entries(SOURCES).map(([key, path]) => [key, read(path)]));
  const registry = JSON.parse(raw.mcpRegistry);
  const hostsFile = JSON.parse(raw.hosts);
  const capabilityFile = JSON.parse(raw.capabilities);
  const composio = JSON.parse(raw.composio);

  const toolkitSlugs = new Set((composio.toolkits ?? []).map((toolkit) => toolkit.slug));
  const markFor = (key) => {
    const slug = key.replace(/-/g, "_");
    if (toolkitSlugs.has(key)) return `${COMPOSIO_LOGO_CDN}/${key}`;
    if (toolkitSlugs.has(slug)) return `${COMPOSIO_LOGO_CDN}/${slug}`;
    return `${SIMPLE_ICONS_CDN}/${key.split(/[-_]/)[0].toLowerCase()}.svg`;
  };
  const servers = registry.servers
    .map((server) => ({
      id: server.id,
      name: displayName(server.id),
      bindingKey: typeof server.binding_key === "string" ? server.binding_key : server.id,
      logo: markFor(typeof server.binding_key === "string" ? server.binding_key : server.id),
      transport: server.transport === "stdio" ? "stdio" : "http",
      ownerPlane: String(server.owner_plane ?? "unassigned"),
      state: String(server.state ?? "registered"),
      activation: String(server.activation ?? "dormant"),
      global: server.exposed_globally === true,
      discoverable: server.discoverable === true,
      capabilities: list(server.capabilities).sort(),
      connectedHosts: list(server.connected_hosts).sort(),
    }))
    .sort((a, b) => a.id.localeCompare(b.id));

  const adapters = Array.isArray(hostsFile.adapters) ? hostsFile.adapters : Object.values(hostsFile.adapters);
  const hosts = adapters
    .filter((adapter) => !NON_HOST_KINDS.has(adapter.kind))
    .map((adapter) => ({
      id: adapter.id,
      name: typeof adapter.name === "string" ? adapter.name : displayName(adapter.id),
      kind: String(adapter.kind),
      family: typeof adapter.host_family === "string" ? adapter.host_family : adapter.id,
      logo: mark(HOST_MARKS[adapter.id] ?? ["simple", adapter.id.replace(/[^a-z0-9]/g, "")]),
      speaksMcp: Boolean(adapter.mcp),
      skills: Boolean(adapter.skills),
      plugins: Boolean(adapter.plugins),
      agents: Boolean(adapter.agents),
      mcpServers: servers.filter((server) => server.connectedHosts.includes(adapter.id)).length,
    }))
    .sort((a, b) => b.mcpServers - a.mcpServers || a.name.localeCompare(b.name));

  const capabilities = capabilityFile.semantic_capabilities
    .map((capability) => ({
      id: capability.id,
      domain: capability.domain,
      name: capability.name,
      effect: String(capability.default_policy?.effect_class ?? "read"),
      risk: String(capability.default_policy?.risk_class ?? "low"),
      approval: capability.default_policy?.requires_approval === true,
      keywords: list(capability.discovery_keywords).slice(0, 8),
      routes: (Array.isArray(capability.candidate_routes) ? capability.candidate_routes : [])
        .map((route) => ({
          kind: String(route.route_kind ?? "unknown"),
          source: String(route.source_kind ?? "unknown"),
          integration: String(route.integration_id ?? ""),
        }))
        .filter((route) => route.integration),
    }))
    .sort((a, b) => a.domain.localeCompare(b.domain) || a.id.localeCompare(b.id));

  const appRoutes = Object.fromEntries(
    (composio.catalog?.mapped ?? [])
      .filter((entry) => typeof entry.catalogId === "string" && typeof entry.toolkit === "string")
      .map((entry) => [entry.catalogId, { composio: entry.toolkit, tier: entry.tier === "managed" ? "managed" : "user-credential" }])
      .sort(([a], [b]) => a.localeCompare(b))
  );

  const sources = Object.fromEntries(Object.entries(SOURCES).map(([key, path]) => [key, { path, sha256: sha256(raw[key]) }]));
  return { sources, servers, hosts, capabilities, appRoutes };
}

const rows = (items) => items.map((item) => `  ${JSON.stringify(item)},`).join("\n");

export function renderProvisionedCatalog(catalog) {
  return `// Generated by scripts/catalog/build-provisioned-catalog.mjs. Do not edit.
// Regenerate after changing a source registry; the parity test fails when this file is stale.
/* eslint-disable */

export interface ProvisionedMcpServer {
  id: string;
  name: string;
  /** The app or connector this server serves, when it matches a catalog id. */
  bindingKey: string;
  /** Public CDN mark: Composio's toolkit logo, else Simple Icons. */
  logo: string;
  transport: "http" | "stdio";
  ownerPlane: string;
  state: string;
  activation: string;
  global: boolean;
  discoverable: boolean;
  capabilities: string[];
  /** Hosts that already hold this connection. The host owns it; Spine records it. */
  connectedHosts: string[];
}

export interface ProvisionedHost {
  id: string;
  name: string;
  kind: string;
  family: string;
  logo: string;
  speaksMcp: boolean;
  skills: boolean;
  plugins: boolean;
  agents: boolean;
  /** Registry MCP servers this host is recorded as connected to. */
  mcpServers: number;
}

export interface ProvisionedCapability {
  id: string;
  domain: string;
  name: string;
  effect: string;
  risk: string;
  approval: boolean;
  keywords: string[];
  routes: { kind: string; source: string; integration: string }[];
}

export interface ProvisionedAppRoute {
  composio: string;
  tier: "managed" | "user-credential";
}

export const PROVISIONED_CATALOG_SOURCES = ${JSON.stringify(catalog.sources, null, 2)} as const;

export const PROVISIONED_MCP_SERVERS: readonly ProvisionedMcpServer[] = [
${rows(catalog.servers)}
];

export const PROVISIONED_HOSTS: readonly ProvisionedHost[] = [
${rows(catalog.hosts)}
];

export const PROVISIONED_CAPABILITIES: readonly ProvisionedCapability[] = [
${rows(catalog.capabilities)}
];

/** Canonical connector id → its Composio toolkit, for a person's own connection. */
export const PROVISIONED_APP_ROUTES: Readonly<Record<string, ProvisionedAppRoute>> = ${JSON.stringify(catalog.appRoutes, null, 2)};
`;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const text = renderProvisionedCatalog(buildProvisionedCatalog());
  const target = resolve(ROOT, OUTPUT);
  if (process.argv.includes("--check")) {
    let current = "";
    try { current = readFileSync(target, "utf8"); } catch { /* missing */ }
    if (current !== text) {
      console.error(`${OUTPUT} is stale. Run: node scripts/catalog/build-provisioned-catalog.mjs`);
      process.exit(1);
    }
    console.log(`${OUTPUT} is current.`);
  } else {
    writeFileSync(target, text);
    const catalog = buildProvisionedCatalog();
    console.log(JSON.stringify({ output: OUTPUT, mcpServers: catalog.servers.length, hosts: catalog.hosts.length, capabilities: catalog.capabilities.length, appRoutes: Object.keys(catalog.appRoutes).length }));
  }
}
