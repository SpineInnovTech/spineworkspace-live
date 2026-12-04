#!/usr/bin/env node
/**
 * Build the Integration Manager's inventory snapshot.
 *
 * Inputs are the repository's own curation files — the connector catalog (per ADR-2026-11-25-02), the AI host registry
 * and the host adapter registry. Output is a trimmed snapshot the console imports, the same pattern as
 * `scripts/services/build-service-inventory.mjs`: the screen reads a committed artefact, so it cannot drift from the
 * configuration it describes and it cannot silently start reporting a connection it has not observed.
 *
 *   node scripts/integrations/build-integration-inventory.mjs
 *
 * Nothing here is a runtime observation. `status` and `vetting` come from the curation file; `lifecycle` comes from the
 * host registry, where level 1 means "the product exists", never "it connects".
 */

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const repo = resolve(here, "../..");

const read = (path) => JSON.parse(readFileSync(join(repo, path), "utf8"));

const catalog = read("config/connectors/catalog-curation.json");
const hostRegistry = read("config/hosts/registry.json");
const adapters = read("config/hosts/host-adapters.json");

const str = (value) => (typeof value === "string" && value.length > 0 ? value : null);
const list = (value) => (Array.isArray(value) ? value.filter((item) => typeof item === "string") : []);

const connectors = (catalog.connectors ?? []).map((connector) => ({
  id: connector.id,
  name: connector.name ?? connector.id,
  category: str(connector.category),
  departments: list(connector.departments),
  domains: list(connector.domains),
  status: str(connector.status),
  vetting: str(connector.vetting),
  placement: str(connector.placement),
}));

const mcpServers = (catalog.mcpServers ?? []).map((server) => ({
  id: server.id,
  name: server.name ?? server.id,
  status: str(server.status),
  vetting: str(server.vetting),
  linkedConnector: str(server.linkedConnector),
}));

const aiHosts = (catalog.aiHosts ?? []).map((host) => ({
  name: host.name ?? host.id,
  status: str(host.status),
  placement: str(host.placement),
}));

const hosts = (hostRegistry.hosts ?? []).map((host) => ({
  id: host.id,
  name: host.name ?? host.id,
  vendor: str(host.vendor),
  category: str(host.category),
  lifecycle: str(host.lifecycle),
  evidenceLevel: typeof host.evidenceLevel === "number" ? host.evidenceLevel : null,
  capabilities: host.capabilities ?? {},
}));

const hostAdapters = (adapters.adapters ?? []).map((adapter) => ({
  id: adapter.id,
  kind: str(adapter.kind),
  hostFamily: str(adapter.host_family),
  auth: str(adapter.auth),
  requiredSecrets: list(adapter.requiredSecretRefs),
  mcpPaths: Array.isArray(adapter.mcp?.paths) ? adapter.mcp.paths.length : 0,
}));

const countBy = (items, pick) => {
  const out = {};
  for (const item of items) {
    const key = pick(item) ?? "unknown";
    out[key] = (out[key] ?? 0) + 1;
  }
  return Object.fromEntries(Object.entries(out).sort((a, b) => b[1] - a[1]));
};

const snapshot = {
  schema: "spineworkspace.integration-inventory.v1",
  source: "config/connectors/catalog-curation.json + config/hosts/{registry,host-adapters}.json",
  curatedAt: str(catalog.curatedAt),
  generatedFrom: {
    connectorCatalogVersion: catalog.version ?? null,
    composioToolkitsGeneratedAt: str(catalog.composioToolkitsGeneratedAt),
    hostRegistryVersion: str(hostRegistry.version),
    hostAdapterVersion: adapters.version ?? null,
  },
  counts: {
    connectors: connectors.length,
    mcpServers: mcpServers.length,
    aiHosts: aiHosts.length,
    registryHosts: hosts.length,
    hostAdapters: hostAdapters.length,
    internalEngineering: Array.isArray(catalog.internalEngineering) ? catalog.internalEngineering.length : 0,
    excluded: Array.isArray(catalog.excluded) ? catalog.excluded.length : 0,
  },
  connectorStatus: countBy(connectors, (connector) => connector.status),
  connectorVetting: countBy(connectors, (connector) => connector.vetting),
  connectorCategories: countBy(connectors, (connector) => connector.category),
  hostLifecycle: countBy(hosts, (host) => host.lifecycle),
  adapterKinds: countBy(hostAdapters, (adapter) => adapter.kind),
  mcpServerStatus: countBy(mcpServers, (server) => server.status),
  aiHostStatus: countBy(aiHosts, (host) => host.status),
  connectors,
  mcpServers,
  aiHosts,
  hosts,
  hostAdapters,
};

const target = join(repo, "apps/platform/lib/integrations/integration-inventory.generated.json");
mkdirSync(dirname(target), { recursive: true });
writeFileSync(target, `${JSON.stringify(snapshot, null, 2)}\n`);

console.log(
  `wrote ${target}\n  connectors ${snapshot.counts.connectors} · mcp ${snapshot.counts.mcpServers} · ` +
    `ai hosts ${snapshot.counts.aiHosts} · registry hosts ${snapshot.counts.registryHosts} · adapters ${snapshot.counts.hostAdapters}`
);
