/**
 * Plane-Aware Capability Fabric
 *
 * Two-plane model:
 * - Operational/Truth: providers → Spine → owned canonical entities
 * - Cognitive/Twin: AI providers → Twin substrate → rented cognition
 */

export type CapabilityPlane = "operational" | "cognitive";

export type OperationalCapabilityId =
  | "sales.email"
  | "account-success.call"
  | "support.ticket"
  | "marketing.campaign";

export type CognitiveCapabilityId =
  | "reasoning.analyze"
  | "reasoning.synthesize"
  | "search.query"
  | "search.deep_research"
  | "search.fact_check"
  | "embeddings.index";

export type PlaneAwareCapabilityId = string;

export interface CapabilityRoute {
  plane: CapabilityPlane;
  id: PlaneAwareCapabilityId;
  provider: string;
  description: string;
}

export const OPERATIONAL_ROUTES: CapabilityRoute[] = [
  {
    plane: "operational",
    id: "sales.email",
    provider: "nango",
    description: "Email outreach via Salesforce / HubSpot",
  },
  {
    plane: "operational",
    id: "account-success.call",
    provider: "nango",
    description: "Call routing / account context",
  },
  {
    plane: "operational",
    id: "support.ticket",
    provider: "nango",
    description: "Ticket lifecycle via Jira / Zendesk",
  },
  {
    plane: "operational",
    id: "marketing.campaign",
    provider: "nango",
    description: "Campaign create / update",
  },
];

export const COGNITIVE_ROUTES: CapabilityRoute[] = [
  {
    plane: "cognitive",
    id: "reasoning.analyze",
    provider: "anthropic",
    description: "Deep reasoning via Claude",
  },
  {
    plane: "cognitive",
    id: "reasoning.synthesize",
    provider: "openai",
    description: "Synthesis via GPT-4o / o1",
  },
  {
    plane: "cognitive",
    id: "search.query",
    provider: "perplexity",
    description: "Web search with citations",
  },
  {
    plane: "cognitive",
    id: "search.deep_research",
    provider: "perplexity",
    description: "Multi-step research synthesis",
  },
  {
    plane: "cognitive",
    id: "search.fact_check",
    provider: "perplexity",
    description: "Claim verification with sources",
  },
  {
    plane: "cognitive",
    id: "embeddings.index",
    provider: "openai",
    description: "Embeddings for search/RAG",
  },
];

export const ALL_ROUTES = [...OPERATIONAL_ROUTES, ...COGNITIVE_ROUTES];

export interface GovernanceRules {
  canonicalSyncAllowed: boolean;
  requiresTwinApproval: boolean;
  requiresSpineApproval: boolean;
  maxConfidence: number;
}

export const PLANE_RULES: Record<CapabilityPlane, GovernanceRules> = {
  operational: {
    canonicalSyncAllowed: true,
    requiresTwinApproval: false,
    requiresSpineApproval: false,
    maxConfidence: 1,
  },
  cognitive: {
    canonicalSyncAllowed: false,
    requiresTwinApproval: true,
    requiresSpineApproval: true,
    maxConfidence: 0.75,
  },
};

export function getRoute(plane: CapabilityPlane, id: string): CapabilityRoute | undefined {
  return ALL_ROUTES.find((r) => r.plane === plane && r.id === id);
}

export function isCognitivePlane(plane: CapabilityPlane): boolean {
  return plane === "cognitive";
}
