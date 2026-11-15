import type {
  ConnectedEcosystemEstate,
  ConnectedEcosystemIntegrationEvidence,
  ConnectedEcosystemResponse,
} from "@spineworkspace/contracts";

/**
 * Product read model for host-delegated and managed connections.
 * Derived from the gateway estate. This is not a second connection store.
 * Estate health does not establish request authorization, scope eligibility,
 * or the arrival/approval of business records; those are checked separately.
 */
export const CUSTOMER_CONNECTION_STATUSES = [
  "Discovered",
  "Needs authorization",
  "Connected",
  "Limited",
  "Revoked",
] as const;

export type CustomerConnectionStatus = (typeof CUSTOMER_CONNECTION_STATUSES)[number];
export type ConnectionOwnership = "host" | "managed" | "native" | "unknown";
export type ConnectionNextAction = "link_host" | "activation_required" | "none";

export interface ConnectionCard {
  provider: string;
  ownership: ConnectionOwnership;
  ownerDisplayName: string;
  status: CustomerConnectionStatus;
  reportedAccess: string;
  health: string;
  reportedAt: string;
  provenance: string;
  writePermitted: false;
  nextAction: ConnectionNextAction;
}

const HOST_OWNERS = new Set([
  "chatgpt",
  "openai-chatgpt",
  "claude",
  "claude-desktop",
  "claude-code",
  "cursor",
  "grok",
  "xai-grok",
  "devin",
  "windsurf",
  "generic_mcp",
  "generic-mcp",
]);

const MANAGED_OWNERS = new Set(["pipedream", "composio", "descope", "nango"]);
const NATIVE_OWNERS = new Set(["spine", "spineworkspace", "native", "iw", "platform"]);

type EstateBinding = ConnectedEcosystemEstate["bindings"][number];
type EstateProvider = ConnectedEcosystemEstate["providers"][number];
type EstateRoute = EstateProvider["accounts"][number]["routes"][number];

function normalize(value: string | undefined): string {
  return (value ?? "").trim().toLowerCase();
}

function ownershipOf(owner: string, hosts: readonly string[], authType: string): ConnectionOwnership {
  const ownerKey = normalize(owner);
  const auth = normalize(authType);
  if (NATIVE_OWNERS.has(ownerKey) || auth.includes("native")) return "native";
  if (MANAGED_OWNERS.has(ownerKey) || ownerKey.startsWith("managed:")) return "managed";
  if (HOST_OWNERS.has(ownerKey) || hosts.some((host) => HOST_OWNERS.has(normalize(host)))) return "host";
  if (hosts.length > 0) return "host";
  return "unknown";
}

function healthOf(status: string): string {
  const value = normalize(status);
  if (["verified", "active", "healthy", "connected"].includes(value)) return "healthy";
  if (value === "expired") return "expired";
  if (["revoked", "disabled", "disconnected"].includes(value)) return "revoked";
  if (["degraded", "invalid", "broken", "unavailable"].includes(value)) return "degraded";
  if (
    value === "pending" ||
    value.includes("authorization") ||
    value.includes("denied") ||
    value.includes("unauthor")
  ) {
    return "pending";
  }
  return "unknown";
}

function customerStatus(health: string): CustomerConnectionStatus {
  if (health === "revoked") return "Revoked";
  if (health === "expired" || health === "degraded") return "Limited";
  if (health === "pending") return "Needs authorization";
  if (health === "healthy") return "Connected";
  return "Discovered";
}

function nextAction(ownership: ConnectionOwnership, health: string): ConnectionNextAction {
  if (ownership === "native" || ownership === "unknown" || health === "healthy") return "none";
  return ownership === "managed" ? "activation_required" : "link_host";
}

function ownerLabel(owner: string, hosts: readonly string[]): string {
  const named = owner.trim() || hosts[0];
  return named || "Owner not reported";
}

function reportedAccess(surfaces: readonly string[], capabilityIds: readonly string[]): string {
  const observed = [...new Set(surfaces.map((item) => item.trim()).filter(Boolean))];
  if (observed.length > 0) return observed.join(", ");
  if (capabilityIds.length > 0) return `Capabilities observed: ${capabilityIds.join(", ")}`;
  return "No access details reported";
}

function card(input: {
  provider: string;
  ownership: ConnectionOwnership;
  owner: string;
  hosts: readonly string[];
  health: string;
  scope: string;
  reportedAt: string;
  provenance: string;
}): ConnectionCard {
  return {
    provider: input.provider,
    ownership: input.ownership,
    ownerDisplayName: ownerLabel(input.owner, input.hosts),
    status: customerStatus(input.health),
    reportedAccess: input.scope,
    health: input.health,
    reportedAt: input.reportedAt,
    provenance: input.provenance,
    writePermitted: false,
    nextAction: nextAction(input.ownership, input.health),
  };
}

function rank(item: ConnectionCard): number {
  const ownership = item.ownership === "host" ? 3 : item.ownership === "managed" ? 2 : 1;
  return (item.health === "healthy" ? 10 : 0) + ownership;
}

function prefer(current: ConnectionCard | undefined, next: ConnectionCard): ConnectionCard {
  if (!current || rank(next) > rank(current)) return next;
  return current;
}

function routesFor(provider: EstateProvider): EstateRoute[] {
  return provider.accounts.flatMap((account) => account.routes);
}

function cardFromBinding(
  binding: EstateBinding,
  provider: EstateProvider | undefined,
  integrations: readonly ConnectedEcosystemIntegrationEvidence[],
  reportedAt: string,
): ConnectionCard {
  const health = healthOf(binding.status);
  const ownership = ownershipOf(binding.credentialOwner, binding.hosts, binding.authType);
  const integration = integrations.find((item) => item.provider === binding.provider);
  const routes = provider ? routesFor(provider) : [];
  return card({
    provider: binding.provider,
    ownership,
    owner: binding.credentialOwner || binding.hosts[0] || "",
    hosts: binding.hosts,
    health,
    scope: reportedAccess(
      routes.map((route) => route.accessSurface),
      integration?.activatedCapabilityIds ?? [],
    ),
    reportedAt,
    provenance: ownership === "managed" ? "managed-provider" : ownership === "native" ? "native-adapter" : ownership === "host" ? "host-report" : "connection-report",
  });
}

function cardFromRoute(provider: EstateProvider, route: EstateRoute, reportedAt: string): ConnectionCard {
  const health = healthOf(route.routeStatus);
  return card({
    provider: provider.id,
    ownership: "host",
    owner: route.host,
    hosts: [route.host],
    health: health === "healthy" ? "unknown" : health,
    scope: reportedAccess([route.accessSurface], []),
    reportedAt,
    provenance: "host-report",
  });
}

function cardFromIntegration(integration: ConnectedEcosystemIntegrationEvidence, reportedAt: string): ConnectionCard {
  return card({
    provider: integration.provider,
    ownership: "unknown",
    owner: "",
    hosts: [],
    health: "unknown",
    scope: reportedAccess([], integration.activatedCapabilityIds),
    reportedAt,
    provenance: "integration-registry",
  });
}

export function projectConnectionCards(response: ConnectedEcosystemResponse): ConnectionCard[] {
  const estate = response.estate;
  const reportedAt = estate?.generatedAt || response.generatedAt || "";
  const providers = new Map((estate?.providers ?? []).map((provider) => [provider.id, provider]));
  const cards = new Map<string, ConnectionCard>();

  for (const binding of estate?.bindings ?? []) {
    const next = cardFromBinding(binding, providers.get(binding.provider), response.integrations, reportedAt);
    cards.set(binding.provider, prefer(cards.get(binding.provider), next));
  }

  for (const provider of estate?.providers ?? []) {
    for (const account of provider.accounts) {
      for (const route of account.routes) {
        cards.set(provider.id, prefer(cards.get(provider.id), cardFromRoute(provider, route, reportedAt)));
      }
    }
  }

  for (const integration of response.integrations) {
    if (!cards.has(integration.provider)) {
      cards.set(integration.provider, cardFromIntegration(integration, reportedAt));
    }
  }

  return [...cards.values()];
}
