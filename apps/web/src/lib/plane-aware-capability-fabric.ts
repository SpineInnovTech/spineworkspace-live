/**
 * Plane-Aware Capability Fabric
 *
 * Two-plane model:
 * - Operational/Truth: providers → Spine → owned canonical entities
 * - Cognitive/Twin: AI providers → Twin substrate → rented cognition
 *
 * Governance dimensions:
 * - tenant: isolatable workspace/account boundary
 * - client: device/app/agent identity within a tenant
 * - org: multi-team/company boundary above tenant
 */

export type CapabilityPlane = "operational" | "cognitive";

export interface TenantContext {
  tenantId: string;
  clientId: string;
  orgId?: string;
  department?: string;
}

export interface GovernanceRules {
  canonicalSyncAllowed: boolean;
  requiresTwinApproval: boolean;
  requiresSpineApproval: boolean;
  maxConfidence: number;
  /** If true, capability may be routed across tenants within the same org. */
  crossTenantAllowed: boolean;
  /** If true, capability may be invoked by non-human clients. */
  machineClientAllowed: boolean;
}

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

export type PlaneAwareCapabilityId =
  | OperationalCapabilityId
  | CognitiveCapabilityId
  | `${CapabilityPlane}.${OperationalCapabilityId}`
  | `${CapabilityPlane}.${CognitiveCapabilityId}`
  | string;

export interface CapabilityRoute {
  plane: CapabilityPlane;
  id: string;
  provider: string;
  description: string;
  /** If true, this route can be shared across tenants in the same org. */
  crossTenant?: boolean;
  /** If true, this route may be invoked by machine clients. */
  machineClient?: boolean;
}

export const OPERATIONAL_ROUTES: CapabilityRoute[] = [
  {
    plane: "operational",
    id: "sales.email",
    provider: "nango",
    description: "Email outreach via Salesforce / HubSpot",
    crossTenant: false,
    machineClient: false,
  },
  {
    plane: "operational",
    id: "account-success.call",
    provider: "nango",
    description: "Call routing / account context",
    crossTenant: false,
    machineClient: false,
  },
  {
    plane: "operational",
    id: "support.ticket",
    provider: "nango",
    description: "Ticket lifecycle via Jira / Zendesk",
    crossTenant: true,
    machineClient: true,
  },
  {
    plane: "operational",
    id: "marketing.campaign",
    provider: "nango",
    description: "Campaign create / update",
    crossTenant: false,
    machineClient: false,
  },
];

export const COGNITIVE_ROUTES: CapabilityRoute[] = [
  {
    plane: "cognitive",
    id: "reasoning.analyze",
    provider: "anthropic",
    description: "Deep reasoning via Claude",
    crossTenant: false,
    machineClient: true,
  },
  {
    plane: "cognitive",
    id: "reasoning.synthesize",
    provider: "openai",
    description: "Synthesis via GPT-4o / o1",
    crossTenant: false,
    machineClient: true,
  },
  {
    plane: "cognitive",
    id: "search.query",
    provider: "perplexity",
    description: "Web search with citations",
    crossTenant: false,
    machineClient: true,
  },
  {
    plane: "cognitive",
    id: "search.deep_research",
    provider: "perplexity",
    description: "Multi-step research synthesis",
    crossTenant: false,
    machineClient: true,
  },
  {
    plane: "cognitive",
    id: "search.fact_check",
    provider: "perplexity",
    description: "Claim verification with sources",
    crossTenant: false,
    machineClient: true,
  },
  {
    plane: "cognitive",
    id: "embeddings.index",
    provider: "openai",
    description: "Embeddings for search/RAG",
    crossTenant: false,
    machineClient: true,
  },
];

export const ALL_ROUTES = [...OPERATIONAL_ROUTES, ...COGNITIVE_ROUTES];

export const PLANE_RULES: Record<CapabilityPlane, GovernanceRules> = {
  operational: {
    canonicalSyncAllowed: true,
    requiresTwinApproval: false,
    requiresSpineApproval: false,
    maxConfidence: 1,
    crossTenantAllowed: false,
    machineClientAllowed: false,
  },
  cognitive: {
    canonicalSyncAllowed: false,
    requiresTwinApproval: true,
    requiresSpineApproval: true,
    maxConfidence: 0.75,
    crossTenantAllowed: false,
    machineClientAllowed: true,
  },
};

export function getRoute(plane: CapabilityPlane, id: string): CapabilityRoute | undefined {
  return ALL_ROUTES.find((r) => r.plane === plane && r.id === id);
}

export function isCognitivePlane(plane: CapabilityPlane): boolean {
  return plane === "cognitive";
}

export function isCrossTenantAllowed(route: CapabilityRoute): boolean {
  return route.crossTenant ?? false;
}

export function isMachineClientAllowed(route: CapabilityRoute): boolean {
  return route.machineClient ?? false;
}
