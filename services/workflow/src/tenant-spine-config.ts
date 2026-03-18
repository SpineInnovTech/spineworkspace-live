/**
 * Shared tenant Spine config — single source for resolving tenant_id → Spine config.
 * Used by BFF (dashboard, projection, readiness) and views (Entity 360) for tenant-scoped behaviour.
 */

export interface TenantSpineConfigEnv {
  SUPABASE_URL?: string;
  SUPABASE_SERVICE_ROLE_KEY?: string;
}

export interface TenantSpineConfigJson {
  domains: string[];
  active_ctx: string;
  schema_version: string;
  depth_matrix_snapshot: Record<string, unknown>;
  connected_connectors: string[];
  industry?: string | null;
  company_size?: string | null;
  user_type?: string | null;
}

export interface TenantKnowledgeReadPolicy {
  linkKnowledgeUI: boolean;
  approvedOnly: boolean;
}

const DEFAULT: TenantSpineConfigJson = {
  domains: [],
  active_ctx: "CTX_BIZOPS",
  schema_version: "1",
  depth_matrix_snapshot: {},
  connected_connectors: [],
};

function readBooleanFlag(value: unknown, defaultValue: boolean): boolean {
  if (value === undefined || value === null) return defaultValue;
  if (typeof value === "boolean") return value;
  const normalized = String(value).trim().toLowerCase();
  if (normalized === "") return defaultValue;
  return normalized === "true" || normalized === "yes" || normalized === "1" || normalized === "on";
}

/** Returns tenant Spine config as JSON. When Supabase is not set or tenant missing, returns default (empty domains). */
export async function getTenantSpineConfigJson(
  env: TenantSpineConfigEnv,
  tenantId: string
): Promise<TenantSpineConfigJson> {
  if (!tenantId) return { ...DEFAULT, domains: [], connected_connectors: [] };
  if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) return { ...DEFAULT };
  const { createClient } = await import("@supabase/supabase-js");
  const supabase = createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY);
  const { data, error } = await supabase
    .from("tenant_spine_config")
    .select(
      "tenant_id, domains, active_ctx, org_type, schema_version, depth_matrix_snapshot, connected_connectors, industry, company_size, user_type, updated_at"
    )
    .eq("tenant_id", tenantId)
    .single();
  if (error || !data) return { ...DEFAULT };
  return {
    domains: (data.domains as string[]) ?? [],
    active_ctx: data.active_ctx ?? "CTX_BIZOPS",
    schema_version: data.schema_version ?? "1",
    depth_matrix_snapshot: (data.depth_matrix_snapshot as Record<string, unknown>) ?? {},
    connected_connectors: (data.connected_connectors as string[]) ?? [],
    industry: data.industry ?? undefined,
    company_size: data.company_size ?? undefined,
    user_type: data.user_type ?? undefined,
  };
}

/**
 * Returns whether Entity 360 and Twin may read Knowledge UI (compounding space).
 * From onboarding: depth_matrix_snapshot.link_knowledge_ui_to_entity360.
 * Default true for backward compatibility.
 */
export async function getTenantLinkKnowledgeToEntity360(
  env: TenantSpineConfigEnv,
  tenantId: string
): Promise<boolean> {
  const policy = await getTenantKnowledgeReadPolicy(env, tenantId);
  return policy.linkKnowledgeUI;
}

export async function getTenantKnowledgeReadPolicy(
  env: TenantSpineConfigEnv,
  tenantId: string
): Promise<TenantKnowledgeReadPolicy> {
  const config = await getTenantSpineConfigJson(env, tenantId);
  const snapshot = config.depth_matrix_snapshot ?? {};
  const approvedOnlyValue =
    snapshot.limit_flow_c_to_approved_memory ??
    snapshot.flow_c_approved_only ??
    snapshot.approved_compounding_only ??
    snapshot.compounding_memory_approved_only ??
    snapshot.knowledge_ui_approved_only;

  return {
    linkKnowledgeUI: readBooleanFlag(snapshot.link_knowledge_ui_to_entity360, true),
    approvedOnly: readBooleanFlag(approvedOnlyValue, false),
  };
}
