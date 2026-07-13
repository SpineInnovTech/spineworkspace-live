/**
 * Semantic intelligence slots for Workbench Composition.
 *
 * Domains choose the slot that owns a piece of work; they do not add a generic
 * AI surface. The same vocabulary works across Sales, Success, Marketing,
 * Product, Finance, Service, Education, and Personal workspaces.
 */
"use client";

import type { TwinIntervention, TwinInterventionAction } from "@integratewise/types";
import { CanonicalTwinControls } from "./canonical-twin-controls";
import { ContextualCapabilities } from "./contextual-capabilities";
import { TwinInlineInterventions } from "./twin-inline-intervention";
import { useTwinInterventions } from "./use-twin-interventions";
import {
  getWorkbenchIntelligenceSlots,
  type WorkbenchIntelligenceSurface,
  type WorkbenchSlotContext,
} from "./workbench-intelligence-slots";

export {
  WORKBENCH_INTELLIGENCE_SLOTS,
  getWorkbenchIntelligenceSlots,
  type WorkbenchIntelligenceSurface,
  type WorkbenchSlotContext,
} from "./workbench-intelligence-slots";

interface TwinPlacementProps {
  surface: string;
  anchor?: string;
  maxItems?: number;
  className?: string;
  onAction?: (action: TwinInterventionAction, intervention: TwinIntervention) => void;
  /** Keep the four human controls beside grounded work, not in a separate panel. */
  showCanonicalControls?: boolean;
  /** A quiet work slot still receives one compact, context-bound control strip. */
  showControlsWhenQuiet?: boolean;
  /** Render real, server-owned connected actions when the active work permits them. */
  showConnectedActions?: boolean;
}

/**
 * Renders Bridge-grounded interventions for this exact slot. A quiet slot may
 * still expose the compact canonical controls because storing, asking, and
 * assigning work do not require a pre-existing intervention.
 */
export function TwinPlacement({
  surface,
  anchor,
  maxItems,
  className,
  onAction,
  showCanonicalControls = true,
  showControlsWhenQuiet = true,
  showConnectedActions = true,
}: TwinPlacementProps) {
  const interventions = useTwinInterventions({ surface, anchor });

  if (interventions.length === 0) {
    if ((!showCanonicalControls || !showControlsWhenQuiet) && !showConnectedActions) return null;

    return (
      <section aria-label="Contextual work controls" className={className}>
        <div className="space-y-3">
          {showCanonicalControls && showControlsWhenQuiet && (
            <CanonicalTwinControls interventions={[]} onInterventionAction={onAction} compact />
          )}
          {showConnectedActions && <ContextualCapabilities />}
        </div>
      </section>
    );
  }

  return (
    <section aria-label="Contextual guidance" className={className}>
      <div className="space-y-3">
        <TwinInlineInterventions
          interventions={interventions}
          maxItems={maxItems}
          onAction={onAction}
          showCanonicalControls={showCanonicalControls}
        />
        {showConnectedActions && <ContextualCapabilities />}
      </div>
    </section>
  );
}

interface WorkbenchIntelligenceSlotProps extends Omit<TwinPlacementProps, "surface"> {
  /** Route-level context; used only to select a semantic placement vocabulary. */
  context: WorkbenchSlotContext;
  /** Use an exact slot when a view owns a more specific location. */
  slot?: WorkbenchIntelligenceSurface;
}

/**
 * A convenience primitive for newly composed L1 views. It gives a quiet
 * context one compact control strip and lets each populated semantic slot
 * render only the grounded guidance that belongs beside its work.
 */
export function WorkbenchIntelligenceSlot({
  context,
  slot,
  showCanonicalControls = true,
  showControlsWhenQuiet = true,
  ...props
}: WorkbenchIntelligenceSlotProps) {
  const surfaces = slot ? [slot] : getWorkbenchIntelligenceSlots(context);
  if (surfaces.length === 0) return null;

  return (
    <>
      {surfaces.map((surface, index) => (
        <TwinPlacement
          {...props}
          key={surface}
          surface={surface}
          showCanonicalControls={showCanonicalControls}
          // Only the primary semantic location owns a quiet control strip.
          // Any populated secondary slot still receives its plan-specific
          // control grammar, including Approve Twin's Action.
          showControlsWhenQuiet={showControlsWhenQuiet && index === 0}
          // Connected actions have one home per composed Workbench. Their
          // server-owned availability is still based on the same active work.
          showConnectedActions={index === 0}
        />
      ))}
    </>
  );
}
