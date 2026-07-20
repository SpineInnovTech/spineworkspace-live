/**
 * Entity Type Mapping
 *
 * Maps domain-specific entity types to canonical Spine root concepts.
 * This is the bridge between the adaptive resolver's domain profiles
 * and the canonical Spine ontology.
 *
 * Domain types inherit from root concepts:
 *   CRMAccount     → inherits from Asset + Organization
 *   CRMLead        → inherits from Person + Outcome
 *   CRMOpportunity → inherits from Process + Outcome
 *   Ticket         → inherits from Process + Outcome
 *   etc.
 */

// Types duplicated from spine canonical-store to avoid cross-service dependency
type EntityType =
  | "Organization"
  | "Workspace"
  | "Person"
  | "Team"
  | "Process"
  | "Project"
  | "Objective"
  | "Outcome"
  | "Asset"
  | "Knowledge"
  | "Decision"
  | "Policy"
  | "Capability"
  | "Signal"
  | "Memory"
  | "Conversation"
  | "Tenant"
  | "Entity"
  | "Relationship"
  | "Timeline"
  | "Activity"
  | "Evidence"
  | "Provenance";

type RelationType =
  | "owns"
  | "belongs_to"
  | "depends_on"
  | "reports_to"
  | "assigned_to"
  | "produces"
  | "uses"
  | "part_of"
  | "measured_by"
  | "governs"
  | "constrained_by"
  | "informs"
  | "reinforces"
  | "generates"
  | "promotes_to"
  | "derived_from"
  | "supersedes"
  | "contested_by";

// ─── Type Definitions ───────────────────────────────────────────────────────

export interface EntityTypeMapping {
  /** Canonical root concept this entity maps to */
  canonical_type: EntityType;
  /** Additional root concepts this entity inherits from */
  inherits_from: EntityType[];
  /** Default relationships to create when this entity is created */
  default_relationships?: Array<{
    relation_type: RelationType;
    target_type_pattern: string; // e.g., "same_account", "same_tenant"
  }>;
}

// ─── Domain → Canonical Type Map ────────────────────────────────────────────

/**
 * Maps every domain-specific entity type to its canonical root concept.
 * This is the single source of truth for type inheritance.
 */
export const ENTITY_TYPE_MAP: Record<string, EntityTypeMapping> = {
  // ── Core Spine entities (already canonical) ──
  account: {
    canonical_type: "Organization",
    inherits_from: ["Asset"],
    default_relationships: [{ relation_type: "owns", target_type_pattern: "contact" }],
  },
  contact: {
    canonical_type: "Person",
    inherits_from: [],
    default_relationships: [{ relation_type: "belongs_to", target_type_pattern: "account" }],
  },
  person: {
    canonical_type: "Person",
    inherits_from: [],
  },
  organization: {
    canonical_type: "Organization",
    inherits_from: [],
  },
  team: {
    canonical_type: "Team",
    inherits_from: [],
  },
  project: {
    canonical_type: "Project",
    inherits_from: ["Process"],
  },
  objective: {
    canonical_type: "Objective",
    inherits_from: [],
  },
  outcome: {
    canonical_type: "Outcome",
    inherits_from: [],
  },
  asset: {
    canonical_type: "Asset",
    inherits_from: [],
  },
  knowledge: {
    canonical_type: "Knowledge",
    inherits_from: [],
  },
  decision: {
    canonical_type: "Decision",
    inherits_from: [],
  },
  policy: {
    canonical_type: "Policy",
    inherits_from: [],
  },
  capability: {
    canonical_type: "Capability",
    inherits_from: [],
  },
  signal: {
    canonical_type: "Signal",
    inherits_from: [],
  },
  memory: {
    canonical_type: "Memory",
    inherits_from: [],
  },
  conversation: {
    canonical_type: "Conversation",
    inherits_from: [],
  },

  // ── Sales domain ──
  deal: {
    canonical_type: "Process",
    inherits_from: ["Outcome"],
    default_relationships: [
      { relation_type: "belongs_to", target_type_pattern: "account" },
      { relation_type: "assigned_to", target_type_pattern: "contact" },
    ],
  },
  opportunity: {
    canonical_type: "Process",
    inherits_from: ["Outcome"],
    default_relationships: [{ relation_type: "belongs_to", target_type_pattern: "account" }],
  },

  // ── Marketing domain ──
  campaign: {
    canonical_type: "Project",
    inherits_from: ["Process"],
  },
  campaign_block: {
    canonical_type: "Asset",
    inherits_from: [],
  },
  audience: {
    canonical_type: "Policy",
    inherits_from: [],
  },
  interaction_event: {
    canonical_type: "Activity",
    inherits_from: [],
  },
  delivery: {
    canonical_type: "Activity",
    inherits_from: [],
  },

  // ── RevOps domain ──
  quota: {
    canonical_type: "Objective",
    inherits_from: [],
  },
  forecast: {
    canonical_type: "Signal",
    inherits_from: [],
  },
  kpi: {
    canonical_type: "Objective",
    inherits_from: [],
  },

  // ── Customer Success domain ──
  account_health: {
    canonical_type: "Signal",
    inherits_from: [],
  },
  renewal: {
    canonical_type: "Process",
    inherits_from: ["Outcome"],
  },
  risk_register: {
    canonical_type: "Decision",
    inherits_from: [],
  },
  success_plan: {
    canonical_type: "Project",
    inherits_from: ["Knowledge"],
  },
  strategic_objective: {
    canonical_type: "Objective",
    inherits_from: [],
  },
  engagement: {
    canonical_type: "Conversation",
    inherits_from: ["Activity"],
  },
  task: {
    canonical_type: "Process",
    inherits_from: ["Outcome"],
  },
  initiative: {
    canonical_type: "Project",
    inherits_from: ["Objective"],
  },

  // ── Support domain ──
  ticket: {
    canonical_type: "Process",
    inherits_from: ["Outcome"],
    default_relationships: [
      { relation_type: "belongs_to", target_type_pattern: "account" },
      { relation_type: "assigned_to", target_type_pattern: "contact" },
    ],
  },
  csat: {
    canonical_type: "Signal",
    inherits_from: [],
  },

  // ── Engineering domain ──
  sprint: {
    canonical_type: "Project",
    inherits_from: ["Process"],
  },
  incident: {
    canonical_type: "Activity",
    inherits_from: ["Process"],
  },
  deploy: {
    canonical_type: "Activity",
    inherits_from: [],
  },
  feature: {
    canonical_type: "Project",
    inherits_from: ["Process"],
  },

  // ── Product domain ──
  product: {
    canonical_type: "Asset",
    inherits_from: ["Knowledge"],
  },

  // ── Finance domain ──
  invoice: {
    canonical_type: "Asset",
    inherits_from: ["Outcome"],
  },
  contract: {
    canonical_type: "Asset",
    inherits_from: ["Decision"],
  },
  subscription: {
    canonical_type: "Asset",
    inherits_from: ["Process"],
  },

  // ── HR domain ──
  employee: {
    canonical_type: "Person",
    inherits_from: [],
  },

  // ── Generic fallbacks ──
  document: {
    canonical_type: "Asset",
    inherits_from: ["Knowledge"],
  },
  event: {
    canonical_type: "Activity",
    inherits_from: [],
  },
  note: {
    canonical_type: "Memory",
    inherits_from: [],
  },
};

// ─── Domain Resolution ──────────────────────────────────────────────────────

/**
 * Maps entity types to their primary domain.
 * Used for routing writes to domain-partitioned tables.
 */
export const ENTITY_TYPE_TO_DOMAIN: Record<string, string> = {
  // Core
  account: "decide",
  contact: "decide",
  person: "decide",
  organization: "decide",
  team: "decide",

  // Sales
  deal: "decide",
  opportunity: "decide",

  // Marketing
  campaign: "grow",
  campaign_block: "grow",
  audience: "grow",
  interaction_event: "grow",
  delivery: "grow",

  // RevOps
  quota: "decide",
  forecast: "decide",
  kpi: "decide",

  // CS
  account_health: "grow",
  renewal: "grow",
  risk_register: "grow",
  success_plan: "grow",
  strategic_objective: "grow",
  engagement: "grow",
  task: "build",
  initiative: "grow",

  // Support
  ticket: "run",
  csat: "run",

  // Engineering
  sprint: "build",
  incident: "run",
  deploy: "build",
  feature: "build",

  // Product
  product: "build",

  // Finance
  invoice: "decide",
  contract: "decide",
  subscription: "decide",

  // Generic
  document: "cross",
  event: "cross",
  note: "cross",
  goal: "decide",
  metric: "cross",
  signal: "cross",
  context_extraction: "cross",
  file: "cross",
  evidence_ref: "cross",
  action: "cross",
};

// ─── Helper Functions ───────────────────────────────────────────────────────

/**
 * Get the canonical entity type for a domain-specific type.
 */
export function getCanonicalType(entityType: string): EntityType {
  const mapping = ENTITY_TYPE_MAP[entityType.toLowerCase()];
  return mapping?.canonical_type ?? "Asset"; // Default to Asset for unknown types
}

/**
 * Get the full type mapping for an entity type.
 */
export function getTypeMapping(entityType: string): EntityTypeMapping | undefined {
  return ENTITY_TYPE_MAP[entityType.toLowerCase()];
}

/**
 * Get the domain for an entity type (for D1 table routing).
 */
export function getDomainForEntityType(entityType: string): string {
  return ENTITY_TYPE_TO_DOMAIN[entityType.toLowerCase()] ?? "cross";
}

/**
 * Extract typed fields from raw data for the canonical entity.
 * Returns fields that map to the canonical entity schema.
 */
export function extractCanonicalFields(
  entityType: string,
  data: Record<string, unknown>
): Partial<{
  name: string;
  status: string;
  domain: string;
  industry: string;
  role: string;
  department: string;
}> {
  const mapping = getTypeMapping(entityType);
  if (!mapping) return {};

  return {
    name: (data.name as string) ?? (data.title as string) ?? null,
    status: (data.status as string) ?? "active",
    domain: (data.domain as string) ?? null,
    industry: (data.industry as string) ?? null,
    role: (data.role as string) ?? null,
    department: (data.department as string) ?? null,
  };
}

/**
 * Generate a stable canonical_id from an entity type and source ID.
 * This ensures the same real-world thing always gets the same canonical_id.
 */
export function generateCanonicalId(
  entityType: string,
  sourceId: string,
  tenantId: string
): string {
  // Use a deterministic hash to ensure stability
  const input = `${tenantId}:${entityType}:${sourceId}`;
  // Simple hash for now; could use crypto.subtle.digest in production
  let hash = 0;
  for (let i = 0; i < input.length; i++) {
    const char = input.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  return `canon_${Math.abs(hash).toString(36)}`;
}
