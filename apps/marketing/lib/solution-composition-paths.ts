import type { SolutionCompositionId } from "@spineworkspace/workbench-config";

/**
 * Product-site page for each customer-facing solution composition
 * (ADR-2026-11-16-06). Every path is an existing solution door this app already
 * serves, so the seven compositions add no routes and change no host routing.
 */
export const SOLUTION_COMPOSITION_PATHS: Record<SolutionCompositionId, string> = {
  executive: "/solutions/founderops",
  sales: "/solutions/sales",
  success: "/solutions/account-success",
  product: "/solutions/productengineering",
  finance: "/solutions/finance",
  operations: "/solutions/operations",
  marketing: "/solutions/marketing",
};
