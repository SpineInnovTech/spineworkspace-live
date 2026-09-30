"use client";

/**
 * Spine client stub — provides mock implementations of all Spine hooks
 * so that L1 domain components render in the workspace without the full
 * Spine SSOT infrastructure.
 */

import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/lib/auth-context";

export interface SpineState {
  userName: string;
  userEmail: string;
  workspaceName: string;
  connectedApps: string[];
  isConnected: boolean;
  lastSyncAt: string | null;
}

export function useSpine(): SpineState {
  let name = "Arya Kapoor";
  let email = "arya@spineworkspace.com";
  try {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    const auth = useAuth();
    if (auth?.user) {
      name = auth.user.name;
      email = auth.user.email;
    }
  } catch {
    // not in auth context, use defaults
  }
  return {
    userName: name,
    userEmail: email,
    workspaceName: "SpineWorkspace",
    connectedApps: ["Salesforce", "Slack", "HubSpot", "Jira"],
    isConnected: true,
    lastSyncAt: new Date().toISOString(),
  };
}

export function useSpineProjection<T = unknown>(
  _domain: string
): { loading: boolean; data: T | null; error: null } {
  return { loading: false, data: null, error: null };
}

export function useSpineMetadata(): {
  data: { totalEntities: number; totalEvents: number; syncedAt: string; connectorCount: number; entityCounts: Record<string, number>; totalRelationships: number };
  refetch: () => void;
} {
  return {
    data: {
      totalEntities: 2847,
      totalEvents: 245,
      syncedAt: new Date().toISOString(),
      connectorCount: 4,
      entityCounts: { account: 120, contact: 450, deal: 89, opportunity: 67 },
      totalRelationships: 1520,
    },
    refetch: () => {},
  };
}

export function useSpineReadiness(): {
  data: Record<
    string,
    { department: string; buckets: Array<{ capability: string; state: string; score: number }> }
  >;
  score: number;
  healthy: boolean;
  missingFields: string[];
  refetch: () => void;
} {
  return {
    data: {},
    score: 87,
    healthy: true,
    missingFields: [],
    refetch: () => {},
  };
}

export interface ConnectedEcosystemIntegration {
  provider: string;
  activatedCapabilityIds?: string[];
  [key: string]: unknown;
}

export interface EcosystemEstateRoute {
  routeId: string;
  host: string;
  accessSurface: string;
  serverId: string;
  routeStatus: string;
  classification: string;
  confidence?: number;
  authBindingId?: string;
  evidenceCount: number;
}

export interface EcosystemEstateAccount {
  fingerprint: string | null;
  displayName?: string;
  accountType?: string;
  confidence?: number;
  ecosystemState?: string;
  routes: EcosystemEstateRoute[];
}

export interface EcosystemEstateProvider {
  id: string;
  name: string;
  category?: string;
  declared: boolean;
  accounts: EcosystemEstateAccount[];
}

export interface EcosystemEstateBinding {
  id: string;
  provider: string;
  principalId: string;
  externalAccountId?: string;
  authType: string;
  credentialOwner: string;
  status: string;
  hosts: string[];
  routeCount: number;
}

export interface ConnectedEcosystemEstate {
  generatedAt: string;
  authoritySet: Record<string, unknown>[];
  principals: string[];
  bindingsByStatus: Record<string, number>;
  routesByStatus: Record<string, number>;
  providers: EcosystemEstateProvider[];
  bindings: EcosystemEstateBinding[];
}

export interface ConnectedEcosystemData {
  integrations: ConnectedEcosystemIntegration[];
  routes?: unknown[];
  estate?: ConnectedEcosystemEstate;
}

/**
 * Live Connected Ecosystem read — same authenticated principal and tenant as
 * the Workbench, resolved by the Gateway via the platform session cookie.
 * Fails closed to an empty integration list when unauthenticated.
 */
export function useConnectedEcosystem(): {
  data: ConnectedEcosystemData;
  loading: boolean;
  refetch: () => void;
} {
  const [data, setData] = useState<ConnectedEcosystemData>({ integrations: [] });
  const [loading, setLoading] = useState(true);
  const load = useCallback(() => {
    setLoading(true);
    fetch("/api/workbench/connected-ecosystem")
      .then((r) => (r.ok ? r.json() : { integrations: [] }))
      .then((d) =>
        setData(
          d && typeof d === "object" && !Array.isArray(d)
            ? (d as ConnectedEcosystemData)
            : { integrations: [] }
        )
      )
      .catch(() => setData({ integrations: [] }))
      .finally(() => setLoading(false));
  }, []);
  useEffect(load, [load]);
  return { data, loading, refetch: load };
}

export function useHydrateProjection<T = unknown>(
  _domain: string
): { data: T | null; loading: boolean; error: null } {
  return { data: null, loading: false, error: null };
}
