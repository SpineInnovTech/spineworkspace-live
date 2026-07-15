/**
 * Reads placement-aware interventions from the Continuity Bridge.
 *
 * There is deliberately no local heuristic fallback. An empty response means
 * the Workbench stays quiet, which is a valid and often preferable outcome.
 */
"use client";

import { useEffect, useMemo, useState } from "react";
import type {
  TwinIntervention,
  WorkbenchContextEvent,
  WorkbenchContinuityResponse,
} from "@integratewise/types";
import { resolveWorkbenchContinuity } from "@/lib/continuity-bridge-client";
import { useActiveContext } from "./active-context-provider";

export interface TwinPlacementQuery {
  surface?: string;
  anchor?: string;
  enabled?: boolean;
}

/**
 * A work event can have several semantic placements (for example a deal header,
 * risk callout, and next-step area). Resolve its Continuity Bundle once, then
 * let each placement filter the same grounded response. This keeps a composed
 * canvas quiet and avoids multiplying Bridge calls as a view gains slots.
 */
type ResolutionCacheEntry = {
  response?: WorkbenchContinuityResponse | null;
  pending?: Promise<void>;
  listeners: Set<(response: WorkbenchContinuityResponse | null) => void>;
};

const resolutionCache = new Map<string, ResolutionCacheEntry>();
const MAX_CACHED_EVENTS = 24;

function resolutionKey(event: WorkbenchContextEvent): string {
  return [event.eventId, event.correlationId || "", event.occurredAt].join(":");
}

function trimResolutionCache(): void {
  while (resolutionCache.size > MAX_CACHED_EVENTS) {
    const oldest = resolutionCache.entries().next().value as
      | [string, ResolutionCacheEntry]
      | undefined;
    if (!oldest) return;
    const [key, entry] = oldest;
    if (entry.pending || entry.listeners.size > 0) return;
    resolutionCache.delete(key);
  }
}

function resolveSharedContinuity(event: WorkbenchContextEvent): ResolutionCacheEntry {
  const key = resolutionKey(event);
  let entry = resolutionCache.get(key);
  if (entry) return entry;

  entry = { listeners: new Set() };
  resolutionCache.set(key, entry);
  const currentEntry = entry;

  currentEntry.pending = resolveWorkbenchContinuity(event)
    .then((response) => {
      currentEntry.response = response;
      currentEntry.listeners.forEach((listener) => listener(response));
    })
    .catch(() => {
      // The browser adapter is already deliberately quiet on failures. Keep
      // this defensive branch for future adapters that may reject directly.
      currentEntry.response = null;
      currentEntry.listeners.forEach((listener) => listener(null));
    })
    .finally(() => {
      currentEntry.pending = undefined;
      trimResolutionCache();
    });

  trimResolutionCache();
  return currentEntry;
}

function shouldResolve(eventType: string): boolean {
  // Opening a view is a valid prefetch moment. The Bridge still owns the
  // rendering decision: it may return an empty intervention list, which keeps
  // the canvas quiet while allowing prepared work to appear on arrival.
  return Boolean(eventType);
}

function matchesPlacement(intervention: TwinIntervention, query: TwinPlacementQuery): boolean {
  if (!query.surface) return true;
  if (intervention.placement.surface !== query.surface) return false;
  return (
    !query.anchor ||
    !intervention.placement.anchor ||
    intervention.placement.anchor === query.anchor
  );
}

/**
 * Returns only grounded interventions matching a semantic Workbench slot.
 * Views may call it without a slot during migration, but new work should always
 * supply one so intelligence appears with the work it concerns.
 */
export function useTwinInterventions(query: TwinPlacementQuery = {}): TwinIntervention[] {
  const { latestEvent } = useActiveContext();
  const [response, setResponse] = useState<WorkbenchContinuityResponse | null>(null);
  const eventKey = useMemo(
    () => resolutionKey(latestEvent),
    [latestEvent.correlationId, latestEvent.eventId, latestEvent.occurredAt]
  );

  useEffect(() => {
    if (query.enabled === false || !shouldResolve(latestEvent.eventType)) {
      setResponse(null);
      return;
    }

    setResponse(null);
    const entry = resolveSharedContinuity(latestEvent);
    const receive = (next: WorkbenchContinuityResponse | null) => setResponse(next);
    entry.listeners.add(receive);

    if ("response" in entry) receive(entry.response ?? null);

    return () => {
      entry.listeners.delete(receive);
    };
  }, [eventKey, latestEvent, query.enabled]);

  return useMemo(
    () =>
      (response?.interventions || []).filter((intervention) =>
        matchesPlacement(intervention, query)
      ),
    [query, response]
  );
}
