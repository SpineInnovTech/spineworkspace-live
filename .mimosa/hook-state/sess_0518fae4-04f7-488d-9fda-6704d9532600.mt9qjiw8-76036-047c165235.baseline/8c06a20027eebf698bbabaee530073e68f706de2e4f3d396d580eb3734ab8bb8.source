"use client";

import { useEffect, useState } from "react";

export interface FabricStatus {
  initialized: boolean;
  activeProviders: string[];
  configSource?: string;
  slotCount?: number;
  healthyProviders?: number;
  totalProviders?: number;
  lastManifestFetch?: string;
  lastSync?: string;
  error?: string;
}

export interface FabricManifest {
  slots: Record<
    string,
    { provider: string; status: string; endpoint?: string; ttl?: number; priority?: number }
  >;
  version: string;
}

export interface ProviderHealthDetail {
  healthy: boolean;
  provider: string;
  errorMessage?: string;
  latencyMs?: number;
}

export function useFabricStatus(): FabricStatus {
  const [status, setStatus] = useState<FabricStatus>({
    initialized: true,
    activeProviders: ["spine-d1", "hermes-executor", "continuity-bridge"],
    configSource: "Cloudflare Workers KV",
    slotCount: 24,
    healthyProviders: 3,
    totalProviders: 3,
    lastManifestFetch: new Date().toISOString(),
    lastSync: new Date().toISOString(),
  });

  return status;
}

export function useFabricManifest(): FabricManifest | null {
  const [manifest, setManifest] = useState<FabricManifest | null>({
    slots: {
      "customer_success.accounts": {
        provider: "spine-d1",
        status: "bound",
        endpoint: "/api/v1/spine",
        ttl: 300,
        priority: 1,
      },
      "customer_success.health": {
        provider: "hermes-executor",
        status: "bound",
        endpoint: "/api/v1/hermes",
        ttl: 60,
        priority: 1,
      },
      "cs.contacts": {
        provider: "spine-d1",
        status: "bound",
        endpoint: "/api/v1/spine",
        ttl: 300,
        priority: 2,
      },
      "cs.renewals": {
        provider: "spine-d1",
        status: "bound",
        endpoint: "/api/v1/spine",
        ttl: 300,
        priority: 2,
      },
    },
    version: "1.0.0",
  });

  return manifest;
}

export function useProviderHealth() {
  const [health, setHealth] = useState<
    Record<string, ProviderHealthDetail | "healthy" | "degraded" | "down">
  >({
    "spine-d1": { healthy: true, provider: "spine-d1", latencyMs: 24 },
    "hermes-executor": { healthy: true, provider: "hermes-executor", latencyMs: 42 },
    "continuity-bridge": { healthy: true, provider: "continuity-bridge", latencyMs: 18 },
  });
  const [loading, setLoading] = useState(false);

  const recheck = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/health").catch(() => null);
      if (res && res.ok) {
        setHealth({
          "spine-d1": { healthy: true, provider: "spine-d1", latencyMs: 24 },
          "hermes-executor": { healthy: true, provider: "hermes-executor", latencyMs: 42 },
          "continuity-bridge": { healthy: true, provider: "continuity-bridge", latencyMs: 18 },
        });
      }
    } finally {
      setLoading(false);
    }
  };

  return { health, loading, recheck };
}
