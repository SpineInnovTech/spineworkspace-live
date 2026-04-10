import {
  resolveSuccessSchema,
  type ResolvedSuccessSchema,
  type RoleLens,
} from "./success-schema.js";

export const ADAPTIVE_TENANT_DOMAIN_ALIASES: Record<string, string> = {
  SALES: "SALES",
  Sales: "SALES",
  MARKETING: "MARKETING",
  Marketing: "MARKETING",
  REVOPS: "REVOPS",
  RevOps: "REVOPS",
  "Customer Success": "CUSTOMER_SUCCESS",
  CUSTOMER_SUCCESS: "CUSTOMER_SUCCESS",
  CSM: "CUSTOMER_SUCCESS",
  SUPPORT: "SERVICE",
  Support: "SERVICE",
  SERVICE: "SERVICE",
  "Service Operations": "SERVICE",
  SERVICE_OPS: "SERVICE",
  ENGINEERING: "PRODUCT_ENGINEERING",
  Engineering: "PRODUCT_ENGINEERING",
  PRODUCT_ENGINEERING: "PRODUCT_ENGINEERING",
  PRODUCT: "PRODUCT_ENGINEERING",
  Product: "PRODUCT_ENGINEERING",
  FINANCE: "FINANCE",
  Finance: "FINANCE",
  // Legal/HR are departments in the 12×11 model, but today they share the BIZOPS baseline schema.
  LEGAL: "BIZOPS",
  Legal: "BIZOPS",
  HR: "BIZOPS",
  "Human Resources": "BIZOPS",
  "Supply Chain": "PROCUREMENT",
  // Supply Chain department maps to PROCUREMENT workspace baseline today.
  SUPPLY_CHAIN: "PROCUREMENT",
  PROCUREMENT: "PROCUREMENT",
  Procurement: "PROCUREMENT",
  PROJECTS: "BIZOPS",
  BIZOPS: "BIZOPS",
};

export const ADAPTIVE_DOMAIN_TO_ENTITY_TYPES: Record<string, string[]> = {
  // NOTE: This mapping is the baseline gate used by Loader + Normalizer when resolving
  // tenant_spine_config.domains → allowed entity types. Aligned with DOMAIN_SPINE_CONFIG
  // in packages/types/src/schema.ts (the single source of truth).
  SALES: [
    "account",
    "contact",
    "opportunity",
    "activity",
    "engagement",
    "lead",
    "pipeline_stage",
    "quote",
    "territory",
    "sales_sequence",
    "call_log",
    "email_sequence",
    "competitor_intel",
    "generated_insight",
  ],
  MARKETING: [
    "campaign",
    "contact",
    "account",
    "engagement",
    "lead",
    "landing_page",
    "email_campaign",
    "social_post",
    "content_asset",
    "attribution_touchpoint",
    "ab_test",
    "audience_segment",
    "marketing_metric",
    "generated_insight",
  ],
  REVOPS: [
    "account",
    "opportunity",
    "contact",
    "activity",
    "campaign",
    "pipeline_stage",
    "forecast",
    "quota",
    "territory",
    "comp_plan",
    "revenue_metric",
    "attribution",
    "segment_rule",
    "generated_insight",
  ],
  CUSTOMER_SUCCESS: [
    "account",
    "contact",
    "success_plan",
    "ticket",
    "engagement",
    "contract",
    "people_team",
    "business_context",
    "strategic_objective",
    "capability",
    "value_stream",
    "api_portfolio",
    "platform_health_metric",
    "initiative",
    "risk_register",
    "stakeholder_outcome",
    "generated_insight",
    "task",
  ],
  SERVICE: [
    "ticket",
    "contact",
    "account",
    "engagement",
    "sla_policy",
    "knowledge_article",
    "csat_survey",
    "escalation",
    "queue",
    "agent_performance",
    "service_metric",
    "generated_insight",
  ],
  PRODUCT_ENGINEERING: [
    "task",
    "note",
    "activity",
    "user",
    "feature",
    "bug",
    "sprint",
    "release",
    "incident",
    "repository",
    "pull_request",
    "deployment",
    "feedback",
    "roadmap_item",
    "engineering_metric",
    "generated_insight",
  ],
  FINANCE: [
    "invoice",
    "contract",
    "account",
    "opportunity",
    "expense",
    "budget",
    "revenue_entry",
    "payment",
    "tax_filing",
    "financial_report",
    "vendor",
    "cost_center",
    "forecast_entry",
    "compliance_item",
    "generated_insight",
  ],
  PROCUREMENT: [
    "vendor",
    "contract",
    "purchase_order",
    "invoice",
    "spend_category",
    "renewal_tracker",
    "savings_initiative",
    "approval_request",
    "compliance_check",
    "procurement_metric",
    "generated_insight",
  ],
  BIZOPS: [
    "account",
    "contact",
    "opportunity",
    "task",
    "campaign",
    "activity",
    "project",
    "workflow",
    "kpi",
    "okr",
    "cross_dept_initiative",
    "resource_allocation",
    "ops_metric",
    "generated_insight",
  ],
  PERSONAL: ["task", "note", "activity", "calendar_event", "bookmark", "goal", "daily_reflection"],
  IT_ADMIN: [
    "system",
    "device",
    "user",
    "incident",
    "change_request",
    "vulnerability",
    "backup",
    "certificate",
    "network_device",
    "license",
    "it_metric",
    "generated_insight",
  ],
  STUDENT_TEACHER: [
    "student",
    "course",
    "assignment",
    "grade",
    "attendance",
    "discussion",
    "project",
    "learning_objective",
    "intervention",
    "student_metric",
    "generated_insight",
  ],
};

/**
 * Canonical 11 industries (vertical axis) — minimal entity-type expansions per industry.
 * These extras are additive on top of Department-derived baselines.
 *
 * NOTE: Keep aligned with Workflow's schema-template and InitializeSpine composition logic.
 */
export const ADAPTIVE_INDUSTRY_ENTITY_TYPES_EXTRA: Record<string, string[]> = {
  SAAS_TECH: [],
  PROFESSIONAL_SERVICES: ["contract", "project", "timesheet"],
  HEALTHCARE: ["contract", "compliance_item", "patient_encounter"],
  EDUCATION: ["student", "course", "enrollment"],
  MANUFACTURING: ["work_order", "supplier", "inventory_snapshot"],
  AUTOMOTIVE: ["vehicle", "part", "warranty"],
  RETAIL_COMMERCE: ["order", "inventory", "sku"],
  FINANCIAL_SERVICES: ["compliance_item", "risk_assessment"],
  LOGISTICS: ["shipment", "carrier", "warehouse"],
  MEDIA: ["content_asset", "license", "royalty"],
  PUBLIC_SECTOR: ["compliance_item", "contract", "grant"],
};

export const ADAPTIVE_CROSS_DOMAIN_ENTITY_TYPES = [
  "interaction_event",
  "file",
  "audience",
  "platform_health_metric",
  "value_stream",
  "dashboard",
] as const;

export const ADAPTIVE_SCHEMA_PRESERVED_FIELDS = [
  "id",
  "external_id",
  "source_id",
  "source",
  "source_system",
  "tenant_id",
  "created_at",
  "updated_at",
  "timestamp",
  "name",
  "title",
  "email",
  "subject",
] as const;

export interface ResolvedAdaptiveSchema {
  tenantId: string;
  domains: string[];
  domainKeys: string[];
  industry?: string | null;
  activeCtx?: string | null;
  connectedConnectors: string[];
  allowedEntityTypes: string[];
  fieldsByEntity: Record<string, string[]>;
  successSchema: ResolvedSuccessSchema;
}

type TenantConfigRow = {
  domains?: string[] | null;
  industry?: string | null;
  connected_connectors?: string[] | null;
  active_ctx?: string | null;
};

type RegistryRow = {
  entity_type?: string | null;
  field_path?: string | null;
  field_key?: string | null;
};

type ExpectedFieldRow = {
  entity_type?: string | null;
  expected_fields?: unknown;
};

const schemaCache = new Map<string, { expiresAt: number; value: ResolvedAdaptiveSchema | null }>();
const SCHEMA_CACHE_TTL_MS = 60_000;

export function clearResolvedAdaptiveSchemaCache(tenantId?: string): void {
  if (!tenantId) {
    schemaCache.clear();
    return;
  }

  for (const key of schemaCache.keys()) {
    if (key.startsWith(`${tenantId}:`)) {
      schemaCache.delete(key);
    }
  }
}

function parseFieldList(value: unknown): string[] {
  if (Array.isArray(value)) return value.filter((item): item is string => typeof item === "string");
  return [];
}

function normalizeFieldName(field: string): string[] {
  const trimmed = field.trim();
  if (!trimmed) return [];
  const parts = trimmed
    .split(".")
    .map((part) => part.trim())
    .filter(Boolean);
  const last = parts[parts.length - 1];
  return Array.from(new Set([trimmed, last]));
}

export function normalizeAdaptiveSchemaDomains(domains: string[]): string[] {
  return Array.from(
    new Set(
      domains.map((domain) => ADAPTIVE_TENANT_DOMAIN_ALIASES[domain] || domain).filter(Boolean)
    )
  );
}

export function getBaselineAdaptiveEntityTypes(
  domains: string[],
  industry?: string | null
): string[] {
  const allowed = new Set<string>();
  for (const domain of normalizeAdaptiveSchemaDomains(domains)) {
    const entityTypes = ADAPTIVE_DOMAIN_TO_ENTITY_TYPES[domain];
    if (!entityTypes) continue;
    for (const entityType of entityTypes) allowed.add(entityType);
  }
  if (allowed.size > 0) {
    for (const entityType of ADAPTIVE_CROSS_DOMAIN_ENTITY_TYPES) allowed.add(entityType);
  }
  if (industry) {
    const extras = ADAPTIVE_INDUSTRY_ENTITY_TYPES_EXTRA[industry] || [];
    for (const entityType of extras) allowed.add(entityType);
  }
  return Array.from(allowed);
}

async function fetchRestRows<T>(
  supabaseUrl: string,
  serviceRoleKey: string,
  path: string
): Promise<T[]> {
  const response = await fetch(`${supabaseUrl}${path}`, {
    headers: {
      apikey: serviceRoleKey,
      Authorization: `Bearer ${serviceRoleKey}`,
    },
  });
  if (!response.ok) return [];
  return (await response.json()) as T[];
}

export async function resolveTenantAdaptiveSchema(params: {
  supabaseUrl?: string;
  serviceRoleKey?: string;
  tenantId: string;
  forceRefresh?: boolean;
  requestedLens?: RoleLens;
}): Promise<ResolvedAdaptiveSchema | null> {
  const { supabaseUrl, serviceRoleKey, tenantId, forceRefresh, requestedLens } = params;
  if (!tenantId || !supabaseUrl || !serviceRoleKey) return null;

  const cacheKey = `${tenantId}:${supabaseUrl}:${requestedLens || "auto"}`;
  const cached = schemaCache.get(cacheKey);
  if (!forceRefresh && cached && cached.expiresAt > Date.now()) {
    return cached.value;
  }

  const [tenantConfigRows, registryRows, expectedFieldRows] = await Promise.all([
    fetchRestRows<TenantConfigRow>(
      supabaseUrl,
      serviceRoleKey,
      `/rest/v1/tenant_spine_config?tenant_id=eq.${encodeURIComponent(tenantId)}&select=domains,industry,connected_connectors,active_ctx`
    ),
    fetchRestRows<RegistryRow>(
      supabaseUrl,
      serviceRoleKey,
      `/rest/v1/spine_schema_registry?tenant_id=eq.${encodeURIComponent(tenantId)}&select=entity_type,field_path,field_key`
    ),
    fetchRestRows<ExpectedFieldRow>(
      supabaseUrl,
      serviceRoleKey,
      "/rest/v1/spine_expected_fields?select=entity_type,expected_fields"
    ),
  ]);

  const tenantConfig = tenantConfigRows[0];
  const domains = Array.isArray(tenantConfig?.domains) ? tenantConfig.domains.filter(Boolean) : [];
  const domainKeys = normalizeAdaptiveSchemaDomains(domains);
  const connectedConnectors = Array.isArray(tenantConfig?.connected_connectors)
    ? tenantConfig.connected_connectors.filter(Boolean)
    : [];

  const baselineEntityTypes = new Set<string>(
    getBaselineAdaptiveEntityTypes(domains, tenantConfig?.industry ?? null)
  );
  const grownEntityTypes = new Set<string>();
  const fieldsByEntity = new Map<string, Set<string>>();

  for (const row of expectedFieldRows) {
    const entityType = row.entity_type || "";
    if (!entityType || (!baselineEntityTypes.has(entityType) && baselineEntityTypes.size > 0))
      continue;
    const fields = parseFieldList(row.expected_fields);
    if (!fieldsByEntity.has(entityType)) fieldsByEntity.set(entityType, new Set());
    const fieldSet = fieldsByEntity.get(entityType)!;
    for (const field of fields) {
      for (const normalized of normalizeFieldName(field)) fieldSet.add(normalized);
    }
  }

  for (const row of registryRows) {
    const entityType = row.entity_type || "";
    const field = row.field_path || row.field_key || "";
    if (!entityType) continue;
    grownEntityTypes.add(entityType);
    if (!fieldsByEntity.has(entityType)) fieldsByEntity.set(entityType, new Set());
    if (field) {
      const fieldSet = fieldsByEntity.get(entityType)!;
      for (const normalized of normalizeFieldName(field)) fieldSet.add(normalized);
    }
  }

  const preliminaryAllowedEntityTypes = Array.from(
    new Set([...baselineEntityTypes, ...grownEntityTypes])
  );
  const mergedFieldsByEntity = Object.fromEntries(
    Array.from(fieldsByEntity.entries()).map(([entityType, fieldSet]) => [
      entityType,
      Array.from(fieldSet).sort(),
    ])
  );
  const successSchema = resolveSuccessSchema({
    domains,
    industry: tenantConfig?.industry ?? null,
    activeCtx: tenantConfig?.active_ctx ?? null,
    connectedConnectors,
    allowedEntityTypes: preliminaryAllowedEntityTypes,
    fieldsByEntity: mergedFieldsByEntity,
    requestedLens,
  });
  const resolved: ResolvedAdaptiveSchema = {
    tenantId,
    domains,
    domainKeys,
    industry: tenantConfig?.industry ?? null,
    activeCtx: tenantConfig?.active_ctx ?? null,
    connectedConnectors,
    allowedEntityTypes: successSchema.allowedEntityTypes,
    fieldsByEntity: successSchema.allowedFieldsByEntity,
    successSchema,
  };

  schemaCache.set(cacheKey, { expiresAt: Date.now() + SCHEMA_CACHE_TTL_MS, value: resolved });
  return resolved;
}

export function getAllowedFieldSetForEntity(
  schema: ResolvedAdaptiveSchema | null | undefined,
  entityType: string
): Set<string> | null {
  if (!schema || !entityType) return null;
  const fields = schema.fieldsByEntity[entityType];
  if (!fields || fields.length === 0) return null;
  return new Set<string>([...fields, ...ADAPTIVE_SCHEMA_PRESERVED_FIELDS]);
}

export function pruneRecordToResolvedSchema(
  record: Record<string, unknown>,
  allowedFields: Set<string> | null
): { record: Record<string, unknown>; droppedFields: string[] } {
  if (!allowedFields) return { record, droppedFields: [] };

  const next: Record<string, unknown> = {};
  const droppedFields: string[] = [];

  for (const [key, value] of Object.entries(record)) {
    if (key.startsWith("_") || key.startsWith("xref_") || allowedFields.has(key)) {
      next[key] = value;
    } else {
      droppedFields.push(key);
    }
  }

  return { record: next, droppedFields };
}
