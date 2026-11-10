import type { ContextTrust } from "./context-trust";
import type { BoardActor, BoardProjectionMeta } from "./types";

/**
 * Builds the projection provenance a surface carries.
 *
 * Only what the Board genuinely knows is marked resolved: the actor's role and
 * the policy version it was authorized under. Department, industry, connector
 * category and active context are inputs the Projection Engine resolves; until
 * it reports them they stay `unresolved` rather than defaulting to a value.
 */
export function buildProjectionMeta(
  projectionId: string,
  actor: BoardActor,
  trust: ContextTrust
): BoardProjectionMeta {
  return {
    projectionId,
    resolution: {
      role: { status: "resolved", value: actor.role },
      department: { status: "unresolved" },
      industry: { status: "unresolved" },
      connectorCategory: { status: "unresolved" },
      activeContext: { status: "unresolved" },
      policy: { status: "resolved", value: actor.policyVersion },
    },
    snapshot: trust.snapshot,
    coverage: trust.coverage,
    quality: trust.quality,
    confidence: trust.confidence,
  };
}
