"use client";

import { useState, useEffect, useCallback } from "react";

export interface EntityRow {
  id: string;
  name: string;
  type: string;
  stage: string;
  freshness: "live" | "fresh" | "stale";
  source: string;
}

export interface ActiveContext {
  entityLabel: string;
  entityType: string;
  projectionId: string;
  twinSignal?: string;
  capabilities?: Array<{
    key: string;
    label: string;
    approval: "none" | "policy" | "human";
    risk: "low" | "medium" | "high";
  }>;
}

export interface Proposal {
  id: string;
  title: string;
  detail: string;
  capability: string;
  target: string;
  requestedBy: "Twin";
  requestedAt: string;
  pre: { authority: "pass" | "fail"; scope: "pass" | "fail"; policy: "pass" | "fail" };
  post: { risk: "low" | "medium" | "high"; evidence: "complete" | "partial"; confidence: number };
  state: "ALLOW_TO_PROPOSE" | "AWAIT_HUMAN_APPROVAL" | "HUMAN_APPROVED" | "DENY";
}

export interface ProjectionsData {
  entities: EntityRow[];
  activeContext: ActiveContext;
  proposals: Proposal[];
}

export function useProjections(opts?: { entityType?: string; limit?: number }): {
  data: ProjectionsData | null;
  isLoading: boolean;
  error: Error | null;
  refetch: () => Promise<void>;
} {
  const [data, setData] = useState<ProjectionsData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchProjections = useCallback(async () => {
    try {
      setIsLoading(true);

      const params = new URLSearchParams();
      if (opts?.entityType) params.set("entityType", opts.entityType);
      if (opts?.limit) params.set("limit", String(opts.limit));
      const qs = params.toString();

      const response = await fetch(`/api/v1/projections${qs ? `?${qs}` : ""}`, {
        headers: { Accept: "application/json" },
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error(`Projections failed: ${response.status}`);
      }

      const result = (await response.json()) as ProjectionsData;
      setData(result);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err : new Error("Unknown error"));
      setData(null);
    } finally {
      setIsLoading(false);
    }
  }, [opts?.entityType, opts?.limit]);

  useEffect(() => {
    fetchProjections();
  }, [fetchProjections]);

  return { data, isLoading, error, refetch: fetchProjections };
}
