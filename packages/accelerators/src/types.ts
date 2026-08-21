export type AcceleratorType = "vertical" | "role_view" | "intelligence" | "universal";

// D1: Entity Definitions
export interface EntityField {
  name: string;
  type: "string" | "number" | "boolean" | "date" | "json" | "relation";
  description?: string;
  required?: boolean;
  ref?: string; // For relations
}

export interface EntityModel {
  name: string;
  description?: string;
  fields: EntityField[];
}

// D2: Context Types
export interface ContextType {
  name: string; // e.g. 'qbr_deck'
  chunking_policy: "paragraph" | "page" | "slide" | "whole";
  extractors: string[]; // e.g. ['ocr', 'keyword']
}

// D3: Signal Definitions
export interface SignalDefinition {
  id?: string;
  name: string; // e.g. 'renewal_risk_level'
  source?: string; // e.g. 'computed', 'crm', 'support'
  description: string;
  logic: string; // Description or reference to implementation
  trigger: "schedule" | "event";
}

// D4: View Projections
export interface ViewProjection {
  description?: string;
  modules_enabled: string[]; // e.g. ['accounts', 'meetings']
  default_filters?: Record<string, any>;
  field_sets?: Record<string, string[]>; // Field groupings for views
  widgets?: string[];
  actions_allowed?: string[];
}

// ── Domain-accelerator contract additions ───────────────────────────────────
// The accelerator determines what a domain *means* and how people work in it;
// the connector determines how a particular source participates. These fields
// close the gap between the manifest and that contract. All optional so the
// existing packs keep compiling while conformance is filled in.

/** A unit of work a person in this domain actually performs. */
export interface WorkType {
  id: string;
  name: string;
  /** Canonical entity this work is performed against. */
  entity: string;
  /** Typical states this work moves through. */
  states?: string[];
  /** Capability ids that can be prepared from this work. */
  capabilities?: string[];
  /** Role ids that own or can act on it. */
  owner_roles?: string[];
}

/** How durable this class of memory is, and what may promote it. */
export interface MemoryClassification {
  /** e.g. 'decision' | 'commitment' | 'preference' | 'evidence' | 'scratch'. */
  category: string;
  description?: string;
  /** Whether promotion to organizational memory needs human approval. */
  requires_approval: boolean;
  retention?: string;
  /** Categories this domain treats as sensitive. */
  sensitive?: boolean;
}

/** Rules for composing the active context around a work item. */
export interface ContextAssemblyRule {
  /** Work type or entity this rule applies to. */
  applies_to: string;
  /** Related entity types to pull in. */
  include_entities?: string[];
  /** Evidence kinds to attach. */
  include_evidence?: string[];
  /** Continuity window, e.g. '90d'. */
  lookback?: string;
  /** Maximum items per section, to bound the context bundle. */
  max_items?: number;
}

/** A verifiable scenario proving the accelerator works for this domain. */
export interface AcceptanceScenario {
  id: string;
  /** Plain description of the situation, e.g. 'refund request on an at-risk account'. */
  scenario: string;
  /** What the Workbench must compose. */
  expects_context?: string[];
  /** Capability that must be offered. */
  expects_capability?: string;
  /** Whether the action requires approval before execution. */
  requires_approval?: boolean;
}

/** Domain-specific guidance for Twin, and the boundaries it must not cross. */
export interface TwinDomainInstructions {
  /** How Twin should frame explanations in this domain. */
  guidance: string;
  /** Evidence Twin must cite before recommending. */
  required_evidence?: string[];
  /** Actions Twin may prepare but never execute unapproved. */
  approval_required_actions?: string[];
  /** Things Twin must not assert in this domain. */
  prohibited_claims?: string[];
}

// C1: Accelerator Manifest
export interface AcceleratorManifest {
  id: string;
  name: string;
  version: string;
  type: AcceleratorType;
  description: string;

  // Taxonomy
  vertical?: string; // e.g. 'saas'
  roles_supported?: string[]; // e.g. ['csm', 'exec']

  // Dependencies
  tools_supported: string[]; // e.g. ['salesforce', 'zendesk']

  // Schema / Logic
  entity_models?: EntityModel[];
  context_models?: ContextType[];
  signals?: SignalDefinition[];

  // Mapping (Tool -> Entity)
  mappings?: Record<string, any>;

  // Pipelines (Ingestion Stages)
  pipelines?: Record<string, string[]>;

  // L1 Projections (for Role Packs)
  views?: Record<string, ViewProjection>;

  // Governance
  policies?: Record<string, any>;

  /** Domain vocabulary: canonical term -> how this domain says it. */
  terminology?: Record<string, string>;
  /** Units of work people perform in this domain. */
  work_types?: WorkType[];
  /** What may become organizational memory here, and under what control. */
  memory_classifications?: MemoryClassification[];
  /** How active context is composed around a work item. */
  context_assembly?: ContextAssemblyRule[];
  /** Capability ids this accelerator expects to resolve. */
  capability_mappings?: Record<string, string[]>;
  /** Scenarios that must pass for this accelerator to be considered complete. */
  acceptance?: AcceptanceScenario[];
  /** Domain-specific Twin guidance and boundaries. */
  twin?: TwinDomainInstructions;
}
