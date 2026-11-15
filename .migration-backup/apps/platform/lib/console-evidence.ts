import type {
  ConnectedEcosystemResponse,
  ConnectedEcosystemRouteEvidence,
} from "@spineworkspace/contracts";

export interface McpServer {
  id: string;
  name: string;
  url: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}
export type EcosystemEvidence = Pick<
  ConnectedEcosystemResponse,
  "version" | "generatedAt" | "activation" | "routes" | "integrations"
>;

export function object(value: unknown): Record<string, unknown> | null {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}
const text = (value: unknown): value is string =>
  typeof value === "string" && value.trim().length > 0;
const strings = (value: unknown): value is string[] => Array.isArray(value) && value.every(text);
const instant = (value: unknown): value is string =>
  text(value) && Number.isFinite(Date.parse(value));

/** Expose the documented runtime routes only, not raw host metadata or credential bindings. */
export function readEcosystem(value: unknown): EcosystemEvidence | null {
  const body = object(value);
  const activation = object(body?.activation);
  if (
    body?.version !== "connected-ecosystem-evidence.v1" ||
    !instant(body.generatedAt) ||
    !activation ||
    !["bootstrap", "tenant_spine_config"].includes(String(activation.source)) ||
    !text(activation.configVersion) ||
    !Number.isSafeInteger(activation.routeCount) ||
    !Array.isArray(body.routes) ||
    !Array.isArray(body.integrations)
  )
    return null;
  const routes: ConnectedEcosystemRouteEvidence[] = [];
  for (const value of body.routes) {
    const route = object(value);
    const health = object(route?.health);
    if (
      !route ||
      !text(route.capabilityId) ||
      !text(route.provider) ||
      !text(route.contribution) ||
      !strings(route.capabilities) ||
      !strings(route.path) ||
      !health ||
      !["active", "connected"].includes(String(health.state)) ||
      health.source !== "tenant_integration_registry"
    )
      return null;
    routes.push({
      capabilityId: route.capabilityId,
      provider: route.provider,
      contribution: route.contribution,
      capabilities: route.capabilities,
      path: route.path,
      health: {
        state: health.state as "active" | "connected",
        source: "tenant_integration_registry",
      },
    });
  }
  const integrations: EcosystemEvidence["integrations"][number][] = [];
  for (const value of body.integrations) {
    const integration = object(value);
    if (
      !integration ||
      !text(integration.provider) ||
      !strings(integration.activatedCapabilityIds) ||
      !["active", "connected"].includes(String(integration.health))
    )
      return null;
    integrations.push({
      provider: integration.provider,
      activatedCapabilityIds: integration.activatedCapabilityIds,
      health: integration.health as "active" | "connected",
    });
  }
  if (activation.routeCount !== routes.length) return null;
  return {
    version: body.version,
    generatedAt: body.generatedAt,
    activation: {
      source: activation.source as "bootstrap" | "tenant_spine_config",
      configVersion: activation.configVersion,
      routeCount: routes.length,
    },
    routes,
    integrations,
  };
}

export function readMcpServers(value: unknown): McpServer[] | null {
  const body = object(value);
  if (!Array.isArray(body?.servers)) return null;
  const servers: McpServer[] = [];
  for (const value of body.servers) {
    const row = object(value);
    if (
      !row ||
      !text(row.id) ||
      !text(row.name) ||
      !text(row.server_url) ||
      !text(row.status) ||
      !instant(row.created_at) ||
      !instant(row.updated_at)
    )
      return null;
    // Old registrations may contain credentials in a URL. Never render them.
    let url: URL;
    try {
      url = new URL(row.server_url);
    } catch {
      return null;
    }
    if (url.protocol !== "https:") return null;
    url.username = "";
    url.password = "";
    url.search = "";
    url.hash = "";
    servers.push({
      id: row.id,
      name: row.name,
      url: url.toString(),
      status: row.status,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    });
  }
  return servers;
}

export function readMcpRegistration(value: unknown): { name: string; url: string } | null {
  const body = object(value);
  if (
    !body ||
    Object.keys(body).some((key) => key !== "name" && key !== "url") ||
    !text(body.name) ||
    body.name.trim().length > 120 ||
    !text(body.url) ||
    body.url.length > 2048
  )
    return null;
  let url: URL;
  try {
    url = new URL(body.url.trim());
  } catch {
    return null;
  }
  if (url.protocol !== "https:" || url.username || url.password || url.search || url.hash)
    return null;
  return { name: body.name.trim(), url: url.toString() };
}
