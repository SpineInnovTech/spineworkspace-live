"use client";

import { useEffect, useState, useCallback } from "react";
/** Spine entity as returned by the projection BFF route. */
export interface SpineEntity {
  id: string;
  type: string;
  title: string;
  name?: string;
  status: string;
  stage?: string;
  owner?: string;
  metric?: string;
  updatedAt: string;
  signals?: { id: string; type: string; severity: string; summary: string }[];
}

export interface LiveProjectionResponse {
  projectionId: string;
  title: string;
  entities: SpineEntity[];
  metrics: { label: string; value: string; detail?: string }[];
  activeSignals: number;
  pendingProposals: number;
  lastSyncedAt: string;
}

async function bff<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(path, {
    ...init,
    headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
  });
  if (!res.ok) {
    const text = await res.text().catch(() => res.statusText);
    throw new Error(`Request failed (${res.status}): ${text || res.statusText}`);
  }
  return res.json() as Promise<T>;
}
import type { ProjectionRecord } from "@/components/projections/projection-surfaces";

export interface UseLiveProjectionState {
  data: LiveProjectionResponse | null;
  records: ProjectionRecord[];
  isLoading: boolean;
  error: Error | null;
  refresh: () => Promise<void>;
  approveProposal: (proposalId: string) => Promise<boolean>;
  rejectProposal: (proposalId: string, rationale: string) => Promise<boolean>;
}

export function useLiveProjection(slug: string): UseLiveProjectionState {
  const [data, setData] = useState<LiveProjectionResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchProjection = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await bff<LiveProjectionResponse>(`/api/projections/${encodeURIComponent(slug)}`);
      setData(res);
    } catch (err: unknown) {
      setError(err instanceof Error ? err : new Error("Failed to load live projection"));
    } finally {
      setIsLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    fetchProjection();
    // Refresh interval every 30s
    const interval = setInterval(fetchProjection, 30000);
    return () => clearInterval(interval);
  }, [fetchProjection]);

  const approveProposal = useCallback(
    async (proposalId: string): Promise<boolean> => {
      try {
        await bff(`/api/proposals/${encodeURIComponent(proposalId)}/approve`, {
          method: "POST",
          body: JSON.stringify({ rationale: "Approved via Workbench" }),
        });
        await fetchProjection();
        return true;
      } catch (err) {
        console.error("Failed to approve proposal:", err);
        return false;
      }
    },
    [fetchProjection]
  );

  const rejectProposal = useCallback(
    async (proposalId: string, rationale: string): Promise<boolean> => {
      try {
        await bff(`/api/proposals/${encodeURIComponent(proposalId)}/reject`, {
          method: "POST",
          body: JSON.stringify({ rationale }),
        });
        await fetchProjection();
        return true;
      } catch (err) {
        console.error("Failed to reject proposal:", err);
        return false;
      }
    },
    [fetchProjection]
  );

  // Map live Spine entities to ProjectionRecord view model
  const records: ProjectionRecord[] = (data?.entities || []).map((entity) => ({
    id: entity.id,
    title: entity.title || entity.name || entity.id,
    type: entity.type || "work_item",
    status: entity.status || "Active",
    owner: entity.owner || "Unassigned",
    updated: formatRelativeTime(entity.updatedAt),
    stage: entity.stage || "Active",
    metric: entity.metric || (entity.signals ? `${entity.signals.length} signals` : undefined),
  }));

  return {
    data,
    records,
    isLoading,
    error,
    refresh: fetchProjection,
    approveProposal,
    rejectProposal,
  };
}

function formatRelativeTime(dateStr?: string): string {
  if (!dateStr) return "recently";
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMinutes = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMinutes / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMinutes < 1) return "just now";
  if (diffMinutes < 60) return `${diffMinutes}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays === 1) return "Yesterday";
  return `${diffDays}d ago`;
}
