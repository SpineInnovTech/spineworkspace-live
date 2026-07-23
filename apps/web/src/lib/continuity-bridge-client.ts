/**
 * Browser adapter for the IW-Continuity-Bridge.
 *
 * The browser sends only typed focus references. Gateway-authenticated platform
 * services resolve authority and compose the Continuity Bundle. A missing or
 * temporarily unavailable Bridge is intentionally quiet: normal work never
 * degrades into a local AI simulation.
 */

import type { WorkbenchContextEvent, WorkbenchContinuityResponse } from "@integratewise/types";
import { apiFetch } from "@/lib/api-client";

const BRIDGE_BASE = "/api/v1/continuity-bridge";
const PUBLISH_DEBOUNCE_MS = 180;

let publishTimer: ReturnType<typeof setTimeout> | undefined;
let pendingEvent: WorkbenchContextEvent | undefined;

export function isContinuityBridgeConfigured(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_API_BASE_URL);
}

/**
 * Persist the latest focus reference for cross-surface continuity. Rapid
 * navigation is coalesced so a person opening a table does not generate a
 * request per hover or click.
 */
export function publishActiveContext(event: WorkbenchContextEvent): void {
  if (!isContinuityBridgeConfigured()) return;

  pendingEvent = event;
  if (publishTimer) clearTimeout(publishTimer);

  publishTimer = setTimeout(() => {
    const latest = pendingEvent;
    pendingEvent = undefined;
    publishTimer = undefined;
    if (!latest) return;

    void apiFetch(
      `${BRIDGE_BASE}/active-context`,
      {
        method: "POST",
        body: { event: latest },
        timeout: 5_000,
      },
      "Continuity Bridge"
    ).catch(() => {
      // Context persistence improves continuity across surfaces, but it must
      // never interrupt the person's work or synthesize a client-side fallback.
    });
  }, PUBLISH_DEBOUNCE_MS);
}

/** Resolve a grounded response for a meaningful work event. */
export async function resolveWorkbenchContinuity(
  event: WorkbenchContextEvent,
  signal?: AbortSignal
): Promise<WorkbenchContinuityResponse | null> {
  if (!isContinuityBridgeConfigured()) return null;

  try {
    return await apiFetch<WorkbenchContinuityResponse>(
      `${BRIDGE_BASE}/resolve`,
      {
        method: "POST",
        body: { event },
        timeout: 8_000,
        signal,
      },
      "Continuity Bridge"
    );
  } catch {
    return null;
  }
}
