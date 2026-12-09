"use client";
import useSWR from "swr";
import type { WorkspaceDiscoveryProjection } from "@spineworkspace/projection-contracts";
import { BOARD_SCOPE_HEADER, boardScopeKey } from "@/lib/board-scope";
export type DiscoveryState = "loading" | "unauthenticated" | "no-membership" | "error" | "ready";
export interface UseDiscoveryResult {
  discovery: WorkspaceDiscoveryProjection | null;
  state: DiscoveryState;
  error: Error | null;
  isLoading: boolean;
  mutate: () => Promise<void>;
}
async function fetcher<T>(url: string, scope: DiscoveryScope): Promise<T> {
  const res = await fetch(url, {
    credentials: "include",
    cache: "no-store",
    headers: { [BOARD_SCOPE_HEADER]: boardScopeKey(scope) },
  });
  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as { error?: string } | null;
    const err = new Error(body?.error ?? `Request failed (${res.status})`) as Error & { status: number };
    (err as unknown as Record<string, number>).status = res.status;
    throw err;
  }
  return res.json() as Promise<T>;
}
export type DiscoveryScope = Pick<WorkspaceDiscoveryProjection, "tenantId" | "workspaceId" | "userId">;

export function useDiscovery(scope: DiscoveryScope): UseDiscoveryResult {
  const { tenantId, workspaceId, userId } = scope;
  const { data, error, mutate, isLoading } = useSWR<WorkspaceDiscoveryProjection>(
    ["/api/v1/workspace/discovery", tenantId, workspaceId, userId],
    async ([url]: [string, string, string, string]) => {
      const projection = await fetcher<WorkspaceDiscoveryProjection>(url, scope);
      if (projection.tenantId !== tenantId || projection.workspaceId !== workspaceId || projection.userId !== userId) {
        throw new Error("Discovery did not match the current workspace.");
      }
      return projection;
    },
    { shouldRetryOnError: false, revalidateOnFocus: false }
  );
  let state: DiscoveryState = "loading";
  if (!isLoading) {
    if (error) {
      const status = (error as unknown as Record<string, number>).status;
      if (status === 401) state = "unauthenticated";
      else if (status === 403) state = "no-membership";
      else state = "error";
    } else if (data) { state = "ready"; } else { state = "error"; }
  }
  return { discovery: data ?? null, state, error: error ?? null, isLoading, mutate: async () => { await mutate(); } };
}
