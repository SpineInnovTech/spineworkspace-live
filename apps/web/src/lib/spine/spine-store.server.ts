import "server-only";

/**
 * SpineStore — provider-agnostic platform contract for the canonical Spine.
 *
 * Frozen laws honored here:
 * - The Spine is the canonical source of operational truth.
 * - Provider choices stay behind stable platform contracts (Postgres adapter
 *   is Supabase today, swappable without touching product code).
 * - Every meaningful mutation records provenance via spine_events.
 * - No credentials are stored in IntegrateWise — connections hold only an
 *   opaque authorizationRef owned by the credential provider.
 */

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export interface MarketplaceApp {
  id: string;
  name: string;
  kind: string;
  version: string;
  description: string;
  icon: string;
  tools: string[];
  manifest: Record<string, unknown>;
  onboarding_trigger: boolean;
  published: boolean;
}

export interface ConnectorRegistryEntry {
  id: string;
  name: string;
  category: "operational" | "cognitive";
  auth_type: "oauth" | "api_key";
  description: string;
  icon: string;
  mcp_tools: string[];
}

export interface SpineConnection {
  id: string;
  tenant_id: string;
  connector_id: string;
  status: string;
  health: string;
  credential_provider: string;
}

export interface AppInstall {
  id: string;
  app_id: string;
  status: string;
  onboarding_completed: boolean;
}

export interface ActivationResult {
  installId: string;
  appId: string;
  connectionsCreated: number;
  onboardingTriggered: boolean;
}

export interface TenantProvisionResult {
  tenantId: string;
  slug: string;
  created: boolean;
  memberLinked: boolean;
}

export interface SpineStore {
  provisionTenant(input: {
    slug: string;
    name: string;
    industry?: string;
    department?: string;
    ownerId?: string;
    ownerEmail?: string;
    ownerName?: string;
  }): Promise<TenantProvisionResult>;
  listMarketplaceApps(): Promise<MarketplaceApp[]>;
  getMarketplaceApp(appId: string): Promise<MarketplaceApp | null>;
  listConnectorRegistry(): Promise<ConnectorRegistryEntry[]>;
  listConnections(tenantSlug: string): Promise<SpineConnection[]>;
  listAppInstalls(tenantSlug: string): Promise<AppInstall[]>;
  activateApp(input: {
    tenantSlug: string;
    appId: string;
    actorId?: string;
  }): Promise<ActivationResult>;
  activateConnector(input: {
    tenantSlug: string;
    connectorId: string;
    actorId?: string;
  }): Promise<SpineConnection>;
  completeAppOnboarding(input: {
    tenantSlug: string;
    appId: string;
    actorId?: string;
  }): Promise<{ installId: string; status: string }>;
}

/* ── Supabase adapter (current provider) ─────────────────────── */

let client: SupabaseClient | null = null;

function supabase(): SupabaseClient {
  if (!client) {
    const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !key) throw new Error("Spine store misconfigured: missing Supabase env");
    client = createClient(url, key, { auth: { persistSession: false } });
  }
  return client;
}

async function tenantIdBySlug(slug: string): Promise<string> {
  const { data, error } = await supabase()
    .from("spine_tenants")
    .select("id")
    .eq("slug", slug)
    .single();
  if (error || !data) throw new Error(`Unknown tenant: ${slug}`);
  return data.id as string;
}

async function emitEvent(input: {
  tenantId: string;
  actorId?: string;
  actorKind?: string;
  action: string;
  refTable?: string;
  refId?: string;
  evidence?: Record<string, unknown>;
}) {
  await supabase().from("spine_events").insert({
    tenant_id: input.tenantId,
    actor_id: input.actorId ?? null,
    actor_kind: input.actorKind ?? "user",
    action: input.action,
    ref_table: input.refTable ?? null,
    ref_id: input.refId ?? null,
    evidence: input.evidence ?? {},
  });
}

export const spineStore: SpineStore = {
  async provisionTenant({ slug, name, industry, department, ownerId, ownerEmail, ownerName }) {
    // 1. Tenant: idempotent by slug
    const { data: existing } = await supabase()
      .from("spine_tenants")
      .select("id")
      .eq("slug", slug)
      .maybeSingle();

    let tenantId: string;
    let created = false;
    if (existing) {
      tenantId = existing.id as string;
    } else {
      const { data: inserted, error: insertError } = await supabase()
        .from("spine_tenants")
        .insert({ slug, name, industry: industry ?? null })
        .select("id")
        .single();
      if (insertError || !inserted) throw new Error(insertError?.message ?? "Tenant creation failed");
      tenantId = inserted.id as string;
      created = true;
    }

    // 2. Owner profile + membership (only for a real auth user — FK to auth.users)
    let memberLinked = false;
    if (ownerId) {
      await supabase()
        .from("profiles")
        .upsert(
          { id: ownerId, email: ownerEmail ?? null, full_name: ownerName ?? null },
          { onConflict: "id" }
        );
      const { error: memberError } = await supabase()
        .from("workspace_members")
        .upsert(
          { tenant_id: tenantId, user_id: ownerId, role: "owner", department: department ?? null },
          { onConflict: "tenant_id,user_id" }
        );
      memberLinked = !memberError;
    }

    // 3. Provenance
    await emitEvent({
      tenantId,
      actorId: ownerId,
      action: created ? "tenant.provisioned" : "tenant.reconciled",
      refTable: "spine_tenants",
      refId: tenantId,
      evidence: { slug, name, industry: industry ?? null, memberLinked },
    });

    return { tenantId, slug, created, memberLinked };
  },

  async listMarketplaceApps() {
    const { data, error } = await supabase()
      .from("spine_marketplace_apps")
      .select("*")
      .eq("published", true)
      .order("name");
    if (error) throw new Error(error.message);
    return (data ?? []) as MarketplaceApp[];
  },

  async getMarketplaceApp(appId) {
    const { data } = await supabase()
      .from("spine_marketplace_apps")
      .select("*")
      .eq("id", appId)
      .maybeSingle();
    return (data as MarketplaceApp) ?? null;
  },

  async listConnectorRegistry() {
    const { data, error } = await supabase()
      .from("spine_connector_registry")
      .select("*")
      .eq("published", true)
      .order("category")
      .order("name");
    if (error) throw new Error(error.message);
    return (data ?? []) as ConnectorRegistryEntry[];
  },

  async listConnections(tenantSlug) {
    const tenantId = await tenantIdBySlug(tenantSlug);
    const { data, error } = await supabase()
      .from("spine_connections")
      .select("id, tenant_id, connector_id, status, health, credential_provider")
      .eq("tenant_id", tenantId);
    if (error) throw new Error(error.message);
    return (data ?? []) as SpineConnection[];
  },

  async listAppInstalls(tenantSlug) {
    const tenantId = await tenantIdBySlug(tenantSlug);
    const { data, error } = await supabase()
      .from("spine_app_installs")
      .select("id, app_id, status, onboarding_completed")
      .eq("tenant_id", tenantId);
    if (error) throw new Error(error.message);
    return (data ?? []) as AppInstall[];
  },

  async activateApp({ tenantSlug, appId, actorId }) {
    const tenantId = await tenantIdBySlug(tenantSlug);
    const app = await this.getMarketplaceApp(appId);
    if (!app) throw new Error(`Unknown marketplace app: ${appId}`);

    // 1. Record the install (idempotent per tenant+app)
    const { data: install, error: installError } = await supabase()
      .from("spine_app_installs")
      .upsert(
        {
          tenant_id: tenantId,
          app_id: appId,
          status: "activating",
          installed_by: actorId ?? null,
        },
        { onConflict: "tenant_id,app_id" }
      )
      .select("id")
      .single();
    if (installError || !install) throw new Error(installError?.message ?? "Install failed");

    // 2. Create pending connections for every tool in the package
    const tools: string[] = Array.isArray(app.tools) ? app.tools : [];
    const rows = tools.map((connectorId) => ({
      tenant_id: tenantId,
      connector_id: connectorId,
      credential_provider: "descope",
      status: "pending",
      health: "unknown",
      connected_by: actorId ?? null,
    }));
    let connectionsCreated = 0;
    if (rows.length > 0) {
      const { data: created } = await supabase()
        .from("spine_connections")
        .upsert(rows, { onConflict: "tenant_id,connector_id", ignoreDuplicates: true })
        .select("id, connector_id");
      connectionsCreated = created?.length ?? 0;

      // Provenance for every connection registered by this activation
      if (created && created.length > 0) {
        await supabase()
          .from("spine_events")
          .insert(
            created.map((row) => ({
              tenant_id: tenantId,
              actor_id: actorId ?? null,
              actor_kind: "user",
              action: "connection.requested",
              ref_table: "spine_connections",
              ref_id: row.id as string,
              evidence: { connectorId: row.connector_id, via: `app:${appId}` },
            }))
          );
      }
    }

    // 3. Provenance: app.installed event (the onboarding trigger)
    await emitEvent({
      tenantId,
      actorId,
      action: "app.installed",
      refTable: "spine_app_installs",
      refId: install.id as string,
      evidence: { appId, tools: tools.length, trigger: app.onboarding_trigger ? "onboarding.start" : null },
    });

    return {
      installId: install.id as string,
      appId,
      connectionsCreated,
      onboardingTriggered: Boolean(app.onboarding_trigger),
    };
  },

  async activateConnector({ tenantSlug, connectorId, actorId }) {
    const tenantId = await tenantIdBySlug(tenantSlug);
    const { data, error } = await supabase()
      .from("spine_connections")
      .upsert(
        {
          tenant_id: tenantId,
          connector_id: connectorId,
          credential_provider: "descope",
          status: "pending",
          health: "unknown",
          connected_by: actorId ?? null,
        },
        { onConflict: "tenant_id,connector_id" }
      )
      .select("id, tenant_id, connector_id, status, health, credential_provider")
      .single();
    if (error || !data) throw new Error(error?.message ?? "Activation failed");

    await emitEvent({
      tenantId,
      actorId,
      action: "connection.requested",
      refTable: "spine_connections",
      refId: data.id as string,
      evidence: { connectorId },
    });

    return data as SpineConnection;
  },

  async completeAppOnboarding({ tenantSlug, appId, actorId }) {
    const tenantId = await tenantIdBySlug(tenantSlug);
    const { data, error } = await supabase()
      .from("spine_app_installs")
      .update({ onboarding_completed: true, status: "active", updated_at: new Date().toISOString() })
      .eq("tenant_id", tenantId)
      .eq("app_id", appId)
      .select("id, status")
      .single();
    if (error || !data) throw new Error(error?.message ?? "Install not found");

    await emitEvent({
      tenantId,
      actorId,
      action: "app.onboarding_completed",
      refTable: "spine_app_installs",
      refId: data.id as string,
      evidence: { appId },
    });

    return { installId: data.id as string, status: data.status as string };
  },
};
