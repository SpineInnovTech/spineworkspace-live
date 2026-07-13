/**
 * Route-level continuity observer.
 *
 * This lives directly inside ActiveContextProvider so every L1 category emits
 * the same typed focus event without relying on a global event bus or adding a
 * visible AI surface to the shell.
 */
"use client";

import { useEffect, useRef } from "react";
import { useActiveContext } from "./active-context-provider";
import type { WorkbenchSlotContext } from "./workbench-intelligence-slots";

export interface WorkbenchContextObserverProps extends WorkbenchSlotContext {
  /** Work vs. Personal is distinct from the role domain and helps route context. */
  category?: string;
}

/**
 * Publishes a single baseline `view.opened` reference for each route/view
 * transition. It returns null by design: route observation is infrastructure,
 * not another surface in the person's work.
 */
export function WorkbenchContextObserver({
  route,
  viewId,
  domain,
  view,
  category,
}: WorkbenchContextObserverProps) {
  const { publishContext } = useActiveContext();
  const lastPublished = useRef<string | null>(null);

  const publicationKey = [route, viewId, domain, view, category].filter(Boolean).join("|");

  useEffect(() => {
    if (!route || !viewId || lastPublished.current === publicationKey) return;

    lastPublished.current = publicationKey;
    publishContext({
      route,
      viewId,
      contextType: "workbench-view",
      contextId: `${category || domain || "workspace"}:${viewId}`,
      eventType: "view.opened",
      metadata: {
        domain,
        view: view || category,
        source: "workspace-shell",
      },
    });
  }, [category, domain, publicationKey, publishContext, route, view, viewId]);

  return null;
}
