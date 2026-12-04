import snapshot from "./integration-inventory.generated.json";

/**
 * Integration inventory read model.
 *
 * The Integration Manager already covers *verified authorizations*. What it has never shown is the curated catalog
 * underneath: what Spine is prepared to integrate, and how far each entry has actually got. This model reads the
 * committed snapshot written by `scripts/integrations/build-integration-inventory.mjs`, so the screen cannot drift from
 * `config/connectors/catalog-curation.json` and cannot claim a connection that no one has made.
 *
 * The honest headline is uncomfortable and therefore worth putting first: 191 connectors are curated and **zero**
 * are connected. The catalog itself records `not_connected` for every entry, and no contract exists that could say
 * otherwise — connection state is `not measured`, not `connected` and not `failed`.
 */

export type FigureState = "read" | "declared" | "not-measured";

export interface Figure {
  id: string;
  label: string;
  value: number | null;
  state: FigureState;
  note: string;
}

export interface CatalogRow {
  id: string;
  name: string;
  meta: string;
  tags: string[];
  status: string | null;
  vetting: string | null;
}

export interface IntegrationRead {
  kpis: Figure[];
  connectors: CatalogRow[];
  connectorCount: number;
  categories: { category: string; count: number }[];
  mcpServers: CatalogRow[];
  aiHosts: { name: string; status: string | null }[];
  hosts: { id: string; name: string; vendor: string | null; category: string | null; lifecycle: string | null }[];
  hostCount: number;
  adapters: { id: string; kind: string | null; auth: string | null; secrets: number; mcpPaths: number }[];
  sources: { curatedAt: string | null; connectorCatalogVersion: number | null; hostRegistryVersion: string | null };
  unbuilt: { path: string; why: string }[];
}

const UNBUILT = [
  {
    path: "GET /api/v1/integrations/connections",
    why: "Per-connection authorization state, consent model and per-team grants. Without it a connector is described, never connected.",
  },
  {
    path: "GET /api/v1/integrations/sync",
    why: "Last successful read, object counts and lag per connection. The Synchronization tab has nothing to render.",
  },
  {
    path: "POST /api/v1/integrations/connections/:id/authorize",
    why: "The action the Connect button would call. Buttons stay disabled until it exists.",
  },
];

function counts(source: Record<string, number>): { category: string; count: number }[] {
  return Object.entries(source)
    .map(([category, count]) => ({ category, count }))
    .sort((a, b) => b.count - a.count);
}

export function readIntegrations(): IntegrationRead {
  const connectors: CatalogRow[] = snapshot.connectors.map((connector) => ({
    id: connector.id,
    name: connector.name,
    meta: connector.category ?? "uncategorised",
    tags: connector.departments.slice(0, 3),
    status: connector.status,
    vetting: connector.vetting,
  }));

  return {
    kpis: [
      {
        id: "connectors",
        label: "Curated connectors",
        value: snapshot.counts.connectors,
        state: "declared",
        note: `${snapshot.connectorVetting.listed ?? 0} listed · ${snapshot.connectorVetting["to-review"] ?? 0} to review`,
      },
      {
        id: "connected",
        label: "Connected",
        value: null,
        state: "not-measured",
        note: "catalog records not_connected for all; no connection API exists",
      },
      {
        id: "mcp",
        label: "MCP servers",
        value: snapshot.counts.mcpServers,
        state: "declared",
        note: `${snapshot.mcpServers.filter((server) => server.linkedConnector).length} linked to a connector`,
      },
      {
        id: "hosts",
        label: "AI hosts",
        value: snapshot.counts.aiHosts,
        state: "declared",
        note: `${snapshot.aiHostStatus.not_connected ?? snapshot.counts.aiHosts} not connected`,
      },
      {
        id: "adapters",
        label: "Host adapters",
        value: snapshot.counts.hostAdapters,
        state: "declared",
        note: `${snapshot.counts.hostAdapters} declarative discovery profiles`,
      },
      {
        id: "registry",
        label: "Registry hosts",
        value: snapshot.counts.registryHosts,
        state: "declared",
        note: "level 1 discovery — the product exists, nothing more",
      },
    ],

    connectors,
    connectorCount: snapshot.counts.connectors,
    categories: counts(snapshot.connectorCategories),

    mcpServers: snapshot.mcpServers.map((server) => ({
      id: server.id,
      name: server.name,
      meta: server.linkedConnector ? `linked: ${server.linkedConnector}` : "standalone",
      tags: [],
      status: server.status,
      vetting: server.vetting,
    })),

    aiHosts: snapshot.aiHosts.map((host) => ({ name: host.name, status: host.status })),

    hosts: snapshot.hosts.map((host) => ({
      id: host.id,
      name: host.name,
      vendor: host.vendor,
      category: host.category,
      lifecycle: host.lifecycle,
    })),
    hostCount: snapshot.counts.registryHosts,

    adapters: snapshot.hostAdapters.map((adapter) => ({
      id: adapter.id,
      kind: adapter.kind,
      auth: adapter.auth,
      secrets: adapter.requiredSecrets.length,
      mcpPaths: adapter.mcpPaths,
    })),

    sources: {
      curatedAt: snapshot.curatedAt,
      connectorCatalogVersion: snapshot.generatedFrom.connectorCatalogVersion,
      hostRegistryVersion: snapshot.generatedFrom.hostRegistryVersion,
    },

    unbuilt: UNBUILT,
  };
}
