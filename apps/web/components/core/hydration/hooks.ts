"use client";

import { useState } from "react";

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
  const [status, _setStatus] = useState<FabricStatus>({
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
  const [manifest, _setManifest] = useState<FabricManifest | null>({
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
  // Empty until the real /api/health probe returns — no fabricated success.
  const [health, setHealth] = useState<
    Record<string, ProviderHealthDetail | "healthy" | "degraded" | "down">
  >({});
  const [loading, setLoading] = useState(false);

  const recheck = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/health").catch(() => null);
      if (res) {
        const body = (await res.json().catch(() => null)) as {
          providers?: Record<string, { healthy: boolean; provider: string; latencyMs: number | null; detail?: string }>;
        } | null;
        const next: Record<string, ProviderHealthDetail | "down"> = {};
        for (const [key, p] of Object.entries(body?.providers ?? {})) {
          next[key] = p.healthy
            ? { healthy: true, provider: p.provider, latencyMs: p.latencyMs ?? undefined }
            : "down";
        }
        setHealth(next);
      } else {
        setHealth({ gateway: "down" });
      }
    } finally {
      setLoading(false);
    }
  };

  return { health, loading, recheck };
}
