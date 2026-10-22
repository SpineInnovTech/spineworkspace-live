"use client";

export * from "@/hooks/use-workspace-entities";

export type WorkspaceEntitiesBatch = Record<string, any[]>;

export interface UseWorkspaceEntitiesBatchResult {
  data: WorkspaceEntitiesBatch;
  isLoading: boolean;
  error: Error | null;
  refetch: () => void;
}
