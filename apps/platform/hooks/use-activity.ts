"use client";

import { useState, useEffect, useCallback } from "react";

export interface ActivityItem {
  id: string;
  kind: "approved" | "rejected" | "executed" | "synced" | "signal";
  entityType: string;
  entityId: string;
  entityLabel: string;
  timestamp: string;
  actor: string;
  detail: string;
}

interface ActivityResponse {
  activities: ActivityItem[];
  total: number;
  freshness: string;
}

interface UseActivityResult {
  activities: ActivityItem[];
  isLoading: boolean;
  error: Error | null;
  total: number;
  freshness: string;
  refetch: () => Promise<void>;
}

/**
 * Hook to fetch real activity feed from Gateway API
 * Falls back to static data if Gateway is unavailable
 */
export function useActivity(staticActivities: ActivityItem[] = []): UseActivityResult {
  const [activities, setActivities] = useState<ActivityItem[]>(staticActivities);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [total, setTotal] = useState(staticActivities.length);
  const [freshness, setFreshness] = useState("fresh");

  const fetchActivity = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      const response = await fetch("/api/v1/activity", {
        headers: {
          Accept: "application/json",
        },
        credentials: "include",
      });

      if (!response.ok) {
        // Fall back to static data
        console.warn(
          `[useActivity] Gateway returned ${response.status}, falling back to static data`
        );
        setActivities(staticActivities);
        setTotal(staticActivities.length);
        return;
      }

      const data: ActivityResponse = await response.json();
      setActivities(data.activities);
      setTotal(data.total);
      setFreshness(data.freshness);
    } catch (err) {
      const error = err instanceof Error ? err : new Error("Failed to fetch activity");
      setError(error);
      console.error("[useActivity] Error:", error);

      // Fall back to static data
      setActivities(staticActivities);
      setTotal(staticActivities.length);
    } finally {
      setIsLoading(false);
    }
  }, [staticActivities]);

  useEffect(() => {
    fetchActivity();
  }, [fetchActivity]);

  return {
    activities,
    isLoading,
    error,
    total,
    freshness,
    refetch: fetchActivity,
  };
}
