/**
 * Connector catalog entry type — supports frontend discovery, backend resolution, and department/industry coverage.
 */

export type AuthType = "oauth" | "api_key";

/** Canonical 12 departments (for filtering catalog by department) */
export const DEPARTMENTS = [
  "Sales",
  "Marketing",
  "RevOps",
  "Customer Success",
  "Support",
  "Engineering",
  "Product",
  "Finance",
  "Legal",
  "HR",
  "Supply Chain",
  "Service Operations",
] as const;
export type Department = (typeof DEPARTMENTS)[number];

/** Canonical 11 industries (for filtering catalog by industry) */
export const INDUSTRIES = [
  "SaaS / Technology",
  "Professional Services",
  "Healthcare",
  "Education",
  "Manufacturing",
  "Automotive",
  "Retail / Commerce",
  "Financial Services",
  "Logistics",
  "Media",
  "Public Sector",
] as const;
export type Industry = (typeof INDUSTRIES)[number];

// ── Domain-connector operational contract ───────────────────────────────────
// A connector is not finished when it can read data. It must also participate
// in context, capabilities, writeback, receipts and reconciliation. These
// optional fields make that participation declarable and auditable rather than
// implicit in each connector class.

/** How a provider object maps onto a canonical Spine entity. */
export interface EntityMapping {
  /** Provider object name, e.g. 'Opportunity'. */
  source: string;
  /** Canonical entity, e.g. 'opportunity'. */
  canonical: string;
  /** Provider field -> canonical field. */
  fields?: Record<string, string>;
  /** Field holding the stable provider record id. */
  source_id_field?: string;
}

/** How a provider event maps onto a Spine signal or entity change. */
export interface EventMapping {
  /** Provider event name, e.g. 'invoice.payment_failed'. */
  source_event: string;
  /** Canonical entity affected. */
  canonical: string;
  /** Signal emitted, when this event is materially meaningful. */
  emits_signal?: string;
}

/** What is retained so a record's origin stays auditable. */
export interface ProvenanceMapping {
  /** Field carrying the provider's own record identifier. */
  source_id: string;
  /** Field carrying provider-side last-modified time. */
  source_updated_at?: string;
  /** Whether a deep link back to the provider record is available. */
  source_url?: boolean;
  /** Whether raw payloads are retained as evidence. */
  retains_raw_evidence?: boolean;
}

/** A write this connector can perform, and what governs it. */
export interface WriteCapability {
  id: string;
  /** Canonical entity written. */
  entity: string;
  /** e.g. 'create' | 'update' | 'send' | 'transition'. */
  operation: string;
  /** Whether governance requires human approval before execution. */
  requires_approval: boolean;
  /** Whether the provider returns a receipt this connector surfaces. */
  returns_receipt: boolean;
  /** Whether the write is safely retryable with an idempotency key. */
  idempotent?: boolean;
}

/** Sync, retry and reconciliation behaviour. */
export interface SyncBehaviour {
  /** e.g. 'webhook' | 'poll' | 'hybrid'. */
  mode: string;
  /** Poll cadence where applicable, e.g. '5m'. */
  interval?: string;
  /** Whether inbound webhooks are signature-verified. */
  verifies_signature?: boolean;
  /** Whether the connector re-reads after a write to confirm the outcome. */
  reconciles_after_write?: boolean;
  /** Retryable vs terminal provider error classes. */
  retryable_errors?: string[];
  terminal_errors?: string[];
}

export interface ConnectorCatalogEntry<T = unknown> {
  id: string;
  name: string;
  domain: string;
  category: string;
  authType: AuthType;
  /** Connector-specific configuration keys required before instantiation. */
  requiredFields?: string[];
  /** Connector class; config shape is connector-specific (SalesforceConfig, HubSpotConfig, etc.). */
  class: new (config: any) => T;
  /** Optional: which departments this connector serves */
  departments?: Department[];
  /** Optional: which industries this connector is relevant for */
  industries?: Industry[];
  supportedEntities?: string[];
  icon?: string;
  scopes?: string[];
  webhookSupport?: boolean;
  syncMode?: string;
  /** Optional: MCP tools exposed by this connector via marketplace plugin */
  mcpTools?: string[];

  // ── Operational contract (optional while connectors are brought up to it) ──
  /** Whether the connector can discover provider schema rather than assuming it. */
  schemaDiscovery?: boolean;
  /** Provider object -> canonical entity mappings. */
  entityMappings?: EntityMapping[];
  /** Provider event -> canonical change/signal mappings. */
  eventMappings?: EventMapping[];
  /** What is retained so origin stays auditable. */
  provenance?: ProvenanceMapping;
  /** Writes this connector can perform, and their governance posture. */
  writeCapabilities?: WriteCapability[];
  /** Sync, retry and reconciliation behaviour. */
  syncBehaviour?: SyncBehaviour;
  /** Domain-aware normalization notes for the Normalizer. */
  normalizationGuidance?: string;
}
