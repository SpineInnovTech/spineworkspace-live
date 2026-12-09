/**
 * The control-plane read model — headless.
 *
 * This module knows nothing about Next.js, React, routing, sessions or any particular console. It takes the committed
 * inventories a caller has read and returns the facts those inventories support. Three consequences follow, and all
 * three are the point:
 *
 *   1. **Any client can render it.** The Platform Console, Admin, and an externally built console consume the same
 *      function and therefore cannot disagree about the estate.
 *   2. **Nothing is observed here.** No service is probed and no connector is called. A figure carries the state it can
 *      prove, and what cannot be measured is reported as `not-measured` with the contract that would fill it.
 *   3. **It is testable without a host.** The tests below feed fixtures, not a framework.
 */

export type FigureState = "read" | "declared" | "not-measured";

export interface Figure {
  id: string;
  label: string;
  /** Rendered figure. `null` means "not measured", and a renderer must print an em dash rather than a zero. */
  value: number | null;
  state: FigureState;
  /** One short line under the figure: composition, period, or the missing contract. */
  note: string;
}

export interface EstateRung {
  id: "declared" | "discovered" | "deployed" | "bound" | "authenticated" | "executable" | "verified";
  label: string;
  count: number | null;
  note: string;
}

export interface PanelRow {
  id: string;
  name: string;
  /** Mono sub-line: a config path, an id, or a count. */
  meta: string;
  values: string[];
  state: FigureState;
}

export interface ControlPlaneRead {
  kpis: Figure[];
  rungs: EstateRung[];
  services: PanelRow[];
  capabilities: { total: number; domains: { domain: string; count: number }[]; approvable: number };
  hosts: { total: number; speakingMcp: number; withSkills: number; withPlugins: number; withAgents: number };
  mcp: { total: number; http: number; stdio: number; states: { state: string; count: number }[] };
  unbuilt: { path: string; why: string }[];
}

/** The subset of a service-inventory entry the read model depends on. Structurally typed so callers keep their own file shape. */
export interface ServiceRecord {
  id: string;
  worker: string;
  config: string;
  environments: readonly string[];
  bindings: { total: number; service: number };
  releaseUnit: boolean;
}

export interface ServiceSummary {
  total: number;
  releaseUnits: number;
  outsideRelease: number;
}

export interface CapabilityRecord {
  domain: string;
  /** Truthy means "this capability requires an approval"; the concrete shape belongs to the caller. */
  approval?: unknown;
}

export interface HostRecord {
  speaksMcp?: unknown;
  skills?: unknown;
  plugins?: unknown;
  agents?: unknown;
}

export interface McpServerRecord {
  state: string;
  transport: string;
}

export interface ControlPlaneInput {
  services: readonly ServiceRecord[];
  summary: ServiceSummary;
  capabilities: readonly CapabilityRecord[];
  hosts: readonly HostRecord[];
  mcpServers: readonly McpServerRecord[];
}

const UNBUILT = [
  {
    path: "GET /api/v1/operations/services",
    why: "Worker health, deployed version and last deploy time. Without it every service below is declared, not observed.",
  },
  {
    path: "GET /api/v1/operations/connectors",
    why: "Per-connection sync state, error rate and last successful read.",
  },
  {
    path: "POST /api/v1/operations/approvals",
    why: "Pending approvals by risk. The console shows the queue only once the Gateway serves it.",
  },
];

export function readControlPlane(input: ControlPlaneInput): ControlPlaneRead {
  const { services, summary, capabilities, hosts, mcpServers: mcp } = input;

  const byDomain = new Map<string, number>();
  for (const capability of capabilities) {
    byDomain.set(capability.domain, (byDomain.get(capability.domain) ?? 0) + 1);
  }
  const domains = [...byDomain.entries()]
    .map(([domain, count]) => ({ domain, count }))
    .sort((a, b) => b.count - a.count || a.domain.localeCompare(b.domain));

  const mcpStates = new Map<string, number>();
  for (const server of mcp) mcpStates.set(server.state, (mcpStates.get(server.state) ?? 0) + 1);

  const httpMcp = mcp.filter((server) => server.transport === "http").length;
  const stdioMcp = mcp.filter((server) => server.transport === "stdio").length;
  const approvable = capabilities.filter((capability) => Boolean(capability.approval)).length;

  return {
    kpis: [
      {
        id: "services",
        label: "Services",
        value: summary.total,
        state: "declared",
        note: `${summary.releaseUnits} release units · ${summary.outsideRelease} outside the pipeline`,
      },
      {
        id: "capabilities",
        label: "Capabilities",
        value: capabilities.length,
        state: "declared",
        note: `${domains.length} domains · ${approvable} require approval`,
      },
      {
        id: "mcp",
        label: "MCP servers",
        value: mcp.length,
        state: "declared",
        note: `${httpMcp} http · ${stdioMcp} stdio`,
      },
      {
        id: "hosts",
        label: "AI hosts",
        value: hosts.length,
        state: "declared",
        note: `${hosts.filter((host) => Boolean(host.speaksMcp)).length} speak MCP · catalog, not connections`,
      },
      {
        id: "runtime",
        label: "Runtime observed",
        value: null,
        state: "not-measured",
        note: "needs GET /api/v1/operations/services",
      },
      {
        id: "approvals",
        label: "Pending approvals",
        value: null,
        state: "not-measured",
        note: "needs POST /api/v1/operations/approvals",
      },
    ],

    rungs: [
      { id: "declared", label: "Declared", count: summary.total, note: "present in wrangler.toml" },
      {
        id: "discovered",
        label: "Discovered",
        count: services.filter((service) => Boolean(service.config)).length,
        note: "config parsed",
      },
      {
        id: "deployed",
        label: "Deployed",
        count: services.filter((service) => service.environments.length > 0).length,
        note: "declares an environment",
      },
      {
        id: "bound",
        label: "Bound",
        count: services.filter((service) => service.bindings.service > 0).length,
        note: "declares service bindings",
      },
      { id: "authenticated", label: "Authenticated", count: null, note: "no actor read on services" },
      { id: "executable", label: "Executable", count: null, note: "no management API" },
      { id: "verified", label: "Verified", count: null, note: "no health observation" },
    ],

    services: services.map((service) => ({
      id: service.id,
      name: service.worker,
      meta: service.config,
      values: [
        service.environments.length ? service.environments.join(" · ") : "none declared",
        `${service.bindings.total} bindings`,
        service.releaseUnit ? "release unit" : "outside pipeline",
      ],
      state: "declared",
    })),

    capabilities: { total: capabilities.length, domains, approvable },

    hosts: {
      total: hosts.length,
      speakingMcp: hosts.filter((host) => Boolean(host.speaksMcp)).length,
      withSkills: hosts.filter((host) => Boolean(host.skills)).length,
      withPlugins: hosts.filter((host) => Boolean(host.plugins)).length,
      withAgents: hosts.filter((host) => Boolean(host.agents)).length,
    },

    mcp: {
      total: mcp.length,
      http: httpMcp,
      stdio: stdioMcp,
      states: [...mcpStates.entries()].map(([state, count]) => ({ state, count })).sort((a, b) => b.count - a.count),
    },

    unbuilt: UNBUILT,
  };
}
