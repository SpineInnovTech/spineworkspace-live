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

export type {
  ConnectedEcosystemEstate,
  ConnectedEcosystemIntegrationEvidence as ConnectedEcosystemIntegration,
  ConnectedEcosystemResponse as ConnectedEcosystemData,
} from "@spineworkspace/contracts";

/**
 * Live Connected Ecosystem read — same authenticated principal and tenant as
 * the Workbench, resolved by the Gateway via the platform session cookie.
 * Fails closed to an empty integration list when unauthenticated.
 */
export { useConnectedEcosystem } from "@/lib/platform/connected-ecosystem-client";

export function useHydrateProjection<T = unknown>(
  _domain: string
): { data: T | null; loading: boolean; error: null } {
  return { data: null, loading: false, error: null };
}
