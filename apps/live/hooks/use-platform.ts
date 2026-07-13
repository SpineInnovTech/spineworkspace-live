/**
 * usePlatform — React Hook for Platform Client
 *
 * Provides the singleton PlatformClient instance with loading/error state.
 * All frontend components should use this hook to access Platform capabilities.
 *
 * Usage:
 *   const { client, mode, isLoading, error } = usePlatform()
 *
 *   // Use sub-clients directly:
 *   const entities = await client.spine.listEntities({ type: "account" })
 *   const bundle = await client.continuity.getBundle()
 */

"use client";

import { useState, useEffect, useMemo } from "react";
import {
  getPlatformClient,
  type PlatformClient,
} from "@/lib/platform-client";
import {
  getPlatformMode,
  type PlatformMode,
} from "@/lib/platform-mode";

export interface UsePlatformResult {
  /** The singleton PlatformClient instance */
  client: PlatformClient;
  /** Current mode: "mock" or "remote" */
  mode: PlatformMode;
  /** Base URL for Platform API calls */
  baseUrl: string;
  /** Whether the initial session check is in progress */
  isLoading: boolean;
  /** Any error from the initial session check */
  error: string | null;
}

export function usePlatform(): UsePlatformResult {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const client = useMemo(() => getPlatformClient(), []);
  const mode = useMemo(() => getPlatformMode(), []);
  const baseUrl = useMemo(
    () =>
      mode === "remote"
        ? process.env.PLATFORM_API_URL ||
          "http://localhost:3000/api/platform/v1"
        : "/api/platform/v1",
    [mode]
  );

  useEffect(() => {
    let cancelled = false;

    async function checkSession() {
      try {
        // Quick health check — verify the Platform endpoint is reachable
        const response = await fetch(`${baseUrl}/auth/session`, {
          method: "GET",
          headers: { Accept: "application/json" },
          signal: AbortSignal.timeout(5000),
        });

        if (!cancelled) {
          if (response.ok) {
            setIsLoading(false);
          } else {
            // Session check failed but platform may still work
            console.warn(
              `[usePlatform] Session check returned ${response.status} — continuing in ${mode} mode`
            );
            setIsLoading(false);
          }
        }
      } catch (err) {
        if (!cancelled) {
          const message =
            err instanceof Error ? err.message : "Platform unavailable";
          console.warn(
            `[usePlatform] Session check failed: ${message} — continuing in ${mode} mode`
          );
          setError(message);
          setIsLoading(false);
        }
      }
    }

    checkSession();

    return () => {
      cancelled = true;
    };
  }, [baseUrl, mode]);

  return {
    client,
    mode,
    baseUrl,
    isLoading,
    error,
  };
}

/**
 * Convenience hook for a specific sub-client.
 *
 * Usage:
 *   const spine = useSpineClient()
 *   const entities = await spine.listEntities({ type: "account" })
 */
export function useSpineClient() {
  const { client } = usePlatform();
  return client.spine;
}

export function useMemoryClient() {
  const { client } = usePlatform();
  return client.memory;
}

export function useContinuityClient() {
  const { client } = usePlatform();
  return client.continuity;
}

export function useIntegrationClient() {
  const { client } = usePlatform();
  return client.integrations;
}

export function useCapabilityClient() {
  const { client } = usePlatform();
  return client.capabilities;
}

export function useAIClient() {
  const { client } = usePlatform();
  return client.ai;
}

export function useGovernanceClient() {
  const { client } = usePlatform();
  return client.governance;
}

export function useExecutionClient() {
  const { client } = usePlatform();
  return client.execution;
}

export function useAdminClient() {
  const { client } = usePlatform();
  return client.admin;
}
