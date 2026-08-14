"use client";

/**
 * Spine client stub — provides mock implementations of all Spine hooks
 * so that L1 domain components render in the workspace without the full
 * Spine SSOT infrastructure.
 */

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
  let email = "arya@integratewise.ai";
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
  data: { totalEntities: number; totalEvents: number; syncedAt: string; connectorCount: number };
  refetch: () => void;
} {
  return {
    data: {
      totalEntities: 2847,
      totalEvents: 245,
      syncedAt: new Date().toISOString(),
      connectorCount: 4,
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

export function useConnectedEcosystem(): {
  data: { integrations: ConnectedEcosystemIntegration[] };
  refetch: () => void;
} {
  return { data: { integrations: [] }, refetch: () => {} };
}

export function useHydrateProjection<T = unknown>(
  _domain: string
): { data: T | null; loading: boolean; error: null } {
  return { data: null, loading: false, error: null };
}
