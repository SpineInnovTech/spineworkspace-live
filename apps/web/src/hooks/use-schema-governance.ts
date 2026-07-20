/**
 * useSchemaGovernance — Twin Activation + Governance Posture Integration
 *
 * Provides schema-aware governance decisions for:
 * 1. Twin activation (check memory/signal thresholds)
 * 2. Governance posture (which memory categories require approval)
 * 3. Industry-specific constraints (healthcare/fintech stricter settings)
 */

import { useSpineSchema } from "@/contexts/spine-schema-context";
import {
  getTwinActivationThresholds,
  shouldActivateTwin,
  getIdentityFromSchema,
} from "@/lib/schema-client";
import type { SpineSchema } from "@/contexts/spine-schema-context";

interface GovernanceContext {
  // Twin activation
  shouldActivateTwin: boolean;
  minMemoriesRequired: number;
  minSignalsRequired: number;
  activationMessage?: string;

  // Governance
  requiresApprovalCategories: string[];
  autoPromoteEnabled: boolean;
  isConservativeIndustry: boolean;

  // Identity
  role: string;
  department: string;
  industry: string;
  identityComplete: boolean;
}

/**
 * Integration hook for Twin and Governance gates
 *
 * Usage:
 *   const gov = useSchemaGovernance();
 *   if (gov.shouldActivateTwin) { show Twin }
 *   if (gov.requiresApprovalCategories.includes(category)) { show approval gate }
 */
export function useSchemaGovernance(
  currentMemoryCount: number = 0,
  currentSignalCount: number = 0
): GovernanceContext {
  const { schema } = useSpineSchema();

  // Determine if Twin should be activated
  const twinActive = shouldActivateTwin(schema, currentMemoryCount, currentSignalCount);
  const thresholds = getTwinActivationThresholds(schema);
  const identity = getIdentityFromSchema(schema);

  // Determine if industry is conservative (stricter governance)
  const conservativeIndustries = ["healthcare", "finance", "financial_services"];
  const isConservative = conservativeIndustries.includes(
    (identity.industry || "").toLowerCase()
  );

  // Build activation message
  let activationMessage: string | undefined;
  if (!twinActive) {
    const memoriesGap = thresholds.minMemories - currentMemoryCount;
    const signalsGap = thresholds.minSignals - currentSignalCount;
    if (memoriesGap > 0) {
      activationMessage = `Twin activating… (${currentMemoryCount}/${thresholds.minMemories} memories)`;
    } else if (signalsGap > 0) {
      activationMessage = `Twin activating… (${currentSignalCount}/${thresholds.minSignals} signals)`;
    }
  }

  return {
    // Twin activation
    shouldActivateTwin: twinActive,
    minMemoriesRequired: thresholds.minMemories,
    minSignalsRequired: thresholds.minSignals,
    activationMessage,

    // Governance
    requiresApprovalCategories: schema?.governanceDefaults.requiresApproval || [],
    autoPromoteEnabled: schema?.governanceDefaults.autoPromote ?? false,
    isConservativeIndustry: isConservative,

    // Identity
    role: identity.role,
    department: identity.department,
    industry: identity.industry,
    identityComplete: identity.identityComplete,
  };
}

/**
 * Check if a specific memory category requires approval
 */
export function requiresMemoryApproval(
  schema: SpineSchema | null,
  memoryCategory: string
): boolean {
  if (!schema) return false;
  return schema.governanceDefaults.requiresApproval.includes(memoryCategory);
}

/**
 * Get governance restrictions for an industry
 */
export function getIndustryGovernanceRestrictions(industry: string | null) {
  const conservativeIndustries = ["healthcare", "finance", "financial_services"];
  const isConservative = industry ? conservativeIndustries.includes(industry.toLowerCase()) : false;

  return {
    isConservative,
    requiresExtraApproval: isConservative,
    twinThresholdMultiplier: isConservative ? 1.5 : 1.0, // Stricter for conservative
    requiresAuditLogging: isConservative,
  };
}
