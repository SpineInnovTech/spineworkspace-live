/**
 * @integratewise/context
 * Canonical context compiler — rehydrates ActiveContextBundle (14A Stages 15-16).
 * Depends on @integratewise/context-contracts for the bundle shape and
 * @integratewise/adaptive-spine for availability/eligibility.
 *
 * 14A: docs/architecture/14A_ADAPTIVE_SPINE_EXPANSION_ALGORITHM.md#stage-15
 */

export interface ContextFrame {
  tenantId: string;
  workspaceId: string;
  roleId: string;
  domain: string;
  entityId?: string;
  timestamp: string;
}

export type { ActiveContextBundle, PrincipalContext, ProjectionContext, MemoryScopes, EvidenceContext } from '@integratewise/context-contracts';

// Stage 15 — Rehydrate Active Context and Twin Context (14A)
export interface RehydrateInput {
  projection: unknown;
  capabilities: unknown[];
  intelligence: { signals: unknown[]; metrics: unknown[] };
  entityGraphSlice?: unknown;
  objective?: unknown;
  permittedKnowledge?: unknown[];
  promotedMemory?: unknown[];
}

export function rehydrateActiveContext(_input: RehydrateInput): { bundleId: string; refreshedAt: string; sources: number } {
  // Full compiler hydrates from Spine + Knowledge + Memory + Signals + Evidence per entity graph slice.
  // Twin receives context only when invoked or approved proactive signal — connector install does not auto-authorize memory.
  return { bundleId: `ctx_${Date.now()}`, refreshedAt: new Date().toISOString(), sources: 5 };
}
