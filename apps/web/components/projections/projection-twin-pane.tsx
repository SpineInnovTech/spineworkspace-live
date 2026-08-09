"use client";

import type { ContextualTwinInvocation } from "@/components/context-actions/context-action-slot";
import { EntityContextPanel } from "@/components/projections/entity-context-panel";

interface ProjectionTwinPaneProps {
  invocation: ContextualTwinInvocation;
  onClose: () => void;
}

/** Contextual compatibility seam; the panel has no view-scoped fallback content. */
export function ProjectionTwinPane({ invocation, onClose }: ProjectionTwinPaneProps) {
  return <EntityContextPanel invocation={invocation} onClose={onClose} />;
}
