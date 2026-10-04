"use client";

/**
 * SpineWorkspace platform Hooks
 *
 * SWR-backed React hooks for the SpineWorkspace platform API.
 * All mutations revalidate the connector list so UI stays in sync.
 *
 * Source repo: github.com/nirmalprice-netizen/spineworkspace-live
 */

import { useCallback, useState } from "react";
import useSWR, { mutate as globalMutate } from "swr";
import {
  SpineWorkspacePlatformClient,
  PlatformClientError,
  type PlatformConnector,
  type ConnectInitResponse,
} from "./client";

const CONNECTORS_KEY = "platform/connectors";

// ── Client singleton (browser-safe) ──────────────────────────────────────────

function useClient(): SpineWorkspacePlatformClient {
  const [client] = useState(
    () =>
      new SpineWorkspacePlatformClient(
        process.env.NEXT_PUBLIC_TENANT_ID || "iw-customer-zero"
        // Token is injected by the proxy server-side; no need to pass here
      )
  );
  return client;
}

// ── useConnectors ─────────────────────────────────────────────────────────────

/**
 * Fetches the live list of connectors from the SpineWorkspace platform.
 * Falls back gracefully when the gateway is unreachable (preview / dev mode).
 */
export function usePlatformConnectors() {
  const client = useClient();

  const { data, isLoading, error, mutate } = useSWR<PlatformConnector[], Error>(
    CONNECTORS_KEY,
    async () => {
      try {
        return await client.listConnectors();
      } catch (err) {
        // A denial must never render as an empty catalog — surface it. Only
        // genuine outages fall back to empty (local dev / preview mode).
        if (err instanceof PlatformClientError && (err.status === 401 || err.status === 403)) {
          throw err;
        }
        return [];
      }
    },
    {
      revalidateOnFocus: false,
      dedupingInterval: 30 * 1000,
      refreshInterval: 60 * 1000, // poll every 60s for live status
      fallbackData: [],
    }
  );

  return {
    connectors: data ?? [],
    isLoading,
    error,
    /** Map of provider id → connector (quick lookup) */
    connectorsByProvider: (data ?? []).reduce<Record<string, PlatformConnector>>((acc, c) => {
      acc[c.provider] = c;
      return acc;
    }, {}),
    mutate,
  };
}

// ── useConnectProvider ────────────────────────────────────────────────────────

interface ConnectState {
  isConnecting: boolean;
  error: string | null;
  initData: ConnectInitResponse | null;
}

/**
 * Initiate a connection to a provider.
 * For OAuth providers, opens the auth URL in a popup window and listens
 * for the callback message. For API key providers, returns `null` authUrl
 * and the consumer renders a form instead.
 */
export function useConnectProvider() {
  const client = useClient();
  const [state, setState] = useState<ConnectState>({
    isConnecting: false,
    error: null,
    initData: null,
  });

  const connect = useCallback(
    async (provider: string): Promise<ConnectInitResponse | null> => {
      setState({ isConnecting: true, error: null, initData: null });

      try {
        const result = await client.connectProvider(provider);
        setState({ isConnecting: false, error: null, initData: result });

        // OAuth: open popup and wait for redirect callback message
        if (result.authUrl) {
          const popup = window.open(
            result.authUrl,
            `iw-oauth-${provider}`,
            "width=600,height=700,top=100,left=200"
          );

          await new Promise<void>((resolve, reject) => {
            const timer = setInterval(() => {
              if (popup?.closed) {
                clearInterval(timer);
                resolve();
              }
            }, 500);

            const handler = (e: MessageEvent) => {
              if (e.data?.type === "iw:oauth:success" && e.data.provider === provider) {
                clearInterval(timer);
                window.removeEventListener("message", handler);
                // Revalidate after successful OAuth
                globalMutate(CONNECTORS_KEY);
                resolve();
              }
              if (e.data?.type === "iw:oauth:error") {
                clearInterval(timer);
                window.removeEventListener("message", handler);
                reject(new Error(e.data.message || "OAuth failed"));
              }
            };
            window.addEventListener("message", handler);

            // Timeout after 5 minutes
            setTimeout(
              () => {
                clearInterval(timer);
                window.removeEventListener("message", handler);
                resolve();
              },
              5 * 60 * 1000
            );
          });

          // Revalidate after popup closes
          await globalMutate(CONNECTORS_KEY);
        }

        return result;
      } catch (err) {
        const message = err instanceof Error ? err.message : "Connection failed";
        setState({ isConnecting: false, error: message, initData: null });
        return null;
      }
    },
    [client]
  );

  const reset = useCallback(() => {
    setState({ isConnecting: false, error: null, initData: null });
  }, []);

  return { ...state, connect, reset };
}

// ── useDisconnectConnector ────────────────────────────────────────────────────

export function useDisconnectConnector() {
  const client = useClient();
  const [disconnecting, setDisconnecting] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const disconnect = useCallback(
    async (connectorId: string, provider: string) => {
      setDisconnecting(connectorId);
      setError(null);

      try {
        await client.disconnectConnector(connectorId, provider);
        // Revalidate connector list after disconnect
        await globalMutate(CONNECTORS_KEY);
      } catch (err) {
        const message = err instanceof Error ? err.message : "Disconnect failed";
        setError(message);
        throw err;
      } finally {
        setDisconnecting(null);
      }
    },
    [client]
  );

  return { disconnect, disconnecting, error };
}

// ── useTriggerSync ────────────────────────────────────────────────────────────

export function useTriggerSync() {
  const client = useClient();
  const [syncing, setSyncing] = useState<string | null>(null);

  const triggerSync = useCallback(
    async (provider: string, connectorId: string) => {
      setSyncing(connectorId);
      try {
        await client.triggerSync(provider, connectorId);
        // Poll connector status more aggressively after sync trigger
        setTimeout(() => globalMutate(CONNECTORS_KEY), 2000);
        setTimeout(() => globalMutate(CONNECTORS_KEY), 8000);
      } finally {
        setSyncing(null);
      }
    },
    [client]
  );

  return { triggerSync, syncing };
}

// ── usePlatformHealth ─────────────────────────────────────────────────────────

export function usePlatformHealth() {
  const client = useClient();

  const { data, isLoading } = useSWR(
    "platform/health",
    async () => {
      try {
        return await client.health();
      } catch {
        return { status: "offline" };
      }
    },
    {
      revalidateOnFocus: false,
      refreshInterval: 30 * 1000,
      fallbackData: { status: "unknown" },
    }
  );

  return {
    status: data?.status ?? "unknown",
    isOnline: data?.status === "ok" || data?.status === "healthy",
    isLoading,
  };
}

// ── usePlatformDiscovery ──────────────────────────────────────────────────────

export function usePlatformDiscovery() {
  const { data, isLoading, error, mutate } = useSWR<any>(
    "platform/discovery",
    async () => {
      try {
        const res = await fetch("/api/platform/v1/platform/discovery");
        if (!res.ok) throw new Error("Discovery unavailable");
        return await res.json();
      } catch {
        return null;
      }
    },
    {
      revalidateOnFocus: false,
      dedupingInterval: 60 * 1000,
      fallbackData: null,
    }
  );

  return {
    discovery: data?.data ?? data,
    isLoading,
    error,
    mutate,
  };
}

// ── usePlatformCatalog ────────────────────────────────────────────────────────

export function usePlatformCatalog() {
  const { data, isLoading, error } = useSWR<any>(
    "platform/catalog",
    async () => {
      try {
        const res = await fetch("/api/platform/v1/platform/catalog");
        if (!res.ok) throw new Error("Catalog unavailable");
        return await res.json();
      } catch {
        return null;
      }
    },
    {
      revalidateOnFocus: false,
      dedupingInterval: 120 * 1000,
      fallbackData: null,
    }
  );

  return {
    catalog: data?.data ?? data,
    isLoading,
    error,
  };
}

// ── useWorkspaceDiscovery ────────────────────────────────────────────────────

/**
 * Fetches the tenant-scoped WorkspaceDiscoveryResponse from the BFF route.
 * The BFF composes principal, tenant, connector, spine, governance, signal,
 * and continuity state server-side — the frontend never aggregates raw APIs.
 *
 * 401/403 are surfaced as auth errors, not retried as transient failures.
 */
export function useWorkspaceDiscovery() {
  const {
    data: workspace,
    error,
    isLoading,
    mutate,
  } = useSWR<import("./types").WorkspaceDiscoveryResponse, Error>(
    "workspace/discovery",
    async () => {
      const res = await fetch("/api/platform/v1/workspace");
      if (res.status === 401 || res.status === 403) {
        const err = new Error(
          res.status === 401 ? "Authentication required" : "Not authorized for this workspace"
        );
        (err as any).status = res.status;
        throw err;
      }
      if (!res.ok) throw new Error(`Workspace discovery failed (${res.status})`);
      return res.json();
    },
    {
      revalidateOnFocus: false,
      dedupingInterval: 60 * 1000,
      shouldRetryOnError: (err: Error) =>
        (err as any).status !== 401 && (err as any).status !== 403,
    }
  );

  return {
    data: workspace,
    error,
    isLoading,
    refresh: mutate,
  };
}

// ── useActionLedger ──────────────────────────────────────────────────────────

export interface ActionLedgerResponse {
  version: "v1";
  generatedAt: string;
  correlationId: string;
  items: import("./action-ledger").ActionLedgerEntry[];
  source: "canonical" | "unavailable";
  reason?: string;
}

/**
 * Fetches the operator Action Ledger (proposal -> approval -> execution ->
 * reconciliation). Degraded upstream state is surfaced via `source`/`reason`
 * rather than an empty list that could read as "no governed actions".
 */
export function useActionLedger() {
  const { data, error, isLoading, mutate } = useSWR<ActionLedgerResponse, Error>(
    "actions/ledger",
    async () => {
      const res = await fetch("/api/platform/v1/actions/ledger");
      if (!res.ok) throw new Error(`Action ledger failed (${res.status})`);
      return res.json();
    },
    {
      revalidateOnFocus: false,
      dedupingInterval: 30 * 1000,
    }
  );

  return {
    ledger: data,
    error,
    isLoading,
    refresh: mutate,
  };
}
