"use client";

import useSWR from "swr";
import type { ConnectedEcosystemResponse } from "@spineworkspace/contracts";

const ECOSYSTEM_URL = "/api/workbench/connected-ecosystem";

async function fetchConnectedEcosystem(): Promise<ConnectedEcosystemResponse> {
  const res = await fetch(ECOSYSTEM_URL, { credentials: "include" });
  if (!res.ok) {
    throw new Error(`connected_ecosystem_${res.status}`);
  }
  const data = (await res.json()) as ConnectedEcosystemResponse;
  if (!data || typeof data !== "object" || !data.version) {
    return {
      version: "connected-ecosystem-evidence.v1",
      generatedAt: new Date().toISOString(),
      activation: { source: "bootstrap", configVersion: "0", routeCount: 0 },
      routes: [],
      integrations: [],
      activeWorkContext: { state: "none" },
    };
  }
  return data;
}

export function useConnectedEcosystem(): {
  data: ConnectedEcosystemResponse;
  loading: boolean;
  error: Error | null;
  refetch: () => void;
} {
  const { data, error, isLoading, mutate } = useSWR<ConnectedEcosystemResponse>(
    ECOSYSTEM_URL,
    fetchConnectedEcosystem,
    { revalidateOnFocus: false, shouldRetryOnError: false }
  );

  const empty: ConnectedEcosystemResponse = {
    version: "connected-ecosystem-evidence.v1",
    generatedAt: "",
    activation: { source: "bootstrap", configVersion: "0", routeCount: 0 },
    routes: [],
    integrations: [],
    activeWorkContext: { state: "none" },
  };

  return {
    data: data ?? empty,
    loading: isLoading,
    error: (error as Error | undefined) ?? null,
    refetch: () => {
      void mutate();
    },
  };
}

export type { ConnectedEcosystemResponse };
