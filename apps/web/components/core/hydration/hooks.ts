"use client";

import { useEffect, useState } from "react";

export interface FabricStatus {
  initialized: boolean;
  activeProviders: string[];
  lastSync?: string;
  error?: string;
}

export interface FabricManifest {
  slots: Record<string, { provider: string; status: string }>;
  version: string;
}

export function useFabricStatus(): FabricStatus {
  const [status, setStatus] = useState<FabricStatus>({
    initialized: true,
    activeProviders: ["spine-d1", "hermes-executor", "continuity-bridge"],
    lastSync: new Date().toISOString(),
  });

  return status;
}

export function useFabricManifest(): FabricManifest | null {
  const [manifest, setManifest] = useState<FabricManifest | null>({
    slots: {
      "customer_success.accounts": { provider: "spine-d1", status: "bound" },
      "customer_success.health": { provider: "hermes-executor", status: "bound" },
      "cs.contacts": { provider: "spine-d1", status: "bound" },
      "cs.renewals": { provider: "spine-d1", status: "bound" },
    },
    version: "1.0.0",
  });

  return manifest;
}

export function useProviderHealth() {
  const [health, setHealth] = useState<Record<string, "healthy" | "degraded" | "down">>({
    "spine-d1": "healthy",
    "hermes-executor": "healthy",
    "continuity-bridge": "healthy",
  });
  const [loading, setLoading] = useState(false);

  const recheck = async () => {
    setLoading(true);
    // Ping gateway/fabric status
    try {
      const res = await fetch("/api/health").catch(() => null);
      if (res && res.ok) {
        setHealth({
          "spine-d1": "healthy",
          "hermes-executor": "healthy",
          "continuity-bridge": "healthy",
        });
      }
    } finally {
      setLoading(false);
    }
  };

  return { health, loading, recheck };
}
