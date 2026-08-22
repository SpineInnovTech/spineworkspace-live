"use client";

import { useEffect, useState } from "react";
import { fetchConnectorProjections } from "@/lib/connector-projections";
import type { Connector } from "@/lib/types";

interface UseConnectorProjectionsOptions {
  /** Automatically fetch on mount (default: true) */
  autoFetch?: boolean;
  /** Fallback to static connectors if fetch fails (default: true) */
  useFallback?: boolean;
}

/**
 * Hook to fetch connector projections from the host system
 * Falls back to static data in development or on errors
 */
export function useConnectorProjections(
  staticConnectors: Connector[],
  options: UseConnectorProjectionsOptions = {}
) {
  const { autoFetch = true, useFallback = true } = options;

  const [connectors, setConnectors] = useState<Connector[]>(staticConnectors);
  const [isLoading, setIsLoading] = useState(autoFetch);
  const [error, setError] = useState<Error | null>(null);

  const fetchProjections = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const projections = await fetchConnectorProjections();

      if (projections.length > 0) {
        // Use host projections
        setConnectors(projections.map((p) => p.projection));
      } else if (useFallback) {
        // Fall back to static data
        setConnectors(staticConnectors);
      }
    } catch (err) {
      const error = err instanceof Error ? err : new Error("Failed to fetch projections");
      setError(error);

      if (useFallback) {
        setConnectors(staticConnectors);
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (autoFetch) {
      fetchProjections();
    }
  }, [autoFetch]);

  return {
    connectors,
    isLoading,
    error,
    refetch: fetchProjections,
    isProjected: connectors !== staticConnectors,
  };
}
