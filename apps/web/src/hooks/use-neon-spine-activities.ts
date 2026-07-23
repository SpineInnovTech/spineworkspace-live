/**
 * Gateway-backed operational work hook.
 *
 * The frontend does not receive a database credential and never chooses a
 * source connector. It requests the canonical Workbench activity projection
 * from Gateway → Spine, where tenant isolation and the sync approval boundary
 * are enforced.
 */

import { useCallback, useEffect, useState } from "react";
import { apiFetch } from "@/lib/api-client";

export type SpineActivityStatus = "todo" | "in_progress" | "review" | "done" | "cancelled";
export type SpineActivityPriority = "low" | "medium" | "high" | "critical";

export interface SpineActivity {
  id: string;
  type: "task" | "message" | "meeting" | "call" | "notification" | "approval";
  title: string;
  description: string | null;
  status: SpineActivityStatus;
  priority: SpineActivityPriority;
  dueAt: string | null;
  completedAt: string | null;
  assignedTo: string | null;
  relatedCanonicalId: string | null;
  source: string;
  syncState: "local_only" | "synced" | "pending_sync" | "conflict" | "failed";
  metadata: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
}

export interface CreateSpineActivityInput {
  title: string;
  description?: string;
  priority?: SpineActivityPriority;
  dueAt?: string;
  relatedCanonicalId?: string;
  metadata?: Record<string, unknown>;
}

export interface UpdateSpineActivityInput {
  title?: string;
  description?: string | null;
  status?: SpineActivityStatus;
  priority?: SpineActivityPriority;
  dueAt?: string | null;
  assignedTo?: string | null;
  relatedCanonicalId?: string | null;
  metadata?: Record<string, unknown>;
}

interface ActivitiesResponse {
  data: SpineActivity[];
}

export function useNeonSpineActivities() {
  const [activities, setActivities] = useState<SpineActivity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await apiFetch<ActivitiesResponse>(
        "/api/v1/spine/activities",
        {},
        "SpineActivities"
      );
      setActivities(response.data);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to load operational work");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const createActivity = useCallback(async (input: CreateSpineActivityInput) => {
    const response = await apiFetch<{ data: SpineActivity }>("/api/v1/spine/activities", {
      method: "POST",
      body: input,
    });
    setActivities((current) => [response.data, ...current]);
    return response.data;
  }, []);

  const updateActivity = useCallback(
    async (activityId: string, patch: UpdateSpineActivityInput) => {
      const response = await apiFetch<{ data: SpineActivity }>(
        `/api/v1/spine/activities/${activityId}`,
        {
          method: "PATCH",
          body: patch,
        }
      );
      setActivities((current) =>
        current.map((activity) => (activity.id === activityId ? response.data : activity))
      );
      return response.data;
    },
    []
  );

  return { activities, loading, error, refresh, createActivity, updateActivity };
}
