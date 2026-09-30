/**
 * Host Projections System
 *
 * The platform does not own connectors. All connectors are projections from
 * host systems. This system manages multiple connected hosts and projects
 * their connectors into the platform's address space.
 *
 * Hosts can be:
 * - Vercel Marketplace
 * - Custom SpineWorkspace hosts
 * - Enterprise connector registries
 * - Third-party integration platforms
 */

export type HostType = "vercel" | "spineworkspace" | "custom" | "enterprise";

export interface ConnectorHost {
  id: string;
  name: string;
  type: HostType;
  endpoint: string;
  apiVersion: string;
  discoveryUrl: string;
  status: "active" | "inactive" | "error";
  projectionUrl: string;
}

export interface ProjectedConnector {
  id: string;
  name: string;
  logo: string;
  description: string;
  category: string;
  status: "active" | "beta" | "deprecated";
  capabilities: string[];
  hostId: string;
  hostName: string;
  origin: "host-projection";
  discoveryPath: string;
  projectionPath: string;
  externalUrl?: string;
}

export interface HostRegistry {
  hosts: ConnectorHost[];
  lastSync: Date;
  totalConnectors: number;
}

/**
 * Available host systems - these are the sources of connector projections
 */
export const CONNECTOR_HOSTS: Record<string, ConnectorHost> = {
  vercel: {
    id: "vercel-marketplace",
    name: "Vercel Marketplace",
    type: "vercel",
    endpoint: "https://api.vercel.com/v1",
    apiVersion: "v1",
    discoveryUrl: "/integrations",
    status: "active",
    projectionUrl: "/api/v1/projections/vercel",
  },
  spineworkspace: {
    id: "spineworkspace-host",
    name: "SpineWorkspace Platform",
    type: "spineworkspace",
    endpoint: "https://platform.spineworkspace.com/api",
    apiVersion: "v2",
    discoveryUrl: "/connectors/discovery",
    status: "active",
    projectionUrl: "/api/v1/projections/spineworkspace",
  },
  enterprise: {
    id: "enterprise-registry",
    name: "Enterprise Connectors",
    type: "enterprise",
    endpoint: "/api/enterprise",
    apiVersion: "v1",
    discoveryUrl: "/connectors",
    status: "active",
    projectionUrl: "/api/v1/projections/enterprise",
  },
};

/**
 * Fetch all projected connectors from a host
 */
export async function fetchHostConnectors(hostId: string): Promise<ProjectedConnector[]> {
  const host = CONNECTOR_HOSTS[hostId];
  if (!host) throw new Error(`Host not found: ${hostId}`);

  try {
    const response = await fetch(host.projectionUrl);
    if (!response.ok) throw new Error(`Host returned ${response.status}`);
    return await response.json();
  } catch (error) {
    console.error(`[v0] Failed to fetch connectors from ${host.name}:`, error);
    return [];
  }
}

/**
 * Fetch all projected connectors from all active hosts
 */
export async function fetchAllProjectedConnectors(): Promise<ProjectedConnector[]> {
  const allConnectors: ProjectedConnector[] = [];

  for (const hostId of Object.keys(CONNECTOR_HOSTS)) {
    const host = CONNECTOR_HOSTS[hostId];
    if (host.status === "active") {
      const connectors = await fetchHostConnectors(hostId);
      allConnectors.push(...connectors);
    }
  }

  return allConnectors;
}

/**
 * Get host registry with sync metadata
 */
export function getHostRegistry(): HostRegistry {
  return {
    hosts: Object.values(CONNECTOR_HOSTS),
    lastSync: new Date(),
    totalConnectors: 0, // Updated during fetch
  };
}

/**
 * Verify host is reachable
 */
export async function verifyHostConnection(hostId: string): Promise<boolean> {
  const host = CONNECTOR_HOSTS[hostId];
  if (!host) return false;

  try {
    const response = await fetch(host.projectionUrl, { method: "HEAD" });
    return response.ok;
  } catch {
    return false;
  }
}
