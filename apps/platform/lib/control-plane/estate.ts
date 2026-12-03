import {
  PROVISIONED_CAPABILITIES,
  PROVISIONED_HOSTS,
  PROVISIONED_MCP_SERVERS,
} from "@/lib/catalog/provisioned-catalog.generated";
import { SERVICE_INVENTORY, summariseServices } from "@/lib/services/service-inventory";

/**
 * The control-plane read model.
 *
 * Every number here comes from one of two places: a committed inventory generated from this repository
 * (`service-inventory.generated.json`, `provisioned-catalog.generated.ts`), or nothing at all. There is no runtime
 * observation in this file — no service is probed, no connector is called — so each figure carries the state it can
 * actually prove, and anything unmeasured is reported as unmeasured with the contract that would fill it.
 *
 * This is deliberately a pure function over committed data: it can be unit-tested, and it cannot silently start
 * reporting health it has not read.
 */

export type FigureState = "read" | "declared" | "not-measured";

export interface Figure {
  id: string;
  label: string;
  /** Rendered figure. `null` means "not measured" and the UI prints an em dash. */
  value: number | null;
  state: FigureState;
  /** One short line under the figure: composition, period or the missing contract. */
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

export function readControlPlane(): ControlPlaneRead {
  const summary = summariseServices();
  const services = SERVICE_INVENTORY.services;

  const capabilities = PROVISIONED_CAPABILITIES;
  const byDomain = new Map<string, number>();
  for (const capability of capabilities) {
    byDomain.set(capability.domain, (byDomain.get(capability.domain) ?? 0) + 1);
  }
  const domains = [...byDomain.entries()]
    .map(([domain, count]) => ({ domain, count }))
    .sort((a, b) => b.count - a.count);

  const hosts = PROVISIONED_HOSTS;
  const mcp = PROVISIONED_MCP_SERVERS;
  const mcpStates = new Map<string, number>();
  for (const server of mcp) mcpStates.set(server.state, (mcpStates.get(server.state) ?? 0) + 1);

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
        note: `${domains.length} domains · ${capabilities.filter((c) => c.approval).length} require approval`,
      },
      {
        id: "mcp",
        label: "MCP servers",
        value: mcp.length,
        state: "declared",
        note: `${mcp.filter((s) => s.transport === "http").length} http · ${mcp.filter((s) => s.transport === "stdio").length} stdio`,
      },
      {
        id: "hosts",
        label: "AI hosts",
        value: hosts.length,
        state: "declared",
        note: `${hosts.filter((h) => h.speaksMcp).length} speak MCP · catalog, not connections`,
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

    capabilities: {
      total: capabilities.length,
      domains,
      approvable: capabilities.filter((capability) => capability.approval).length,
    },

    hosts: {
      total: hosts.length,
      speakingMcp: hosts.filter((host) => host.speaksMcp).length,
      withSkills: hosts.filter((host) => host.skills).length,
      withPlugins: hosts.filter((host) => host.plugins).length,
      withAgents: hosts.filter((host) => host.agents).length,
    },

    mcp: {
      total: mcp.length,
      http: mcp.filter((server) => server.transport === "http").length,
      stdio: mcp.filter((server) => server.transport === "stdio").length,
      states: [...mcpStates.entries()].map(([state, count]) => ({ state, count })).sort((a, b) => b.count - a.count),
    },

    unbuilt: UNBUILT,
  };
}
