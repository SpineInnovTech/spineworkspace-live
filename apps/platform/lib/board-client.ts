"use client";

import useSWR, { mutate } from "swr";
import { BOARD_SCOPE_HEADER, boardScopeKey, type BoardScope } from "./board-scope";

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

const scopedFetcher = <T>(path: string, scope: string) => request<T>(path, {
  headers: { [BOARD_SCOPE_HEADER]: scope },
});

export function useBoardOverview(scope: string | null) {
  return useSWR<BoardOverview>(scope ? ["/overview", scope] as const : null, ([path, key]: readonly [string, string]) => scopedFetcher(path, key), {
    shouldRetryOnError: false,
    revalidateOnFocus: true,
  });
}

export function useBoardSurface(id: string | null, scope: string | null) {
  const path = id ? `/surfaces/${id}` : null;
  const key = path && scope ? [path, scope] as const : null;
  return useSWR<BoardSurface>(key, ([url, expectedScope]: readonly [string, string]) => scopedFetcher(url, expectedScope), {
    shouldRetryOnError: false,
    revalidateOnFocus: true,
  });
}

function useScopedBoardRead<T>(path: string | null, scope: BoardScope) {
  return useSWR<T>(path ? [path, boardScopeKey(scope)] as const : null, ([url, key]: readonly [string, string]) => scopedFetcher(url, key), {
    shouldRetryOnError: false,
    revalidateOnFocus: false,
  });
}

export function useConfigurationVersions(scope: BoardScope) {
  return useScopedBoardRead<{ workspaceId: string; asOf: string; versions: ConfigVersion[] }>("/configuration", scope);
}

export function useConfigVersion(id: string, scope: BoardScope) {
  return useScopedBoardRead<{ version: ConfigVersion }>(`/configuration/versions/${id}`, scope);
}

export function useConfigImpact(id: string, scope: BoardScope) {
  return useScopedBoardRead<{ preview: ConfigImpactPreview }>(`/configuration/versions/${id}/impact`, scope);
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

export function useBoardActor(scope: BoardScope) {
  return useScopedBoardRead<BoardActorView>("/actor", scope);
}

export function useVersionAudit(id: string, scope: BoardScope) {
  return useScopedBoardRead<{ events: import("@/lib/server/board/types").AuditEvent[] }>(
    `/configuration/versions/${id}/audit`,
    scope,
  );
}

export function useConnectionDetail(id: string, scope: string) {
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
      workspaceId: string;
      ownerId: string;
      ownerKind: string;
      provenanceSource: string;
      discoveredAt: string;
      authorityKind: string;
      capabilityVersion: string;
      updatedAt: string;
      revokedAt: string;
      authorityConfirmedAt: string;
      requestedScopes: string[];
      grantedScopes: string[];
      facts: Record<"connected" | "executable" | "ingestible" | "persistent", {
        state: "yes" | "no" | "unknown";
        reason: string;
        evidenceSource: string;
        observedAt: string;
      }>;
      grants: { id: string; status: string; scopes: string[]; grantedAt: string; expiresAt: string; revokedAt: string }[];
      consumers: { id: string; label: string; kind: string; status: string; addedAt: string; revokedAt: string }[];
      capabilityRoutes: { id: string; capabilityId: string; operation: string; riskClass: string; enabled: boolean; requiresApproval: boolean }[];
    };
    asOf: string;
    source: string;
  }>([`/connections/${encodeURIComponent(id)}`, scope] as const, ([path, key]: readonly [string, string]) => scopedFetcher(path, key), {
    shouldRetryOnError: false,
    revalidateOnFocus: true,
  });
}

async function refreshConfiguration(scope: BoardScope) {
  await Promise.all([
    mutate(["/configuration", boardScopeKey(scope)]),
    mutate(["/overview", boardScopeKey(scope)]),
    mutate((key) => Array.isArray(key) && typeof key[0] === "string" &&
      key[0].startsWith("/surfaces/") && key[1] === boardScopeKey(scope)),
  ]);
}

export async function saveDraft(scope: BoardScope, payload: Record<string, unknown>): Promise<ConfigVersion> {
  const result = await request<{ version: ConfigVersion }>("/configuration/drafts", {
    method: "POST",
    headers: { [BOARD_SCOPE_HEADER]: boardScopeKey(scope) },
    body: JSON.stringify({ payload }),
  });
  await refreshConfiguration(scope);
  return result.version;
}

export async function validateConfigVersion(scope: BoardScope, id: string) {
  const result = await request<{ version: ConfigVersion; validation: unknown }>(
    `/configuration/versions/${id}/validate`,
    { method: "POST", headers: { [BOARD_SCOPE_HEADER]: boardScopeKey(scope) } }
  );
  await refreshConfiguration(scope);
  return result;
}

export async function activateConfigVersion(scope: BoardScope, id: string, preview: ConfigImpactPreview) {
  const result = await request<{ version: ConfigVersion; applied: boolean; detail: string }>(
    `/configuration/versions/${id}/activate`,
    { method: "POST", headers: { [BOARD_SCOPE_HEADER]: boardScopeKey(scope) },
      body: JSON.stringify({ payloadHash: preview.payloadHash, expectedActiveVersionId: preview.activeVersionId,
        expectedRuntimeRevision: preview.runtimeRevision }) }
  );
  await refreshConfiguration(scope);
  return result;
}

export async function rollbackConfigVersion(scope: BoardScope, id: string): Promise<ConfigVersion> {
  const result = await request<{ version: ConfigVersion }>(
    `/configuration/versions/${id}/rollback`,
    { method: "POST", headers: { [BOARD_SCOPE_HEADER]: boardScopeKey(scope) } }
  );
  await refreshConfiguration(scope);
  return result.version;
}

export async function observeActiveConfig(scope: BoardScope) {
  const result = await request<{ version: ConfigVersion | null; observation: unknown }>(
    "/configuration/observe",
    { method: "POST", headers: { [BOARD_SCOPE_HEADER]: boardScopeKey(scope) } }
  );
  await refreshConfiguration(scope);
  return result;
}
