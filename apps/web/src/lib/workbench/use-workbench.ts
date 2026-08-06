"use client";

/**
 * Workbench read hooks.
 *
 * Discovery is fetched once per tenant and the shell derives everything from
 * it, so the surface cannot disagree with the platform about what the user may
 * do. Nothing here re-derives access — the Gateway already decided visibility
 * and disabled-reasons, and a second opinion in the browser is how the two
 * drift apart.
 */

import { useMemo } from "react";
import { useQuery, type UseQueryResult } from "@tanstack/react-query";

import { queryKeys } from "../query-client";
import { fetchWorkspaceDiscovery, toReadFailure } from "./client";
import {
  capabilitiesWereResolved,
  visibleItems,
  type NavigationItem,
  type NavigationSection,
  type PlatformResponse,
  type WorkspaceDiscovery,
} from "./contract";

/** Discovery reflects policy and connector health, so hold it briefly. */
const DISCOVERY_STALE_MS = 15_000;

export function useWorkspaceDiscovery(
  tenantId?: string
): UseQueryResult<PlatformResponse<WorkspaceDiscovery>, unknown> {
  return useQuery({
    queryKey: queryKeys.workspaceDiscovery(tenantId),
    queryFn: fetchWorkspaceDiscovery,
    staleTime: DISCOVERY_STALE_MS,
    // A contract mismatch will not fix itself on retry; only transport will.
    retry: (failureCount, error) => toReadFailure(error).retryable && failureCount < 2,
  });
}

// ─── Derived shell state ─────────────────────────────────────────────────────

export interface WorkbenchShellState {
  /** Sections with `hidden` items removed. Order is the Gateway's. */
  sections: NavigationSection[];
  /** Items the Gateway disabled, with their stated reasons. */
  blockedItems: NavigationItem[];
  /** True when discovery reported it could not resolve capabilities. */
  capabilitiesUnresolved: boolean;
  /** Inputs that failed, as `[key, reason]`. Empty when everything resolved. */
  degradedInputs: Array<[string, string]>;
  /** True when no connector has been connected yet. */
  awaitingFirstConnector: boolean;
  /** True when the platform says context has never been hydrated. */
  awaitingHydration: boolean;
}

export function useWorkbenchShellState(
  response: PlatformResponse<WorkspaceDiscovery> | undefined
): WorkbenchShellState {
  return useMemo(() => {
    if (!response) {
      return {
        sections: [],
        blockedItems: [],
        capabilitiesUnresolved: false,
        degradedInputs: [],
        awaitingFirstConnector: false,
        awaitingHydration: false,
      };
    }

    const { data } = response;

    const sections = data.navigation
      .map((section) => ({ ...section, items: visibleItems(section) }))
      .filter((section) => section.items.length > 0);

    const blockedItems = sections.flatMap((section) =>
      section.items.filter((item) => item.visibility === "disabled")
    );

    return {
      sections,
      blockedItems,
      capabilitiesUnresolved: !capabilitiesWereResolved(response),
      degradedInputs: Object.entries(response.errors ?? {}),
      awaitingFirstConnector: data.connectors.connected === 0,
      awaitingHydration: !data.continuity.contextAvailable,
    };
  }, [response]);
}
