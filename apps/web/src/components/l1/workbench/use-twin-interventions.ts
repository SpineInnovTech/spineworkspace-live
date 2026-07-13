/**
 * useTwinInterventions — Computes inline Twin interventions
 * based on the active work context.
 *
 * This is the UI-side rendering of the Twin cognitive loop:
 *   Active Context → Continuity Bundle → Twin Cognition → Inline Interventions
 *
 * When the runtime is connected, this hook calls the gateway for interventions.
 * The gateway assembles the Continuity Bundle from Spine + Memory + Knowledge
 * and returns the next useful thing for the current context.
 */
"use client";

import { useMemo } from "react";
import { useActiveContext } from "./active-context-provider";
import type { TwinIntervention } from "./twin-inline-intervention";

// ─── Hook ────────────────────────────────────────────────────────────────────

export function useTwinInterventions(): TwinIntervention[] {
  const { context } = useActiveContext();

  return useMemo(() => {
    const { activeFocus, canonicalState } = context;
    const interventions: TwinIntervention[] = [];

    // Generate interventions based on the active context
    // In production, this calls the gateway: POST /api/v1/cognitive/twin/interventions
    // with the ContinuityBundle assembled from Spine + Memory + Knowledge

    // NOTICE — something changed that matters
    if (canonicalState.recentChanges.length > 0) {
      canonicalState.recentChanges.slice(0, 2).forEach((change, i) => {
        interventions.push({
          id: `notice-${i}`,
          kind: "notice",
          title: "Twin noticed",
          body: change,
        });
      });
    }

    // EXPLAIN — why it changed, with evidence
    if (canonicalState.previousDecisions.length > 0) {
      interventions.push({
        id: "explain-context",
        kind: "explain",
        title: "Why this matters",
        body: canonicalState.previousDecisions[0],
      });
    }

    // PREPARE — draft, brief, summary, comparison
    if (canonicalState.upcomingEvents.length > 0) {
      interventions.push({
        id: "prepare-upcoming",
        kind: "prepare",
        title: "Prepared for you",
        body: `${canonicalState.upcomingEvents.length} upcoming items to review.`,
        action: {
          label: "Review Brief",
          onAction: () => {
            console.log("[Twin] Review brief", activeFocus);
          },
        },
      });
    }

    // SUGGEST — one primary next action
    if (canonicalState.openCommitments.length > 0) {
      interventions.push({
        id: "suggest-commitment",
        kind: "suggest",
        title: "Suggested next step",
        body: canonicalState.openCommitments[0],
        action: {
          label: "Add to My Work",
          onAction: () => {
            console.log("[Twin] Add to My Work", activeFocus);
          },
        },
        secondaryAction: {
          label: "Assign Your Twin",
          onAction: () => {
            console.log("[Twin] Assign Your Twin", activeFocus);
          },
        },
      });
    }

    // PROPOSE — governed execution plan requiring approval
    if (canonicalState.openConditions.length > 0) {
      interventions.push({
        id: "propose-action",
        kind: "propose",
        title: "Ready for your review",
        body: canonicalState.openConditions[0],
        action: {
          label: "Review",
          onAction: () => {
            console.log("[Twin] Review proposal", activeFocus);
          },
        },
        secondaryAction: {
          label: "Edit",
          onAction: () => {
            console.log("[Twin] Edit proposal", activeFocus);
          },
        },
      });
    }

    return interventions;
  }, [context]);
}
