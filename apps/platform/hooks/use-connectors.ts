"use client";

import { useState, useEffect, useCallback } from "react";

export interface Connector {
  id: string;
  name: string;
  category: string;
  type: "managed" | "mcp" | "oauth" | "api_key" | "custom";
  state: "connected" | "available" | "degraded" | "unavailable";
  origin: "iw_direct" | "host_delegated" | "host_composed" | null;
  mcp: boolean;
  authType: "oauth" | "api-key" | "basic" | "none";
  features: string[];
  connectedAt?: string;
  connectedBy?: string;
}

interface ConnectorListResponse {
  connectors: Connector[];
  total: number;
  connected: number;
  degraded: number;
}

interface UseConnectorsResult {
  connectors: Connector[];
  isLoading: boolean;
  error: Error | null;
  total: number;
  connected: number;
  degraded: number;
  refetch: () => Promise<void>;
}

/**
 * Hook to fetch real connectors from Gateway API
 * Falls back to static data if Gateway is unavailable
 */
export function useConnectors(staticConnectors: Connector[] = []): UseConnectorsResult {
  const [connectors, setConnectors] = useState<Connector[]>(staticConnectors);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [total, setTotal] = useState(staticConnectors.length);
  const [connected, setConnected] = useState(
    staticConnectors.filter((c) => c.state === "connected").length
  );
  const [degraded, setDegraded] = useState(
    staticConnectors.filter((c) => c.state === "degraded").length
  );

  const fetchConnectors = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      const response = await fetch("/api/v1/connectors", {
        headers: {
          Accept: "application/json",
        },
        credentials: "include",
      });

      if (!response.ok) {
        // Fall back to static data if Gateway is unavailable
        console.warn(
          `[useConnectors] Gateway returned ${response.status}, falling back to static data`
        );
        setConnectors(staticConnectors);
        setTotal(staticConnectors.length);
        setConnected(staticConnectors.filter((c) => c.state === "connected").length);
        setDegraded(staticConnectors.filter((c) => c.state === "degraded").length);
        return;
      }

      const data: ConnectorListResponse = await response.json();
      setConnectors(data.connectors);
      setTotal(data.total);
      setConnected(data.connected);
      setDegraded(data.degraded);
    } catch (err) {
      const error = err instanceof Error ? err : new Error("Failed to fetch connectors");
      setError(error);
      console.error("[useConnectors] Error:", error);

      // Fall back to static data
      setConnectors(staticConnectors);
      setTotal(staticConnectors.length);
      setConnected(staticConnectors.filter((c) => c.state === "connected").length);
      setDegraded(staticConnectors.filter((c) => c.state === "degraded").length);
    } finally {
      setIsLoading(false);
    }
  }, [staticConnectors]);

  useEffect(() => {
    fetchConnectors();
  }, [fetchConnectors]);

  return {
    connectors,
    isLoading,
    error,
    total,
    connected,
    degraded,
    refetch: fetchConnectors,
  };
}
