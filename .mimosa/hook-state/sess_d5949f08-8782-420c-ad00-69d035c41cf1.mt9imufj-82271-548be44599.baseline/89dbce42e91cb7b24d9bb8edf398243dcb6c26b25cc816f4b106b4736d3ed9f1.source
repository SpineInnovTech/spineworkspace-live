"use client";

import { useEffect, useState, useCallback } from "react";
import { gatewayClient, type SpineEntity, type LiveProjectionResponse } from "@/lib/gateway-client";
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
      const res = await gatewayClient.getProjection(slug);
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
        await gatewayClient.approveProposal(proposalId);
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
        await gatewayClient.rejectProposal(proposalId, rationale);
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
