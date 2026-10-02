"use client";

/**
 * Spine client stub — provides mock implementations of all Spine hooks
 * so that L1 domain components render in the workspace without the full
 * Spine SSOT infrastructure.
 */

import useSWR from "swr";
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
    workspaceName: "IntegrateWise",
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
  data: {
    totalEntities: number;
    totalEvents: number;
    syncedAt: string;
    connectorCount: number;
    entityCounts: Record<string, number>;
    totalRelationships: number;
  };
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

interface EcosystemEstateRoute {
  routeId: string;
  host: string;
  accessSurface: string;
  serverId: string;
  classification: string;
  routeStatus: string;
}

interface EcosystemEstateAccount {
  fingerprint: string | null;
  displayName?: string;
  accountType?: string;
  confidence?: number;
  ecosystemState?: string;
  routes: EcosystemEstateRoute[];
}

interface EcosystemEstateProvider {
  id: string;
  name: string;
  category?: string;
  declared: boolean;
  accounts: EcosystemEstateAccount[];
}

interface EcosystemEstateBinding {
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

interface ConnectedEcosystemWorkContext {
  state: "active" | "none" | string;
  contextId?: string;
  route?: string;
  viewId?: string;
  entity?: { id?: string; type?: string };
}

export interface ConnectedEcosystemData {
  integrations: ConnectedEcosystemIntegration[];
  routes?: unknown[];
  activeWorkContext?: ConnectedEcosystemWorkContext;
  estate?: ConnectedEcosystemEstate;
}

const ecosystemFetcher = async (url: string): Promise<ConnectedEcosystemData> => {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`connected_ecosystem_${res.status}`);
  const data = (await res.json()) as ConnectedEcosystemData;
  return data && typeof data === "object" && !Array.isArray(data) ? data : { integrations: [] };
};

export function useConnectedEcosystem(): {
  data: ConnectedEcosystemData;
  loading: boolean;
  error: Error | null;
  refetch: () => void;
} {
  const { data, error, isLoading, mutate } = useSWR<ConnectedEcosystemData>(
    "/api/workbench/connected-ecosystem",
    ecosystemFetcher,
    { revalidateOnFocus: false, shouldRetryOnError: false }
  );
  return {
    data: data ?? { integrations: [] },
    loading: isLoading,
    error: (error as Error | undefined) ?? null,
    refetch: () => {
      void mutate();
    },
  };
}

function useHydrateProjection<T = unknown>(
  _domain: string
): { data: T | null; loading: boolean; error: null } {
  return { data: null, loading: false, error: null };
}
