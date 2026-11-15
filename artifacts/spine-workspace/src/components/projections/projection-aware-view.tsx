"use client";

/**
 * Projection-Aware View Wrapper
 *
 * Generic wrapper that handles projection state for ANY view.
 * Views wrapped in this component automatically get:
 * - LIVE: real projection data
 * - STALE: real data with freshness warning
 * - EMPTY: governed empty state (never fake data)
 * - UNAVAILABLE: governed unavailability (dev only shows preview)
 * - UNAUTHORIZED: governed access restriction
 * - ERROR: governed error state
 *
 * This is the single point where projection state meets view rendering.
 * Views do NOT need to implement their own state handling.
 */

import { type ReactNode } from "react";
import { useHydrateProjection } from "@/components/core/hydration/use-hydrate-projection";
import { shouldRenderView, shouldShowPreview } from "@/lib/projection-state";
import { ProjectionStateView } from "@/components/projections/projection-state-view";

interface ProjectionAwareViewProps {
  /** Projection ID to load */
  projectionId?: string;
  /** Children receive the projection data (only rendered when LIVE/STALE/preview) */
  children: (data: {
    isLive: boolean;
    isPreview: boolean;
    projectionData: Record<string, unknown> | null;
  }) => ReactNode;
  /** Optional entity type to extract from projection */
  entityType?: string;
}

export function ProjectionAwareView({
  projectionId,
  children,
}: ProjectionAwareViewProps) {
  const { data, status } = useHydrateProjection(projectionId);
  const isLive = shouldRenderView(status);
  const isPreview = shouldShowPreview(status);

  // In production: show governed state when projection is unavailable
  if (!isLive && !isPreview) {
    return <ProjectionStateView state={status.state} message={status.message} />;
  }

  return <>{children({ isLive, isPreview, projectionData: data })}</>;
}

/**
 * Extract entities of a specific type from projection data.
 */
export function extractEntities(
  data: Record<string, unknown> | null,
  entityType: string
): unknown[] {
  if (!data) return [];
  const entities = data[entityType] ?? data[`${entityType}s`] ?? [];
  return Array.isArray(entities) ? entities : [];
}

/**
 * Extract signals from projection data.
 */
export function extractSignals(
  data: Record<string, unknown> | null
): unknown[] {
  if (!data) return [];
  const signals = data["signals"];
  return Array.isArray(signals) ? signals : [];
}

/**
 * Extract summary from projection data.
 */
export function extractSummary(
  data: Record<string, unknown> | null
): Record<string, unknown> | null {
  if (!data) return null;
  return (data["summary"] as Record<string, unknown>) ?? null;
}
