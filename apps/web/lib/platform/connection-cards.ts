import type {
  ConnectedEcosystemEstate,
  ConnectedEcosystemIntegrationEvidence,
  ConnectedEcosystemResponse,
} from "@spineworkspace/contracts";

/**
 * Product read model for host-delegated and managed connections.
 * Derived from the gateway estate. This is not a second connection store.
 */
export const CUSTOMER_CONNECTION_STATUSES = [
  "Discovered",
  "Needs authorization",
  "Connected",
  "Eligible",
  "Limited",
  "Revoked",
] as const;

export type CustomerConnectionStatus = (typeof CUSTOMER_CONNECTION_STATUSES)[number];
export type ConnectionOwnership = "host" | "managed" | "native";
export type ConnectionEligibility = "discovered_only" | "eligible_bound";
export type ConnectionNextAction = "link_host" | "activation_required" | "none";

export interface ConnectionCard {
  provider: string;
  ownership: ConnectionOwnership;
  ownerDisplayName: string;
  connectionRef: string;
  status: CustomerConnectionStatus;
  eligibility: ConnectionEligibility;
  scopeSummary: string;
  health: string;
  lastSeen: string;
  provenance: string;
  recordsAvailable: boolean;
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

function segment(value: string): string {
  const cleaned = value.toLowerCase().replace(/[^a-z0-9._-]+/g, "-").replace(/^-+|-+$/g, "");
  return cleaned.slice(0, 40) || "unknown";
}

function ownershipOf(owner: string, hosts: readonly string[], authType: string): ConnectionOwnership {
  const ownerKey = normalize(owner);
  const auth = normalize(authType);
  if (NATIVE_OWNERS.has(ownerKey) || auth.includes("native")) return "native";
  if (MANAGED_OWNERS.has(ownerKey) || ownerKey.startsWith("managed:")) return "managed";
  if (HOST_OWNERS.has(ownerKey) || hosts.some((host) => HOST_OWNERS.has(normalize(host)))) return "host";
  if (hosts.length > 0) return "host";
  return "managed";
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

function customerStatus(health: string, eligibleBound: boolean): CustomerConnectionStatus {
  if (health === "revoked") return "Revoked";
  if (health === "expired" || health === "degraded") return "Limited";
  if (health === "pending") return "Needs authorization";
  if (health === "healthy" && eligibleBound) return "Eligible";
  if (health === "healthy") return "Connected";
  return "Discovered";
}

function nextAction(ownership: ConnectionOwnership, eligibility: ConnectionEligibility): ConnectionNextAction {
  if (ownership === "native" || eligibility === "eligible_bound") return "none";
  return ownership === "managed" ? "activation_required" : "link_host";
}

function connectionRef(ownership: ConnectionOwnership, owner: string, provider: string): string {
  const providerKey = segment(provider);
  if (ownership === "native") return `managed:native:${providerKey}`;
  return `managed:${segment(owner)}:${providerKey}`;
}

function ownerLabel(owner: string, hosts: readonly string[], providerName: string): string {
  const named = owner.trim() || hosts[0] || providerName;
  return named || "Owner not reported";
}

function scopeSummary(surfaces: readonly string[], capabilityIds: readonly string[]): string {
  const observed = [...new Set(surfaces.map((item) => item.trim()).filter(Boolean))];
  if (observed.length > 0) return observed.join(", ");
  if (capabilityIds.length > 0) return `Capabilities observed: ${capabilityIds.join(", ")}`;
  return "No scopes reported";
}

function recordsAvailable(routes: readonly EstateRoute[]): boolean {
  return routes.some((route) => route.evidenceCount > 0 && normalize(route.routeStatus) === "verified");
}

function card(input: {
  provider: string;
  ownership: ConnectionOwnership;
  owner: string;
  hosts: readonly string[];
  health: string;
  eligibleBound: boolean;
  scope: string;
  lastSeen: string;
  provenance: string;
  recordsAvailable: boolean;
}): ConnectionCard {
  const eligibility: ConnectionEligibility = input.eligibleBound ? "eligible_bound" : "discovered_only";
  return {
    provider: input.provider,
    ownership: input.ownership,
    ownerDisplayName: ownerLabel(input.owner, input.hosts, input.provider),
    connectionRef: connectionRef(input.ownership, input.owner || input.hosts[0] || input.ownership, input.provider),
    status: customerStatus(input.health, input.eligibleBound),
    eligibility,
    scopeSummary: input.scope,
    health: input.health,
    lastSeen: input.lastSeen,
    provenance: input.provenance,
    recordsAvailable: input.recordsAvailable,
    writePermitted: false,
    nextAction: nextAction(input.ownership, eligibility),
  };
}

function rank(item: ConnectionCard): number {
  const ownership = item.ownership === "host" ? 3 : item.ownership === "managed" ? 2 : 1;
  return (item.eligibility === "eligible_bound" ? 10 : 0) + ownership;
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
  lastSeen: string,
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
    eligibleBound: health === "healthy",
    scope: scopeSummary(
      routes.map((route) => route.accessSurface),
      integration?.activatedCapabilityIds ?? [],
    ),
    lastSeen,
    provenance: ownership === "managed" ? "managed-provider" : ownership === "native" ? "native-adapter" : "host-report",
    recordsAvailable: recordsAvailable(routes),
  });
}

function cardFromRoute(provider: EstateProvider, route: EstateRoute, lastSeen: string): ConnectionCard {
  const health = healthOf(route.routeStatus);
  return card({
    provider: provider.id,
    ownership: "host",
    owner: route.host,
    hosts: [route.host],
    health: health === "healthy" ? "unknown" : health,
    eligibleBound: false,
    scope: scopeSummary([route.accessSurface], []),
    lastSeen,
    provenance: "host-report",
    recordsAvailable: recordsAvailable([route]),
  });
}

function cardFromIntegration(integration: ConnectedEcosystemIntegrationEvidence, lastSeen: string): ConnectionCard {
  return card({
    provider: integration.provider,
    ownership: "managed",
    owner: "Managed provider",
    hosts: [],
    health: "unknown",
    eligibleBound: false,
    scope: scopeSummary([], integration.activatedCapabilityIds),
    lastSeen,
    provenance: "integration-registry",
    recordsAvailable: false,
  });
}

export function projectConnectionCards(response: ConnectedEcosystemResponse): ConnectionCard[] {
  const estate = response.estate;
  const lastSeen = estate?.generatedAt || response.generatedAt || "";
  const providers = new Map((estate?.providers ?? []).map((provider) => [provider.id, provider]));
  const cards = new Map<string, ConnectionCard>();

  for (const binding of estate?.bindings ?? []) {
    const next = cardFromBinding(binding, providers.get(binding.provider), response.integrations, lastSeen);
    cards.set(binding.provider, prefer(cards.get(binding.provider), next));
  }

  for (const provider of estate?.providers ?? []) {
    for (const account of provider.accounts) {
      for (const route of account.routes) {
        cards.set(provider.id, prefer(cards.get(provider.id), cardFromRoute(provider, route, lastSeen)));
      }
    }
  }

  for (const integration of response.integrations) {
    if (!cards.has(integration.provider)) {
      cards.set(integration.provider, cardFromIntegration(integration, lastSeen));
    }
  }

  return [...cards.values()];
}
