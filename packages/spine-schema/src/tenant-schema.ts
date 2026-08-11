/**
 * Tenant Spine Schema
 *
 * The MCP Spine directly incorporates the tenant's spine schema.
 * Business context and business KPIs are primarily important.
 * Without business context, any tool invocation or data passed is useless.
 *
 * The development spine schema is generic (dev details as first-class).
 * It imports the tenant's own business context schema.
 * Business context can be anything — the platform must be prepared
 * for arbitrary business fields.
 *
 * You cannot hardcode what data will come in.
 */

// ─── Business Context (Tenant-Defined) ─────────────────────────────────────

/**
 * Business context is whatever the tenant defines.
 * It can include:
 * - CRM fields (accounts, contacts, deals)
 * - Project management fields (tasks, sprints, milestones)
 * - Financial fields (revenue, costs, margins)
 * - Operations fields (tickets, incidents, SLAs)
 * - Custom fields (anything the tenant needs)
 *
 * The platform must support arbitrary business context.
 */
export type BusinessContext = Record<string, unknown>;

/**
 * Business KPIs are tenant-defined metrics.
 * They can include:
 * - Revenue metrics (MRR, ARR, churn rate)
 * - Customer metrics (NPS, CSAT, retention)
 * - Operational metrics (ticket resolution, SLA compliance)
 * - Custom metrics (anything the tenant tracks)
 */
export type BusinessKPIs = Record<string, number | string | boolean>;

// ─── Tenant Spine Schema ───────────────────────────────────────────────────

/**
 * Tenant-specific spine schema.
 * Each tenant defines their own business context.
 * The development schema is generic (dev details as first-class).
 */
export interface TenantSpineSchema {
  /** Tenant ID. */
  tenant_id: string;

  /** Schema version. */
  version: string;

  /** Business context definition. */
  business_context: {
    /** What domain this tenant operates in (e.g., "saas", "ecommerce", "healthcare"). */
    domain: string;
    /** What entity types this tenant cares about. */
    entity_types: string[];
    /** What KPIs this tenant tracks. */
    kpis: string[];
    /** What fields are available in business context. */
    fields: TenantFieldDefinition[];
  };

  /** MCP tools this tenant has access to. */
  mcp_tools: TenantMCPTool[];

  /** Connector types this tenant supports. */
  connector_types: TenantConnectorType[];

  /** Agent types this tenant supports. */
  agent_types: TenantAgentType[];
}

/**
 * Tenant field definition.
 * Defines what business context fields are available.
 */
export interface TenantFieldDefinition {
  /** Field name (e.g., "revenue", "ticket_count", "nps_score"). */
  name: string;
  /** Field type (e.g., "number", "string", "boolean", "date", "enum"). */
  type: "number" | "string" | "boolean" | "date" | "enum";
  /** Field description. */
  description: string;
  /** Whether this field is required. */
  required: boolean;
  /** For enum fields, the allowed values. */
  enum_values?: string[];
  /** Default value. */
  default_value?: unknown;
  /** Unit of measurement (e.g., "USD", "count", "percentage"). */
  unit?: string;
}

/**
 * Tenant MCP tool definition.
 * Defines what tools this tenant has access to.
 */
export interface TenantMCPTool {
  /** Tool name (e.g., "get_my_continuity", "search_knowledge"). */
  name: string;
  /** Tool description. */
  description: string;
  /** Tool category (e.g., "entity", "memory", "workflow", "governance"). */
  category: string;
  /** What business context this tool needs. */
  business_context_required: string[];
  /** What business context this tool returns. */
  business_context_returns: string[];
}

/**
 * Tenant connector type definition.
 * Defines what connectors this tenant supports.
 */
export interface TenantConnectorType {
  /** Connector type (e.g., "hubspot", "salesforce", "slack"). */
  type: string;
  /** Connector name. */
  name: string;
  /** What business context this connector provides. */
  business_context_provides: string[];
  /** What business context this connector consumes. */
  business_context_consumes: string[];
}

/**
 * Tenant agent type definition.
 * Defines what agents this tenant supports.
 */
export interface TenantAgentType {
  /** Agent type (e.g., "triage", "twin", "co-worker"). */
  type: string;
  /** Agent name. */
  name: string;
  /** What business context this agent operates on. */
  business_context_operates_on: string[];
  /** What business context this agent can modify. */
  business_context_modifies: string[];
}

// ─── Development Schema (Generic) ──────────────────────────────────────────

/**
 * Development tenant schema.
 * Generic with dev details as first-class.
 * Imports the tenant's own business context.
 */
export const DEVELOPMENT_SPINE_SCHEMA: TenantSpineSchema = {
  tenant_id: "integratewise-dev",
  version: "1.0.0",

  business_context: {
    domain: "saas",
    entity_types: ["account", "contact", "deal", "project", "task", "ticket"],
    kpis: ["revenue", "churn_rate", "nps_score", "ticket_resolution_time"],
    fields: [
      {
        name: "revenue",
        type: "number",
        description: "Revenue amount",
        required: false,
        unit: "USD",
      },
      {
        name: "churn_rate",
        type: "number",
        description: "Customer churn rate",
        required: false,
        unit: "percentage",
      },
      {
        name: "nps_score",
        type: "number",
        description: "Net Promoter Score",
        required: false,
        unit: "score",
      },
      {
        name: "ticket_resolution_time",
        type: "number",
        description: "Average ticket resolution time",
        required: false,
        unit: "hours",
      },
      {
        name: "customer_segment",
        type: "enum",
        description: "Customer segment",
        required: false,
        enum_values: ["enterprise", "mid-market", "smb", "startup"],
      },
      {
        name: "deal_stage",
        type: "enum",
        description: "Current deal stage",
        required: false,
        enum_values: [
          "prospect",
          "qualified",
          "proposal",
          "negotiation",
          "closed-won",
          "closed-lost",
        ],
      },
      {
        name: "ticket_priority",
        type: "enum",
        description: "Ticket priority level",
        required: false,
        enum_values: ["low", "medium", "high", "critical"],
      },
      {
        name: "project_status",
        type: "enum",
        description: "Project status",
        required: false,
        enum_values: ["planning", "active", "on-hold", "completed"],
      },
    ],
  },

  mcp_tools: [
    {
      name: "get_my_continuity",
      description: "Get business context and continuity for the authenticated actor",
      category: "entity",
      business_context_required: [],
      business_context_returns: ["account", "contact", "deal", "project", "task"],
    },
    {
      name: "search_knowledge",
      description: "Search knowledge base with business context awareness",
      category: "memory",
      business_context_required: ["domain", "entity_types"],
      business_context_returns: ["knowledge", "documents"],
    },
    {
      name: "propose_action",
      description: "Propose an action with business context validation",
      category: "workflow",
      business_context_required: ["domain", "kpis"],
      business_context_returns: ["proposal", "approval"],
    },
    {
      name: "signal_list",
      description: "List signals with business context filtering",
      category: "entity",
      business_context_required: ["entity_types", "kpis"],
      business_context_returns: ["signals"],
    },
  ],

  connector_types: [
    {
      type: "hubspot",
      name: "HubSpot",
      business_context_provides: ["account", "contact", "deal", "ticket"],
      business_context_consumes: ["account", "contact", "deal"],
    },
    {
      type: "salesforce",
      name: "Salesforce",
      business_context_provides: ["account", "contact", "opportunity", "case"],
      business_context_consumes: ["account", "contact", "opportunity"],
    },
    {
      type: "slack",
      name: "Slack",
      business_context_provides: ["message", "channel", "user"],
      business_context_consumes: ["message", "channel"],
    },
  ],

  agent_types: [
    {
      type: "twin-orchestrator",
      name: "Twin Orchestrator",
      business_context_operates_on: [
        "context",
        "memory",
        "relationships",
        "proposals",
        "approvals",
      ],
      business_context_modifies: ["context", "proposals", "orchestration-plans"],
    },
    {
      type: "schema-generator",
      name: "Schema Generator",
      business_context_operates_on: ["source-schemas", "tenant-context", "business-knowledge"],
      business_context_modifies: ["tenant-schema", "field-mappings", "transforms"],
    },
    {
      type: "schema-orchestrator",
      name: "Schema Orchestrator",
      business_context_operates_on: ["tenant-schema", "schema-mappings", "source-changes"],
      business_context_modifies: ["schema-mappings", "mapping-status", "sync-triggers"],
    },
    {
      type: "adaptive-auto-tuner",
      name: "Adaptive Auto-Tuner",
      business_context_operates_on: [
        "performance-metrics",
        "execution-patterns",
        "kpi-trends",
        "cost-metrics",
      ],
      business_context_modifies: [
        "tuning-parameters",
        "resource-allocation",
        "execution-strategies",
      ],
    },
    {
      type: "co-worker",
      name: "Co-Worker Agent",
      business_context_operates_on: ["tasks", "actions", "executions"],
      business_context_modifies: ["tasks", "actions", "executions"],
    },
    {
      type: "triage",
      name: "Triage Agent",
      business_context_operates_on: ["signals", "intents", "priorities"],
      business_context_modifies: ["priorities", "assignments"],
    },
  ],
};

// ─── Schema Registry ───────────────────────────────────────────────────────

/**
 * Schema registry for all tenant schemas.
 * In production, this would be stored in D1 and served via Gateway.
 */
export const TENANT_SPINE_SCHEMAS: Record<string, TenantSpineSchema> = {
  "integratewise-dev": DEVELOPMENT_SPINE_SCHEMA,
  // Customer Zero schema would be loaded from D1 in production
};

/**
 * Get tenant spine schema.
 */
export function getTenantSpineSchema(tenantId: string): TenantSpineSchema | undefined {
  return TENANT_SPINE_SCHEMAS[tenantId];
}

/**
 * Register tenant spine schema.
 */
export function registerTenantSpineSchema(schema: TenantSpineSchema): void {
  TENANT_SPINE_SCHEMAS[schema.tenant_id] = schema;
}
