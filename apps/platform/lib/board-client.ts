"use client";

import useSWR, { mutate } from "swr";

import type {
  BoardOverview,
  BoardSurface,
  ConfigImpactPreview,
  ConfigVersion,
} from "@/lib/server/board/types";

/**
 * Typed browser client for the Platform Board API.
 *
 * The client never decides authorization: it renders whatever the server
 * answered, including `denied`, `unavailable` and `not_configured`.
 */

export type {
  BoardOverview,
  BoardSurface,
  BoardSummary,
  BoardRow,
  BoardColumn,
  BoardSurfaceState,
  ConfigVersion,
  ConfigImpactPreview,
  ConfigValidation,
  ConfigObservation,
  AuditEvent,
} from "@/lib/server/board/types";

export class BoardApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly code: string,
    readonly reason?: string
  ) {
    super(message);
    this.name = "BoardApiError";
  }
}

interface Envelope<T> {
  ok: boolean;
  data?: T;
  error?: { code: string; message: string; reason?: string };
  traceId: string;
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`/api/v1/board${path}`, {
    ...init,
    credentials: "include",
    cache: "no-store",
    headers: {
      "content-type": "application/json",
      ...init?.headers,
    },
  });

  let envelope: Envelope<T> | null = null;
  try {
    envelope = (await response.json()) as Envelope<T>;
  } catch {
    envelope = null;
  }

  if (!response.ok || !envelope?.ok) {
    throw new BoardApiError(
      envelope?.error?.message ?? `Request failed (${response.status})`,
      response.status,
      envelope?.error?.code ?? "request_failed",
      envelope?.error?.reason
    );
  }

  return envelope.data as T;
}

const fetcher = <T>(path: string) => request<T>(path);

export function useBoardOverview() {
  return useSWR<BoardOverview>("/overview", fetcher, {
    shouldRetryOnError: false,
    revalidateOnFocus: false,
  });
}

export function useBoardSurface(id: string | null, scope?: string) {
  const path = id ? `/surfaces/${id}` : null;
  const key = path && scope ? [path, scope] as const : path;
  return useSWR<BoardSurface>(key, (key: string | readonly [string, string]) =>
    fetcher(typeof key === "string" ? key : key[0]), {
    shouldRetryOnError: false,
    revalidateOnFocus: false,
  });
}

export function useConfigurationVersions() {
  return useSWR<{ workspaceId: string; asOf: string; versions: ConfigVersion[] }>(
    "/configuration",
    fetcher,
    { shouldRetryOnError: false, revalidateOnFocus: false }
  );
}

export function useConfigVersion(id: string | null) {
  return useSWR<{ version: ConfigVersion }>(id ? `/configuration/versions/${id}` : null, fetcher, {
    shouldRetryOnError: false,
    revalidateOnFocus: false,
  });
}

export function useConfigImpact(id: string | null) {
  return useSWR<{ preview: ConfigImpactPreview }>(
    id ? `/configuration/versions/${id}/impact` : null,
    fetcher,
    { shouldRetryOnError: false, revalidateOnFocus: false }
  );
}

export interface BoardActorView {
  userId: string;
  tenantId: string;
  workspaceId: string;
  role: string;
  profile: string;
  via: string;
  permissions: string[];
  policyVersion: string;
}

export function useBoardActor() {
  return useSWR<BoardActorView>("/actor", fetcher, {
    shouldRetryOnError: false,
    revalidateOnFocus: false,
    dedupingInterval: 60_000,
  });
}

export function useVersionAudit(id: string | null) {
  return useSWR<{ events: import("@/lib/server/board/types").AuditEvent[] }>(
    id ? `/configuration/versions/${id}/audit` : null,
    fetcher,
    { shouldRetryOnError: false, revalidateOnFocus: false }
  );
}

export function useConnectionDetail(id: string | null) {
  return useSWR<{
    connection: {
      id: string;
      displayName: string;
      provider: string;
      authorizationStatus: string;
      health: string;
      kind: string;
      transport: string;
      custody: string;
      authorityConfirmedAt: string;
      requestedScopes: string[];
      grantedScopes: string[];
      facts: Record<"connected" | "executable" | "ingestible" | "persistent", {
        state: "yes" | "no" | "unknown";
        reason: string;
        evidenceSource: string;
        observedAt: string;
      }>;
      consumers: { label: string; kind: string; status: string }[];
      capabilityRoutes: { capabilityId: string; operation: string; enabled: boolean; requiresApproval: boolean }[];
    };
    asOf: string;
    source: string;
  }>(id ? `/connections/${encodeURIComponent(id)}` : null, fetcher, {
    shouldRetryOnError: false,
    revalidateOnFocus: false,
  });
}

async function refreshConfiguration() {
  await Promise.all([
    mutate("/configuration"),
    mutate("/overview"),
    mutate((key) => typeof key === "string" && key.startsWith("/surfaces/")),
  ]);
}

export async function saveDraft(payload: Record<string, unknown>): Promise<ConfigVersion> {
  const result = await request<{ version: ConfigVersion }>("/configuration/drafts", {
    method: "POST",
    body: JSON.stringify({ payload }),
  });
  await refreshConfiguration();
  return result.version;
}

export async function validateConfigVersion(id: string) {
  const result = await request<{ version: ConfigVersion; validation: unknown }>(
    `/configuration/versions/${id}/validate`,
    { method: "POST" }
  );
  await refreshConfiguration();
  return result;
}

export async function activateConfigVersion(id: string) {
  const result = await request<{ version: ConfigVersion; applied: boolean; detail: string }>(
    `/configuration/versions/${id}/activate`,
    { method: "POST" }
  );
  await refreshConfiguration();
  return result;
}

export async function rollbackConfigVersion(id: string): Promise<ConfigVersion> {
  const result = await request<{ version: ConfigVersion }>(
    `/configuration/versions/${id}/rollback`,
    { method: "POST" }
  );
  await refreshConfiguration();
  return result.version;
}

export async function observeActiveConfig() {
  const result = await request<{ version: ConfigVersion | null; observation: unknown }>(
    "/configuration/observe",
    { method: "POST" }
  );
  await refreshConfiguration();
  return result;
}
