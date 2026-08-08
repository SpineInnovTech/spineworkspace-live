import type { Entity360FormationAssessment, Entity360Projection } from "@integratewise/types";
import type { PolicySnapshot } from "@integratewise/context-contracts";

export interface Entity360GateResult {
  entity360: Entity360Projection | null;
  degradedFreshness?: { returned: boolean; lastFormedAt?: string };
}

/** Applies the normative maturity and degraded-last-formed disclosure rules. */
export function gateEntity360(
  formation: Entity360FormationAssessment,
  formedProjection: Entity360Projection | null,
  lastFormedProjection: Entity360Projection | null,
  policy: PolicySnapshot
): Entity360GateResult {
  if (formation.state === "formed") {
    return { entity360: formedProjection };
  }

  if (formation.state !== "degraded") {
    return { entity360: null };
  }

  if (!policy.allowDegradedEntity360 || !lastFormedProjection) {
    return { entity360: null, degradedFreshness: { returned: false } };
  }

  return {
    entity360: lastFormedProjection,
    degradedFreshness: {
      returned: true,
      lastFormedAt: lastFormedProjection.formation.evaluatedAt,
    },
  };
}
