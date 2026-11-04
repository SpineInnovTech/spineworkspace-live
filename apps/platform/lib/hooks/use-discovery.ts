"use client";
import useSWR from "swr";
import type { WorkspaceDiscoveryProjection } from "@spineworkspace/projection-contracts";
export type DiscoveryState = "loading" | "unauthenticated" | "no-membership" | "error" | "ready";
export interface UseDiscoveryResult {
  discovery: WorkspaceDiscoveryProjection | null;
  state: DiscoveryState;
  error: Error | null;
  isLoading: boolean;
  mutate: () => Promise<void>;
}
async function fetcher<T>(url: string): Promise<T> {
  const res = await fetch(url, { credentials: "include", cache: "no-store" });
  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as { error?: string } | null;
    const err = new Error(body?.error ?? `Request failed (${res.status})`) as Error & { status: number };
    (err as unknown as Record<string, number>).status = res.status;
    throw err;
  }
  return res.json() as Promise<T>;
}
export function useDiscovery(): UseDiscoveryResult {
  const { data, error, mutate, isLoading } = useSWR<WorkspaceDiscoveryProjection>("/api/v1/workspace/discovery", fetcher, { shouldRetryOnError: false, revalidateOnFocus: false, dedupingInterval: 5 * 60 * 1000 });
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
