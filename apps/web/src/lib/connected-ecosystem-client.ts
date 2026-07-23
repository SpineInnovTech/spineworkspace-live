/**
 * Browser boundary for the Connected Ecosystem product surface.
 *
 * This endpoint reports only the tenant's already-activated runtime evidence.
 * It is intentionally not an integration-management client: it cannot create
 * connections, reveal credentials, or select provider routes.
 */

import { apiFetch } from "@/lib/api-client";

export type ConnectedEcosystemHealth = {
  state: "active" | "connected";
  source: "tenant_integration_registry";
};

export type ConnectedEcosystemRoute = {
  capabilityId: string;
  provider: string;
  contribution: string;
  capabilities: string[];
  path: string[];
  health: ConnectedEcosystemHealth;
};

export type ConnectedEcosystemIntegration = {
  provider: string;
  activatedCapabilityIds: string[];
  /** Aggregated provider health; per-route evidence includes its registry source. */
  health: "active" | "connected";
};

export type ConnectedEcosystemActiveWorkContext =
  | {
      state: "active";
      contextId: string;
      route: string;
      viewId: string;
      entity?: { id: string; type: string };
    }
  | { state: "none" }
  | { state: "unavailable" };

export type ConnectedEcosystemRelationshipSummary = {
  verification: "verified";
  entity: { id: string; type: string };
  relationshipCount: number;
  byType: Array<{ type: string; count: number }>;
};

/** Evidence suitable for a product view; it deliberately contains no secrets or route internals. */
export type ConnectedEcosystemEvidence = {
  version: "connected-ecosystem-evidence.v1";
  generatedAt: string;
  activation: {
    source: string;
    configVersion: string;
    routeCount: number;
  };
  routes: ConnectedEcosystemRoute[];
  integrations: ConnectedEcosystemIntegration[];
  activeWorkContext: ConnectedEcosystemActiveWorkContext;
  verifiedRelationshipSummary?: ConnectedEcosystemRelationshipSummary;
};

export function isConnectedEcosystemConfigured(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_API_BASE_URL);
}

/** Read a snapshot of the activated work network; no synthetic browser data is supplied. */
export function resolveConnectedEcosystem(): Promise<ConnectedEcosystemEvidence> {
  return apiFetch<ConnectedEcosystemEvidence>(
    "/api/v1/workbench/connected-ecosystem",
    { method: "GET", timeout: 8_000 },
    "Connected ecosystem"
  );
}
