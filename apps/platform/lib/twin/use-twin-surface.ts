"use client";

import useSWR from "swr";

import { fetchEnvelope, type TwinClientOptions } from "./surface-client";
import type {
  TwinContextView,
  TwinSurfaceBootstrap,
  TwinWorkDetail,
  TwinWorkStatus,
} from "./surface-contract";

const LIVE_STATUSES: ReadonlySet<TwinWorkStatus> = new Set([
  "pending",
  "running",
  "awaiting_approval",
]);

export function useTwinBootstrap(options?: TwinClientOptions) {
  return useSWR(
    ["twin", "bootstrap", options?.base ?? ""],
    () => fetchEnvelope<TwinSurfaceBootstrap>("/bootstrap", options),
    { refreshInterval: 15_000, revalidateOnFocus: true }
  );
}

/** Durable Work is the source of truth: poll while live, stop when terminal. */
export function useTwinWork(workId: string | null, options?: TwinClientOptions) {
  return useSWR(
    workId ? ["twin", "work", options?.base ?? "", workId] : null,
    () => fetchEnvelope<TwinWorkDetail>(`/work/${encodeURIComponent(workId as string)}`, options),
    {
      refreshInterval: (latest) => {
        const status = latest?.data?.summary.status;
        return status && LIVE_STATUSES.has(status) ? 3_000 : 0;
      },
      revalidateOnFocus: true,
    }
  );
}

export function useTwinContext(entityRef: string | null, options?: TwinClientOptions) {
  const query = entityRef ? `?entityRef=${encodeURIComponent(entityRef)}` : "";
  return useSWR(["twin", "context", options?.base ?? "", entityRef ?? ""], () =>
    fetchEnvelope<TwinContextView>(`/context${query}`, options)
  );
}
