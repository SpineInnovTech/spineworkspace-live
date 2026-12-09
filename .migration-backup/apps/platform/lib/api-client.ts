"use client";

import useSWR, { mutate } from "swr";
import { consolePath } from "@/lib/console-path";

import type { WorkspaceDiscoveryProjection } from "@spineworkspace/projection-contracts";

// Re-export for consumers that only import from this client.
export type { WorkspaceDiscoveryProjection } from "@spineworkspace/projection-contracts";

/**
 * Typed frontend client for the shared platform API.
 *
 * The Console talks to its /api/v1 surface with its own administrator session
 * (ADR-2026-11-20-01), verified by the Gateway on every request. Legacy
 * Console API keys are retired.
 * SWR deduplicates requests and keeps state in sync between components.
 */

// ---------------------------------------------------------------------------
// Shared types (mirror the API route responses)
// ---------------------------------------------------------------------------

export interface ApiKeySummary {
  id: string;
  name: string;
  prefix: string;
  scopes: string[];
  createdBy: string;
  createdAt: string;
  lastUsedAt: string | null;
  revokedAt: string | null;
}

export interface SharedConnection {
  provider: string;
  tenantId: string;
  status: "connected" | "error" | "revoked";
  authType: "oauth" | "api-key";
  connectedBy: string;
  connectedAt: string;
  usedByApps: string[];
  scopes: string[];
}

export interface SessionInfo {
  authenticated: boolean;
  userId?: string;
  tenantId?: string;
  profile?: string;
  via?: string;
}

class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(consolePath(`/api/v1${path}`), {
    ...init,
    headers: {
      "content-type": "application/json",
      ...init?.headers,
    },
  });

  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const body = (await res.json()) as { error?: string };
      if (body.error) message = body.error;
    } catch {
      // keep default message
    }
    throw new ApiError(message, res.status);
  }

  return res.json() as Promise<T>;
}

const fetcher = <T>(path: string) => request<T>(path);

// ---------------------------------------------------------------------------
// Session
// ---------------------------------------------------------------------------

export function useSession() {
  return useSWR<SessionInfo>("/auth/session", fetcher, {
    shouldRetryOnError: false,
  });
}

/** Ends the Console session only; a Workbench session on this browser is untouched. */
export async function signOut(): Promise<void> {
  await request("/auth/session", { method: "DELETE" });
  await mutate("/auth/session");
}

// ---------------------------------------------------------------------------
// API keys
// ---------------------------------------------------------------------------

interface KeysResponse {
  keys: ApiKeySummary[];
  availableScopes: string[];
}

export function useApiKeys() {
  return useSWR<KeysResponse>("/keys", fetcher);
}

export async function createKey(input: {
  name: string;
  scopes: string[];
  environment?: "live" | "test";
}): Promise<{ key: ApiKeySummary; plaintext: string }> {
  const result = await request<{ key: ApiKeySummary; plaintext: string }>("/keys", {
    method: "POST",
    body: JSON.stringify(input),
  });
  await mutate("/keys");
  return result;
}

export async function revokeKey(keyId: string): Promise<void> {
  await request(`/keys/${keyId}`, { method: "DELETE" });
  await mutate("/keys");
}

// ---------------------------------------------------------------------------
// Shared connections
// ---------------------------------------------------------------------------

interface ConnectionsResponse {
  connections: SharedConnection[];
}

export function useSharedConnections() {
  return useSWR<ConnectionsResponse>("/connections", fetcher);
}

/**
 * Connect a provider once for the whole tenant. If it is already connected
 * by any app, the existing shared connection is reused — no duplicate grant.
 */
export async function connectProvider(
  provider: string,
  appId = "platform"
): Promise<SharedConnection> {
  const result = await request<{ connection: SharedConnection }>("/connections", {
    method: "POST",
    body: JSON.stringify({ provider, appId }),
  });
  await mutate("/connections");
  return result.connection;
}

export async function disconnectProvider(provider: string): Promise<void> {
  await request(`/connections/${provider}`, { method: "DELETE" });
  await mutate("/connections");
}

// ---------------------------------------------------------------------------
// Workspace discovery
//
// The canonical first browser read — resolves tenant, workspace, role,
// entitlements, capabilities, connectors and server-authoritative navigation.
// Every surface calls this once after authentication instead of computing
// its own identity/capability state.
// ---------------------------------------------------------------------------

/**
 * useWorkspaceDiscovery — fetches the canonical workspace discovery projection.
 *
 * @param enabled Pass `false` (or an unauthenticated SWR null-key pattern)
 *   to skip fetching until the session is confirmed.
 */
export function useWorkspaceDiscovery(enabled = true) {
  return useSWR<WorkspaceDiscoveryProjection>(enabled ? "/workspace/discovery" : null, fetcher, {
    // Respect freshUntil from the projection — default 5 min dedupe window.
    dedupingInterval: 5 * 60 * 1000,
    shouldRetryOnError: false,
    revalidateOnFocus: false,
  });
}

export async function refreshWorkspaceDiscovery(): Promise<void> {
  await mutate("/workspace/discovery");
}
