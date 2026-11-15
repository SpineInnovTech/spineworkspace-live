/**
 * signalPriorityRank — coherent cross-scale ordering (G-12)
 *
 * The selected entity's business priorityRank (1–5) and other signals' severity
 * (1–4) are different scales. This test proves they are combined COHERENTLY:
 * the selected entity always leads (its business rank sits in a band ahead of
 * severity), so a review concern like "a selected-entity P5 could sort behind a
 * low-severity sibling" cannot happen.
 */

import { describe, it, expect } from "vitest";
import type { ActiveContextBundle } from "@spineworkspace/context-contracts";
import { signalPriorityRank, type AuthorizedSignal } from "./domain-view-shell";
import { orderByBusinessPriority } from "../context-actions/context-action-slot";

function sig(
  id: string,
  entityId: string,
  severity: AuthorizedSignal["severity"]
): AuthorizedSignal {
  return {
    id,
    type: "renewal_review",
    severity,
    entity_id: entityId,
    entity_type: "opportunity",
    title: `signal ${id}`,
    description: "",
    data: {},
    created_at: "2026-08-09T07:56:00.000Z",
    acknowledged: false,
  } as AuthorizedSignal;
}

function ctx(entityId: string, priorityRank?: number): ActiveContextBundle {
  return {
    selection: { entityId, entityType: "opportunity", fields: {} },
    businessContext: typeof priorityRank === "number" ? { priorityRank } : null,
  } as unknown as ActiveContextBundle;
}

describe("signalPriorityRank — coherent banding (G-12)", () => {
  it("places the selected entity's business rank ahead of every severity rank", () => {
    // Selected entity has the WEAKEST business priority (P5); a sibling has the
    // strongest severity (critical=1). The selected entity must STILL lead.
    const selected = sig("sel", "opp-selected", "low");
    const other = sig("oth", "opp-other", "critical");

    const selectedRank = signalPriorityRank(selected, ctx("opp-selected", 5));
    const otherRank = signalPriorityRank(other, ctx("opp-selected", 5));

    expect(selectedRank).toBeLessThan(otherRank as number);
  });

  it("orders selected-entity business ranks monotonically (P1 before P3)", () => {
    const p1 = signalPriorityRank(sig("a", "e", "low"), ctx("e", 1));
    const p3 = signalPriorityRank(sig("b", "e", "low"), ctx("e", 3));
    expect(p1).toBeLessThan(p3 as number);
  });

  it("orders non-selected signals by severity, all after any selected-entity item", () => {
    const critical = signalPriorityRank(sig("c", "other", "critical"), ctx("selected", 4));
    const low = signalPriorityRank(sig("l", "other2", "low"), ctx("selected", 4));
    expect(critical).toBeLessThan(low as number);
    // and both are behind the selected entity (rank <= 5 band).
    expect(critical as number).toBeGreaterThan(5);
  });

  it("sorts a mixed list with the selected entity first regardless of severity", () => {
    const signals = [
      sig("critical-other", "other", "critical"),
      sig("selected-p5", "selected", "low"),
      sig("medium-other", "other2", "medium"),
    ];
    const ordered = orderByBusinessPriority(signals, (s) =>
      signalPriorityRank(s, ctx("selected", 5))
    );
    expect(ordered[0].id).toBe("selected-p5");
  });

  it("returns undefined for a non-selected signal with no severity so it never outranks real work", () => {
    const noSeverity = sig("x", "other", "low");
    // Force an unknown severity value.
    (noSeverity as { severity: unknown }).severity = "unknown";
    expect(signalPriorityRank(noSeverity, ctx("selected", 3))).toBeUndefined();
  });
});
