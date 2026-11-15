"use client";

import { useState, useEffect, useCallback } from "react";
import type { WorkspaceDiscoveryProjection } from "@spineworkspace/projection-contracts";

interface UseDiscoveryResult {
  data: WorkspaceDiscoveryProjection | null;
  isLoading: boolean;
  error: Error | null;
  refetch: () => Promise<void>;
}

export function useDiscovery(): UseDiscoveryResult {
  const [data, setData] = useState<WorkspaceDiscoveryProjection | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchDiscovery = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await fetch("/api/v1/workspace/discovery", {
        headers: {
          Accept: "application/json",
        },
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error(`Discovery failed: ${response.status}`);
      }

      const result = await response.json();
      setData(result);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err : new Error("Unknown error"));
      setData(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDiscovery();
  }, [fetchDiscovery]);

  return { data, isLoading, error, refetch: fetchDiscovery };
}
