/**
 * Tenant Spine config helpers for THINK (optional tenant check).
 * Resolves tenant_id → allowed entity types from tenant_spine_config (Adaptive Spine).
 * See HARDENING_AND_WIRING.md §7: THINK tenant check.
 */
import { resolveTenantAdaptiveSchema } from "@integratewise/types";

/** Map tenant_spine_config.domains to allowed entity types (aligned with normalizer). */
const DOMAIN_TO_ENTITY_TYPES: Record<string, string[]> = {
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
  // Legacy alias kept for older tenant configs.
  CSM: [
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
  PERSONAL: [
    "task",
    "note",
    "activity",
    "calendar_event",
    "bookmark",
    "goal",
    "daily_reflection",
  ],
};

const TENANT_DOMAIN_TO_KEY: Record<string, string> = {
  CSM: "CUSTOMER_SUCCESS",
  ENGINEERING: "PRODUCT_ENGINEERING",
  SUPPORT: "SERVICE",
  SERVICE_OPS: "SERVICE",
  SUPPLY_CHAIN: "PROCUREMENT",
  PROCUREMENT: "PROCUREMENT",
  LEGAL: "BIZOPS",
  HR: "BIZOPS",
  PROJECTS: "BIZOPS",
};

export type ThinkEnv = {
  SUPABASE_URL?: string;
  SUPABASE_SERVICE_KEY?: string;
};

/**
 * Fetch allowed entity types for tenant from tenant_spine_config.
 * Returns null when no config or no Supabase (allow-all behaviour).
 */
export async function getTenantAllowedEntityTypes(
  env: ThinkEnv,
  tenantId: string
): Promise<Set<string> | null> {
  if (!tenantId || !env.SUPABASE_URL || !env.SUPABASE_SERVICE_KEY) return null;
  try {
    const resolved = await resolveTenantAdaptiveSchema({
      supabaseUrl: env.SUPABASE_URL,
      serviceRoleKey: env.SUPABASE_SERVICE_KEY,
      tenantId,
    });
    if (resolved?.allowedEntityTypes?.length) {
      return new Set(resolved.allowedEntityTypes);
    }

    const res = await fetch(
      `${env.SUPABASE_URL}/rest/v1/tenant_spine_config?tenant_id=eq.${encodeURIComponent(tenantId)}&select=domains`,
      {
        headers: {
          apikey: env.SUPABASE_SERVICE_KEY,
          Authorization: `Bearer ${env.SUPABASE_SERVICE_KEY}`,
        },
      }
    );
    if (!res.ok) return null;
    const rows = (await res.json()) as { domains: string[] }[];
    const domains = rows?.[0]?.domains;
    if (!Array.isArray(domains) || domains.length === 0) return null;
    const keys = domains.map((d) => TENANT_DOMAIN_TO_KEY[d] || d);
    const allowed = new Set<string>();
    for (const k of keys) {
      const types = DOMAIN_TO_ENTITY_TYPES[k];
      if (types) types.forEach((t) => allowed.add(t));
    }
    return allowed.size > 0 ? allowed : null;
  } catch {
    return null;
  }
}
