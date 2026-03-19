/**
 * Tenant Spine config helpers for THINK (optional tenant check).
 * Resolves tenant_id → allowed entity types from tenant_spine_config (Adaptive Spine).
 * See HARDENING_AND_WIRING.md §7: THINK tenant check.
 */
import { resolveTenantAdaptiveSchema } from "@integratewise/types";

/** Map tenant_spine_config.domains to allowed entity types (aligned with normalizer). */
const DOMAIN_TO_ENTITY_TYPES: Record<string, string[]> = {
  SALES: ["account", "contact", "deal", "opportunity", "activity", "campaign"],
  REVOPS: [
    "account",
    "opportunity",
    "contact",
    "activity",
    "campaign",
    "pipeline_stage",
    "forecast",
    "quota",
  ],
  CSM: ["account", "contact", "ticket", "engagement", "contract", "risk_register", "task"],
  CUSTOMER_SUCCESS: [
    "account",
    "contact",
    "success_plan",
    "ticket",
    "engagement",
    "contract",
    "risk_register",
    "stakeholder_outcome",
    "task",
  ],
  FINANCE: ["invoice", "subscription", "payment", "customer"],
  BIZOPS: ["account", "contact", "deal", "invoice", "task"],
  PRODUCT_ENGINEERING: ["sprint", "deployment", "incident", "project"],
  SERVICE: ["ticket", "contact", "account"],
};

const TENANT_DOMAIN_TO_KEY: Record<string, string> = {
  CSM: "CUSTOMER_SUCCESS",
  ENGINEERING: "PRODUCT_ENGINEERING",
  SUPPORT: "SERVICE",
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
