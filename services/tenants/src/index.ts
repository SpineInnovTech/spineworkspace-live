/**
 * Tenants Service
 *
 * Multi-tenant context resolution, tenant CRUD, invitation system,
 * SSO configuration, and tenant management API for IntegrateWise OS.
 */

import { Hono } from "hono";
import { cors } from "hono/cors";
import { neon } from "@neondatabase/serverless";
import { getSerializableCatalog } from "@integratewise/connectors";
import { resolveTenantContext, getPlanLimits, getTenantBySlug } from "./context";
import type { Env } from "./context";
import type { Plan, WorkspaceType } from "./types";

// AES-256-GCM token encryption helpers
async function deriveKey(secret: string): Promise<CryptoKey> {
  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret.slice(0, 32).padEnd(32, "0")),
    { name: "AES-GCM" },
    false,
    ["encrypt", "decrypt"]
  );
  return keyMaterial;
}

async function encryptToken(plaintext: string, encryptionKey?: string): Promise<string> {
  if (!encryptionKey || !plaintext) return plaintext;
  const key = await deriveKey(encryptionKey);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const encoded = new TextEncoder().encode(plaintext);
  const ciphertext = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, encoded);
  const combined = new Uint8Array(iv.length + new Uint8Array(ciphertext).length);
  combined.set(iv);
  combined.set(new Uint8Array(ciphertext), iv.length);
  return `enc:${btoa(String.fromCharCode(...combined))}`;
}

const app = new Hono<{ Bindings: Env }>();

async function triggerInitialConnectorHydration(
  env: Env,
  tenantId: string,
  provider: string
): Promise<void> {
  if (!tenantId || !env.CONNECTOR_SYNC) return;

  const response = await env.CONNECTOR_SYNC.fetch(
    new Request(`http://connector-sync/api/sync/${tenantId}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-tenant-id": tenantId,
      },
      body: JSON.stringify({
        provider,
        phase: "creamy",
      }),
    })
  );

  if (!response.ok) {
    const message = await response.text().catch(() => "Unknown error");
    throw new Error(`Initial creamy sync trigger failed for ${provider}: ${response.status} ${message}`);
  }
}

// CORS middleware
app.use("*", cors());

// Health check
app.get("/health", (c) => {
  return c.json({ status: "ok", service: "tenants", version: "v1.0" });
});

// ============================================================================
// TENANT CONTEXT RESOLUTION
// ============================================================================

/**
 * GET /context
 * Get tenant context for current request
 */
app.get("/context", async (c) => {
  try {
    const context = await resolveTenantContext(c.req.raw, c.env);
    return c.json(context);
  } catch (error: any) {
    return c.json({ error: error.message }, 400);
  }
});

/**
 * GET /resolve/:slug
 * Resolve tenant ID from slug (for subdomain routing)
 */
app.get("/resolve/:slug", async (c) => {
  const slug = c.req.param("slug");

  try {
    const tenantId = await getTenantBySlug(slug, c.env);

    if (!tenantId) {
      return c.json({ error: "Tenant not found" }, 404);
    }

    return c.json({ tenant_id: tenantId, slug });
  } catch (error: any) {
    return c.json({ error: error.message }, 500);
  }
});

/**
 * GET /limits/:plan
 * Get plan limits for a specific plan
 */
app.get("/limits/:plan", (c) => {
  const plan = c.req.param("plan") as Plan;
  const validPlans = ["personal", "team", "org", "enterprise"];

  if (!validPlans.includes(plan)) {
    return c.json({ error: "Invalid plan" }, 400);
  }

  const limits = getPlanLimits(plan);
  return c.json({ plan, limits });
});

// ============================================================================
// TENANT CRUD
// ============================================================================

/**
 * GET /v1/tenants/:tenantId
 * Get full tenant details
 */
app.get("/v1/tenants/:tenantId", async (c) => {
  const sql = neon(c.env.DATABASE_URL);
  const tenantId = c.req.param("tenantId");
  const requestingTenantId = c.req.header("x-tenant-id");

  // Tenants can only access their own data
  if (requestingTenantId && requestingTenantId !== tenantId) {
    return c.json({ error: "Access denied" }, 403);
  }

  try {
    const result = await sql`
      SELECT 
        t.*,
        s.plan as subscription_plan,
        s.status as subscription_status,
        s.current_period_end,
        s.trial_end
      FROM tenants t
      LEFT JOIN subscriptions s ON t.id = s.tenant_id AND s.status IN ('active', 'trialing')
      WHERE t.id = ${tenantId}
    `;

    if (!result || result.length === 0) {
      return c.json({ error: "Tenant not found" }, 404);
    }

    return c.json({ tenant: result[0] });
  } catch (error: any) {
    return c.json({ error: error.message }, 500);
  }
});

/**
 * PATCH /v1/tenants/:tenantId
 * Update tenant settings (self-service)
 */
app.patch("/v1/tenants/:tenantId", async (c) => {
  const sql = neon(c.env.DATABASE_URL);
  const tenantId = c.req.param("tenantId");
  const requestingTenantId = c.req.header("x-tenant-id");
  const body = await c.req.json();

  // Tenants can only update their own data
  if (requestingTenantId !== tenantId) {
    return c.json({ error: "Access denied" }, 403);
  }

  // Self-service updates are limited
  const allowedFields = ["name", "settings", "metadata"];
  const updates: string[] = [];
  const values: any[] = [];

  for (const [key, value] of Object.entries(body)) {
    if (allowedFields.includes(key)) {
      updates.push(`${key} = $${values.length + 1}`);
      values.push(key === "settings" || key === "metadata" ? JSON.stringify(value) : value);
    }
  }

  if (updates.length === 0) {
    return c.json({ error: "No valid fields to update" }, 400);
  }

  try {
    updates.push(`updated_at = NOW()`);
    values.push(tenantId);

    const query = `UPDATE tenants SET ${updates.join(", ")} WHERE id = $${values.length} RETURNING *`;
    const result = await sql(query, values);

    return c.json({ success: true, tenant: result[0] });
  } catch (error: any) {
    return c.json({ error: error.message }, 500);
  }
});

// ============================================================================
// WORKSPACE MANAGEMENT
// ============================================================================

/**
 * GET /v1/tenants/:tenantId/workspaces
 * List workspaces for a tenant
 */
app.get("/v1/tenants/:tenantId/workspaces", async (c) => {
  const sql = neon(c.env.DATABASE_URL);
  const tenantId = c.req.param("tenantId");
  const requestingTenantId = c.req.header("x-tenant-id");

  if (requestingTenantId !== tenantId) {
    return c.json({ error: "Access denied" }, 403);
  }

  try {
    const workspaces = await sql`
      SELECT * FROM workspaces 
      WHERE tenant_id = ${tenantId}
      ORDER BY created_at DESC
    `;

    return c.json({ workspaces });
  } catch (error: any) {
    return c.json({ error: error.message }, 500);
  }
});

/**
 * POST /v1/tenants/:tenantId/workspaces
 * Create a new workspace
 */
app.post("/v1/tenants/:tenantId/workspaces", async (c) => {
  const sql = neon(c.env.DATABASE_URL);
  const tenantId = c.req.param("tenantId");
  const requestingTenantId = c.req.header("x-tenant-id");
  const body = await c.req.json();

  if (requestingTenantId !== tenantId) {
    return c.json({ error: "Access denied" }, 403);
  }

  const { name, type = "production" as WorkspaceType, settings = {} } = body;

  if (!name) {
    return c.json({ error: "name is required" }, 400);
  }

  try {
    const workspaceId = crypto.randomUUID();

    await sql`
      INSERT INTO workspaces (id, tenant_id, name, type, settings)
      VALUES (${workspaceId}, ${tenantId}, ${name}, ${type}, ${JSON.stringify(settings)})
    `;

    return c.json(
      {
        success: true,
        workspace: { id: workspaceId, tenant_id: tenantId, name, type, settings },
      },
      201
    );
  } catch (error: any) {
    return c.json({ error: error.message }, 500);
  }
});

/**
 * DELETE /v1/tenants/:tenantId/workspaces/:workspaceId
 * Delete a workspace
 */
app.delete("/v1/tenants/:tenantId/workspaces/:workspaceId", async (c) => {
  const sql = neon(c.env.DATABASE_URL);
  const tenantId = c.req.param("tenantId");
  const workspaceId = c.req.param("workspaceId");
  const requestingTenantId = c.req.header("x-tenant-id");

  if (requestingTenantId !== tenantId) {
    return c.json({ error: "Access denied" }, 403);
  }

  try {
    // Check if it's the only workspace
    const count = await sql`
      SELECT COUNT(*) as total FROM workspaces WHERE tenant_id = ${tenantId}
    `;

    if (parseInt(count[0]?.total || "0") <= 1) {
      return c.json({ error: "Cannot delete the only workspace" }, 400);
    }

    await sql`
      DELETE FROM workspaces 
      WHERE id = ${workspaceId} AND tenant_id = ${tenantId}
    `;

    return c.json({ success: true, deleted: true });
  } catch (error: any) {
    return c.json({ error: error.message }, 500);
  }
});

// ============================================================================
// USER INVITATION SYSTEM
// ============================================================================

/**
 * GET /v1/tenants/:tenantId/users
 * List users for a tenant
 */
app.get("/v1/tenants/:tenantId/users", async (c) => {
  const sql = neon(c.env.DATABASE_URL);
  const tenantId = c.req.param("tenantId");
  const requestingTenantId = c.req.header("x-tenant-id");

  if (requestingTenantId !== tenantId) {
    return c.json({ error: "Access denied" }, 403);
  }

  try {
    const users = await sql`
      SELECT id, email, name, avatar_url, status, last_seen_at, metadata, created_at
      FROM tenant_users 
      WHERE tenant_id = ${tenantId}
      ORDER BY created_at DESC
    `;

    return c.json({ users });
  } catch (error: any) {
    return c.json({ error: error.message }, 500);
  }
});

/**
 * POST /v1/tenants/:tenantId/invitations
 * Invite a new user to the tenant
 */
app.post("/v1/tenants/:tenantId/invitations", async (c) => {
  const sql = neon(c.env.DATABASE_URL);
  const tenantId = c.req.param("tenantId");
  const requestingTenantId = c.req.header("x-tenant-id");
  const body = await c.req.json();

  if (requestingTenantId !== tenantId) {
    return c.json({ error: "Access denied" }, 403);
  }

  const { email, role = "member", name } = body;

  if (!email) {
    return c.json({ error: "email is required" }, 400);
  }

  try {
    // Check plan limits
    const context = await resolveTenantContext(c.req.raw, c.env);
    const currentUserCount = await sql`
      SELECT COUNT(*) as total FROM tenant_users WHERE tenant_id = ${tenantId}
    `;

    if (parseInt(currentUserCount[0]?.total || "0") >= context.limits.users) {
      return c.json(
        {
          error: "User limit reached for your plan",
          limit: context.limits.users,
          upgrade_url: "/upgrade",
        },
        403
      );
    }

    // Check if user already exists
    const existing = await sql`
      SELECT id FROM tenant_users WHERE tenant_id = ${tenantId} AND email = ${email}
    `;

    if (existing.length > 0) {
      return c.json({ error: "User already exists in this tenant" }, 409);
    }

    // Create invitation token
    const invitationToken = crypto.randomUUID();
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

    // Create user with invited status
    const userId = crypto.randomUUID();
    const metadata = {
      role,
      invitation_token: invitationToken,
      invitation_expires_at: expiresAt.toISOString(),
    };

    await sql`
      INSERT INTO tenant_users (id, tenant_id, email, name, status, metadata)
      VALUES (${userId}, ${tenantId}, ${email}, ${name || null}, 'invited', ${JSON.stringify(metadata)})
    `;

    // In production, send invitation email here
    // await sendInvitationEmail(email, invitationToken, tenantId);

    return c.json(
      {
        success: true,
        invitation: {
          id: userId,
          email,
          role,
          status: "invited",
          expires_at: expiresAt.toISOString(),
          // Include token only for testing; in production, send via email
          token: invitationToken,
        },
      },
      201
    );
  } catch (error: any) {
    return c.json({ error: error.message }, 500);
  }
});

/**
 * POST /v1/invitations/accept
 * Accept an invitation (public endpoint)
 */
app.post("/v1/invitations/accept", async (c) => {
  const sql = neon(c.env.DATABASE_URL);
  const body = await c.req.json();

  const { token, name } = body;

  if (!token) {
    return c.json({ error: "token is required" }, 400);
  }

  try {
    // Find user with this invitation token
    const result = await sql`
      SELECT * FROM tenant_users 
      WHERE status = 'invited' 
      AND metadata->>'invitation_token' = ${token}
    `;

    if (!result || result.length === 0) {
      return c.json({ error: "Invalid or expired invitation" }, 404);
    }

    const user = result[0] as any;
    const expiresAt = new Date(user.metadata?.invitation_expires_at);

    if (expiresAt < new Date()) {
      return c.json({ error: "Invitation has expired" }, 410);
    }

    // Activate user
    const updatedMetadata = { ...user.metadata };
    delete updatedMetadata.invitation_token;
    delete updatedMetadata.invitation_expires_at;

    await sql`
      UPDATE tenant_users 
      SET status = 'active', 
          name = COALESCE(${name}, name),
          metadata = ${JSON.stringify(updatedMetadata)},
          updated_at = NOW()
      WHERE id = ${user.id}
    `;

    return c.json({
      success: true,
      user: {
        id: user.id,
        tenant_id: user.tenant_id,
        email: user.email,
        status: "active",
      },
    });
  } catch (error: any) {
    return c.json({ error: error.message }, 500);
  }
});

/**
 * DELETE /v1/tenants/:tenantId/users/:userId
 * Remove a user from the tenant
 */
app.delete("/v1/tenants/:tenantId/users/:userId", async (c) => {
  const sql = neon(c.env.DATABASE_URL);
  const tenantId = c.req.param("tenantId");
  const userId = c.req.param("userId");
  const requestingTenantId = c.req.header("x-tenant-id");
  const requestingUserId = c.req.header("x-user-id");

  if (requestingTenantId !== tenantId) {
    return c.json({ error: "Access denied" }, 403);
  }

  // Users cannot remove themselves
  if (requestingUserId === userId) {
    return c.json({ error: "Cannot remove yourself" }, 400);
  }

  try {
    // Check if user is the owner
    const user = await sql`
      SELECT metadata FROM tenant_users WHERE id = ${userId} AND tenant_id = ${tenantId}
    `;

    if (user.length === 0) {
      return c.json({ error: "User not found" }, 404);
    }

    if ((user[0] as any).metadata?.role === "owner") {
      return c.json({ error: "Cannot remove the tenant owner" }, 400);
    }

    await sql`
      DELETE FROM tenant_users WHERE id = ${userId} AND tenant_id = ${tenantId}
    `;

    return c.json({ success: true, deleted: true });
  } catch (error: any) {
    return c.json({ error: error.message }, 500);
  }
});

// ============================================================================
// SSO CONFIGURATION
// ============================================================================

/**
 * GET /v1/tenants/:tenantId/sso
 * Get SSO configuration for a tenant
 */
app.get("/v1/tenants/:tenantId/sso", async (c) => {
  const sql = neon(c.env.DATABASE_URL);
  const tenantId = c.req.param("tenantId");
  const requestingTenantId = c.req.header("x-tenant-id");

  if (requestingTenantId !== tenantId) {
    return c.json({ error: "Access denied" }, 403);
  }

  try {
    const result = await sql`
      SELECT settings->'sso' as sso FROM tenants WHERE id = ${tenantId}
    `;

    if (!result || result.length === 0) {
      return c.json({ error: "Tenant not found" }, 404);
    }

    const sso = (result[0] as any)?.sso || { enabled: false };

    // Mask sensitive data
    if (sso.client_secret) {
      sso.client_secret = "********";
    }

    return c.json({ sso });
  } catch (error: any) {
    return c.json({ error: error.message }, 500);
  }
});

/**
 * PUT /v1/tenants/:tenantId/sso
 * Configure SSO for a tenant (enterprise feature)
 */
app.put("/v1/tenants/:tenantId/sso", async (c) => {
  const sql = neon(c.env.DATABASE_URL);
  const tenantId = c.req.param("tenantId");
  const requestingTenantId = c.req.header("x-tenant-id");
  const body = await c.req.json();

  if (requestingTenantId !== tenantId) {
    return c.json({ error: "Access denied" }, 403);
  }

  // Check if plan supports SSO
  try {
    const context = await resolveTenantContext(c.req.raw, c.env);
    if (context.plan !== "enterprise" && context.plan !== "org") {
      return c.json(
        {
          error: "SSO is available on Org and Enterprise plans",
          upgrade_url: "/upgrade",
        },
        403
      );
    }
  } catch {
    return c.json({ error: "Could not verify plan" }, 500);
  }

  const {
    enabled = false,
    provider, // 'okta', 'azure_ad', 'google', 'saml'
    domain,
    client_id,
    client_secret,
    issuer_url,
    metadata_url,
    enforce = false, // Force all users to use SSO
  } = body;

  const ssoConfig = {
    enabled,
    provider,
    domain,
    client_id,
    client_secret,
    issuer_url,
    metadata_url,
    enforce,
    configured_at: new Date().toISOString(),
  };

  try {
    await sql`
      UPDATE tenants 
      SET settings = jsonb_set(COALESCE(settings, '{}')::jsonb, '{sso}', ${JSON.stringify(ssoConfig)}::jsonb),
          updated_at = NOW()
      WHERE id = ${tenantId}
    `;

    // Mask secret in response
    const responseConfig = { ...ssoConfig, client_secret: "********" };

    return c.json({ success: true, sso: responseConfig });
  } catch (error: any) {
    return c.json({ error: error.message }, 500);
  }
});

// ============================================================================
// USAGE & LIMITS
// ============================================================================

/**
 * GET /v1/tenants/:tenantId/usage
 * Get usage metrics for a tenant
 */
app.get("/v1/tenants/:tenantId/usage", async (c) => {
  const sql = neon(c.env.DATABASE_URL);
  const tenantId = c.req.param("tenantId");
  const requestingTenantId = c.req.header("x-tenant-id");

  if (requestingTenantId !== tenantId) {
    return c.json({ error: "Access denied" }, 403);
  }

  try {
    const context = await resolveTenantContext(c.req.raw, c.env);

    // Get current usage
    const usage = await sql`
      SELECT 
        (SELECT COUNT(*) FROM tenant_users WHERE tenant_id = ${tenantId} AND status = 'active') as users,
        (SELECT COUNT(*) FROM connectors WHERE tenant_id = ${tenantId}) as connectors,
        (SELECT COUNT(*) FROM iq_sessions WHERE tenant_id = ${tenantId} AND created_at > NOW() - INTERVAL '30 days') as ai_sessions_30d
    `;

    const currentUsage = (usage[0] as any) || { users: 0, connectors: 0, ai_sessions_30d: 0 };

    return c.json({
      plan: context.plan,
      limits: context.limits,
      usage: {
        users: {
          current: parseInt(currentUsage.users),
          limit: context.limits.users,
          percentage: Math.round((parseInt(currentUsage.users) / context.limits.users) * 100),
        },
        connectors: {
          current: parseInt(currentUsage.connectors),
          limit: context.limits.connectors,
          percentage:
            context.limits.connectors === Infinity
              ? 0
              : Math.round((parseInt(currentUsage.connectors) / context.limits.connectors) * 100),
        },
        ai_sessions: {
          current: parseInt(currentUsage.ai_sessions_30d),
          limit: context.limits.aiSessions,
          percentage:
            context.limits.aiSessions === Infinity
              ? 0
              : Math.round(
                  (parseInt(currentUsage.ai_sessions_30d) / context.limits.aiSessions) * 100
                ),
        },
      },
    });
  } catch (error: any) {
    return c.json({ error: error.message }, 500);
  }
});

// ============================================================================
// CONNECTOR OAUTH & STATUS (Phase 1 — Token Circuit)
// ============================================================================

/**
 * Supabase client helper — uses service role key for backend access.
 * Writes to the Supabase `connectors` table (which has RLS + service_role policy).
 */
function supabaseAdmin(env: Env) {
  const url = env.SUPABASE_URL;
  const key = env.SUPABASE_SERVICE_ROLE_KEY;
  return {
    async query(_sql: string, _params?: Record<string, unknown>) {
      // Use Supabase REST API (PostgREST) for simple ops
      throw new Error("Use rpc/rest helpers below");
    },
    /** SELECT rows from a table with filters */
    async select(table: string, filters: Record<string, string>, columns = "*") {
      const filterParts = Object.entries(filters).map(([k, v]) => `${k}=eq.${v}`);
      const qs = filterParts.join("&");
      const res = await fetch(`${url}/rest/v1/${table}?${qs}&select=${columns}`, {
        headers: {
          apikey: key,
          Authorization: `Bearer ${key}`,
          "Content-Type": "application/json",
        },
      });
      if (!res.ok) throw new Error(`Supabase select failed: ${res.status} ${await res.text()}`);
      return res.json() as Promise<any[]>;
    },
    /** UPSERT a row (insert or update on conflict) */
    async upsert(table: string, data: Record<string, unknown>, onConflict: string) {
      const res = await fetch(`${url}/rest/v1/${table}?on_conflict=${onConflict}`, {
        method: "POST",
        headers: {
          apikey: key,
          Authorization: `Bearer ${key}`,
          "Content-Type": "application/json",
          Prefer: "resolution=merge-duplicates,return=representation",
        },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error(`Supabase upsert failed: ${res.status} ${await res.text()}`);
      return res.json();
    },
    /** UPDATE rows matching filters */
    async update(table: string, filters: Record<string, string>, data: Record<string, unknown>) {
      const filterParts = Object.entries(filters).map(([k, v]) => `${k}=eq.${v}`);
      const qs = filterParts.join("&");
      const res = await fetch(`${url}/rest/v1/${table}?${qs}`, {
        method: "PATCH",
        headers: {
          apikey: key,
          Authorization: `Bearer ${key}`,
          "Content-Type": "application/json",
          Prefer: "return=representation",
        },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error(`Supabase update failed: ${res.status} ${await res.text()}`);
      return res.json();
    },
  };
}

/**
 * Token exchange endpoints per provider.
 * Each provider has a slightly different token URL and payload format.
 */
const TOKEN_ENDPOINTS: Record<
  string,
  {
    url: string;
    getBody: (
      code: string,
      redirectUri: string,
      clientId: string,
      clientSecret: string
    ) => Record<string, string>;
  }
> = {
  hubspot: {
    url: "https://api.hubapi.com/oauth/v1/token",
    getBody: (code, redirectUri, clientId, clientSecret) => ({
      grant_type: "authorization_code",
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: redirectUri,
      code,
    }),
  },
  slack: {
    url: "https://slack.com/api/oauth.v2.access",
    getBody: (code, redirectUri, clientId, clientSecret) => ({
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: redirectUri,
      code,
    }),
  },
  github: {
    url: "https://github.com/login/oauth/access_token",
    getBody: (code, redirectUri, clientId, clientSecret) => ({
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: redirectUri,
      code,
    }),
  },
  google: {
    url: "https://oauth2.googleapis.com/token",
    getBody: (code, redirectUri, clientId, clientSecret) => ({
      grant_type: "authorization_code",
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: redirectUri,
      code,
    }),
  },
  notion: {
    url: "https://api.notion.com/v1/oauth/token",
    getBody: (code, redirectUri, _clientId, _clientSecret) => ({
      grant_type: "authorization_code",
      redirect_uri: redirectUri,
      code,
    }),
  },
  salesforce: {
    url: "https://login.salesforce.com/services/oauth2/token",
    getBody: (code, redirectUri, clientId, clientSecret) => ({
      grant_type: "authorization_code",
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: redirectUri,
      code,
    }),
  },
  asana: {
    url: "https://app.asana.com/-/oauth_token",
    getBody: (code, redirectUri, clientId, clientSecret) => ({
      grant_type: "authorization_code",
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: redirectUri,
      code,
    }),
  },
  linear: {
    url: "https://api.linear.app/oauth/token",
    getBody: (code, redirectUri, clientId, clientSecret) => ({
      grant_type: "authorization_code",
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: redirectUri,
      code,
    }),
  },
  tableau: {
    url: "https://auth.tableau.com/oauth2/token",
    getBody: (code, redirectUri, clientId, clientSecret) => ({
      grant_type: "authorization_code",
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: redirectUri,
      code,
    }),
  },
  // Email connectors (use Google/Microsoft OAuth)
  gmail: {
    url: "https://oauth2.googleapis.com/token",
    getBody: (code, redirectUri, clientId, clientSecret) => ({
      grant_type: "authorization_code",
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: redirectUri,
      code,
    }),
  },
  outlook: {
    url: "https://login.microsoftonline.com/common/oauth2/v2.0/token",
    getBody: (code, redirectUri, clientId, clientSecret) => ({
      grant_type: "authorization_code",
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: redirectUri,
      code,
      scope: "Mail.Read Calendars.Read offline_access",
    }),
  },
  // Support connectors
  zendesk: {
    url: "https://SUBDOMAIN.zendesk.com/oauth/tokens",
    getBody: (code, redirectUri, clientId, clientSecret) => ({
      grant_type: "authorization_code",
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: redirectUri,
      code,
      scope: "read",
    }),
  },
  intercom: {
    url: "https://api.intercom.io/auth/eagle/token",
    getBody: (code, _redirectUri, clientId, clientSecret) => ({
      client_id: clientId,
      client_secret: clientSecret,
      code,
    }),
  },
  jira: {
    url: "https://auth.atlassian.com/oauth/token",
    getBody: (code, redirectUri, clientId, clientSecret) => ({
      grant_type: "authorization_code",
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: redirectUri,
      code,
    }),
  },
  stripe: {
    url: "https://connect.stripe.com/oauth/token",
    getBody: (code, _redirectUri, _clientId, clientSecret) => ({
      grant_type: "authorization_code",
      client_secret: clientSecret,
      code,
    }),
  },
};

/**
 * Resolve OAuth client credentials from env for a given provider.
 */
function getOAuthCreds(
  provider: string,
  env: Env
): { clientId: string; clientSecret: string } | null {
  const map: Record<string, [string | undefined, string | undefined]> = {
    hubspot: [env.HUBSPOT_CLIENT_ID, env.HUBSPOT_CLIENT_SECRET],
    slack: [env.SLACK_CLIENT_ID, env.SLACK_CLIENT_SECRET],
    github: [env.GITHUB_CLIENT_ID, env.GITHUB_CLIENT_SECRET],
    google: [env.GOOGLE_CLIENT_ID, env.GOOGLE_CLIENT_SECRET],
    notion: [env.NOTION_CLIENT_ID, env.NOTION_CLIENT_SECRET],
    salesforce: [env.SALESFORCE_CLIENT_ID, env.SALESFORCE_CLIENT_SECRET],
    asana: [env.ASANA_CLIENT_ID, env.ASANA_CLIENT_SECRET],
    linear: [env.LINEAR_CLIENT_ID, env.LINEAR_CLIENT_SECRET],
    tableau: [env.TABLEAU_CLIENT_ID, env.TABLEAU_CLIENT_SECRET],
    gmail: [env.GOOGLE_CLIENT_ID, env.GOOGLE_CLIENT_SECRET],
    outlook: [env.OUTLOOK_CLIENT_ID, env.OUTLOOK_CLIENT_SECRET],
    zendesk: [env.ZENDESK_CLIENT_ID, env.ZENDESK_CLIENT_SECRET],
    intercom: [env.INTERCOM_CLIENT_ID, env.INTERCOM_CLIENT_SECRET],
    jira: [env.JIRA_CLIENT_ID, env.JIRA_CLIENT_SECRET],
    stripe: [env.STRIPE_CLIENT_ID, env.STRIPE_CLIENT_SECRET],
  };
  const pair = map[provider];
  if (!pair || !pair[0] || !pair[1]) return null;
  return { clientId: pair[0], clientSecret: pair[1] };
}

/**
 * OAuth Authorization URLs per provider.
 * Used by GET /v1/connectors/:provider/authorize to build the redirect URL.
 */
const AUTH_URLS: Record<string, (clientId: string, redirectUri: string, state: string) => string> =
  {
    hubspot: (clientId, redirectUri, state) =>
      `https://app.hubspot.com/oauth/authorize?client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&scope=crm.objects.contacts.read%20crm.objects.deals.read%20crm.objects.companies.read&state=${state}`,
    slack: (clientId, redirectUri, state) =>
      `https://slack.com/oauth/v2/authorize?client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&scope=channels:read,chat:write,users:read&state=${state}`,
    github: (clientId, redirectUri, state) =>
      `https://github.com/login/oauth/authorize?client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&scope=read:user,repo&state=${state}`,
    google: (clientId, redirectUri, state) =>
      `https://accounts.google.com/o/oauth2/v2/auth?client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=code&scope=${encodeURIComponent("https://www.googleapis.com/auth/gmail.readonly https://www.googleapis.com/auth/calendar.readonly https://www.googleapis.com/auth/drive.readonly")}&access_type=offline&prompt=consent&state=${state}`,
    notion: (clientId, redirectUri, state) =>
      `https://api.notion.com/v1/oauth/authorize?client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=code&owner=user&state=${state}`,
    salesforce: (clientId, redirectUri, state) =>
      `https://login.salesforce.com/services/oauth2/authorize?client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=code&state=${state}`,
    asana: (clientId, redirectUri, state) =>
      `https://app.asana.com/-/oauth_authorize?client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=code&state=${state}`,
    linear: (clientId, redirectUri, state) =>
      `https://linear.app/oauth/authorize?client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=code&scope=read,write&state=${state}`,
    tableau: (clientId, redirectUri, state) =>
      `https://auth.tableau.com/oauth2/authorize?client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=code&scope=${encodeURIComponent("tableau:content:read")}&state=${state}`,
    gmail: (clientId, redirectUri, state) =>
      `https://accounts.google.com/o/oauth2/v2/auth?client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=code&scope=${encodeURIComponent("https://www.googleapis.com/auth/gmail.readonly")}&access_type=offline&prompt=consent&state=${state}`,
    outlook: (clientId, redirectUri, state) =>
      `https://login.microsoftonline.com/common/oauth2/v2.0/authorize?client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=code&scope=${encodeURIComponent("Mail.Read Calendars.Read offline_access")}&state=${state}`,
    zendesk: (clientId, redirectUri, state) =>
      `https://SUBDOMAIN.zendesk.com/oauth/authorizations/new?client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=code&scope=read&state=${state}`,
    intercom: (clientId, redirectUri, state) =>
      `https://app.intercom.com/oauth?client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&state=${state}`,
    jira: (clientId, redirectUri, state) =>
      `https://auth.atlassian.com/authorize?audience=api.atlassian.com&client_id=${clientId}&scope=read%3Ajira-work%20read%3Ajira-user&redirect_uri=${encodeURIComponent(redirectUri)}&state=${state}&response_type=code&prompt=consent`,
    stripe: (clientId, redirectUri, state) =>
      `https://connect.stripe.com/oauth/authorize?client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=code&scope=read_write&state=${state}`,
  };

/**
 * GET /v1/connectors/:provider/authorize
 * Generates OAuth authorization URL and returns it (frontend redirects).
 * Generates a CSRF state token stored ephemerally.
 */
/** Provider ids that have OAuth authorize + token exchange wired (AUTH_URLS + TOKEN_ENDPOINTS). */
const OAUTH_READY_PROVIDERS = new Set(Object.keys(AUTH_URLS));

app.get("/v1/connectors/:provider/authorize", async (c) => {
  const provider = c.req.param("provider");
  const origin = c.req.query("origin") || c.req.header("X-Origin") || "https://integratewise.ai";
  const userId = c.req.header("x-user-id") || c.req.header("x-spine-context-user-id");
  const tenantId = c.req.header("x-tenant-id") || c.req.header("x-spine-context-tenant-id");

  // Catalog-only / not yet wired: return structured response so frontend can show "Coming soon"
  if (!OAUTH_READY_PROVIDERS.has(provider)) {
    return c.json({
      authUrl: null,
      state: null,
      provider,
      authReady: false,
      message: "OAuth not yet configured for this connector. Coming soon.",
    });
  }

  const buildUrl = AUTH_URLS[provider];
  if (!buildUrl) {
    return c.json({ error: `Unsupported provider: ${provider}` }, 400);
  }

  const creds = getOAuthCreds(provider, c.env);
  if (!creds) {
    return c.json({ error: `OAuth credentials not configured for ${provider}` }, 500);
  }

  // Generate CSRF state token and store server-side in KV (include user/tenant for callback)
  const state = crypto.randomUUID();
  const redirectUri = `${origin}/oauth/callback/${provider}`;
  const authUrl = buildUrl(creds.clientId, redirectUri, state);

  // Store state in KV with 10-minute TTL; include user_id and tenant_id for callback (redirect has no auth headers)
  if (c.env.OAUTH_STATE_KV) {
    await c.env.OAUTH_STATE_KV.put(
      `oauth_state:${state}`,
      JSON.stringify({
        provider,
        origin,
        user_id: userId || null,
        tenant_id: tenantId || null,
        created_at: Date.now(),
      }),
      { expirationTtl: 600 }
    );
  }

  return c.json({ authUrl, state, provider, authReady: true });
});

/**
 * GET /v1/connectors/:provider/callback
 * OAuth callback — exchanges code for tokens, stores in Supabase `connectors` table.
 */
app.get("/v1/connectors/:provider/callback", async (c) => {
  const provider = c.req.param("provider");
  const code = c.req.query("code");
  const state = c.req.query("state");
  const error = c.req.query("error");
  const origin = c.req.header("X-Origin") || "https://integratewise.ai";

  // Error from provider
  if (error) {
    return c.json(
      { error: `OAuth denied: ${error}` },
      { status: 400, headers: { "X-Redirect-URL": `${origin}/integrations?error=${error}` } }
    );
  }

  if (!code) {
    return c.json({ error: "Missing authorization code" }, 400);
  }

  // CSRF state verification — always required
  if (!state) {
    return c.json(
      { error: "Missing state parameter — possible CSRF" },
      { status: 403, headers: { "X-Redirect-URL": `${origin}/integrations?error=missing_state` } }
    );
  }

  let stateUserId: string | null = null;
  let stateTenantId: string | null = null;
  if (c.env.OAUTH_STATE_KV) {
    const storedState = await c.env.OAUTH_STATE_KV.get(`oauth_state:${state}`);
    if (!storedState) {
      return c.json(
        { error: "Invalid or expired state — possible CSRF" },
        {
          status: 403,
          headers: { "X-Redirect-URL": `${origin}/integrations?error=state_mismatch` },
        }
      );
    }
    try {
      const parsed = JSON.parse(storedState) as { user_id?: string; tenant_id?: string };
      stateUserId = parsed.user_id || null;
      stateTenantId = parsed.tenant_id || null;
    } catch {
      /* ignore */
    }
    // Delete used state to prevent replay
    await c.env.OAUTH_STATE_KV.delete(`oauth_state:${state}`);
  }

  const tokenConfig = TOKEN_ENDPOINTS[provider];
  if (!tokenConfig) {
    return c.json({ error: `Unsupported provider: ${provider}` }, 400);
  }

  const creds = getOAuthCreds(provider, c.env);
  if (!creds) {
    return c.json({ error: `OAuth credentials not configured for ${provider}` }, 500);
  }

  // Must match redirect_uri used in authorize (so provider accepts token exchange)
  const redirectUri = `${origin}/oauth/callback/${provider}`;

  try {
    // --- Token Exchange ---
    const tokenBody = tokenConfig.getBody(code, redirectUri, creds.clientId, creds.clientSecret);

    const isNotion = provider === "notion";
    const tokenHeaders: Record<string, string> = {
      "Content-Type":
        provider === "github" ? "application/json" : "application/x-www-form-urlencoded",
    };
    if (provider === "github") {
      tokenHeaders["Accept"] = "application/json";
    }
    if (isNotion) {
      // Notion uses Basic auth
      tokenHeaders["Authorization"] = `Basic ${btoa(`${creds.clientId}:${creds.clientSecret}`)}`;
      tokenHeaders["Content-Type"] = "application/json";
    }

    const body =
      provider === "github" || isNotion
        ? JSON.stringify(tokenBody)
        : new URLSearchParams(tokenBody).toString();

    const tokenRes = await fetch(tokenConfig.url, {
      method: "POST",
      headers: tokenHeaders,
      body,
    });

    if (!tokenRes.ok) {
      const errText = await tokenRes.text();
      console.error(`[connectors] Token exchange failed for ${provider}:`, errText);
      return c.json(
        { error: "Token exchange failed" },
        {
          status: 502,
          headers: { "X-Redirect-URL": `${origin}/integrations?error=token_exchange_failed` },
        }
      );
    }

    const tokens: any = await tokenRes.json();

    // Normalize token fields (each provider returns different shapes)
    const accessToken = tokens.access_token || tokens.authed_user?.access_token;
    const refreshToken = tokens.refresh_token || null;
    const expiresIn = tokens.expires_in ? Number(tokens.expires_in) : null;
    const tokenType = tokens.token_type || "bearer";
    const scopes = tokens.scope
      ? typeof tokens.scope === "string"
        ? tokens.scope.split(/[,\s]+/)
        : tokens.scope
      : [];

    // Provider-specific identity extraction
    let providerUserId: string | null = null;
    let providerWorkspaceId: string | null = null;
    let providerWorkspaceName: string | null = null;

    if (provider === "slack") {
      providerUserId = tokens.authed_user?.id;
      providerWorkspaceId = tokens.team?.id;
      providerWorkspaceName = tokens.team?.name;
    } else if (provider === "notion") {
      providerWorkspaceId = tokens.workspace_id;
      providerWorkspaceName = tokens.workspace_name;
      providerUserId = tokens.owner?.user?.id;
    } else if (provider === "hubspot") {
      providerUserId = String(tokens.hub_id || tokens.user_id || "");
    } else if (provider === "salesforce") {
      try {
        if (tokens.id && accessToken) {
          const identityRes = await fetch(tokens.id, {
            headers: { Authorization: `Bearer ${accessToken}` },
          });
          if (identityRes.ok) {
            const identity: any = await identityRes.json();
            if (identity.user_id) providerUserId = String(identity.user_id);
            if (identity.organization_id) providerWorkspaceId = String(identity.organization_id);
            if (identity.organization_name)
              providerWorkspaceName = String(identity.organization_name);
          }
        }
      } catch {
        /* optional */
      }
    } else if (provider === "github") {
      const installationId =
        tokens.installation?.id || tokens.installation_id || c.req.query("installation_id");
      if (installationId) {
        providerWorkspaceId = String(installationId);
      }
      // Fetch user profile to get ID
      try {
        const userRes = await fetch("https://api.github.com/user", {
          headers: { Authorization: `Bearer ${accessToken}`, "User-Agent": "IntegrateWise" },
        });
        if (userRes.ok) {
          const user: any = await userRes.json();
          providerUserId = String(user.id);
        }
      } catch {
        /* optional */
      }
    }

    // User/tenant from state (OAuth redirect has no auth headers) or from request headers
    const userId =
      stateUserId ?? c.req.header("x-user-id") ?? c.req.header("x-spine-context-user-id");
    const tenantId =
      stateTenantId ?? c.req.header("x-tenant-id") ?? c.req.header("x-spine-context-tenant-id");

    if (!userId) {
      return c.json(
        { error: "User not authenticated" },
        {
          status: 401,
          headers: { "X-Redirect-URL": `${origin}/integrations?error=not_authenticated` },
        }
      );
    }

    // --- Store Tokens ---
    const sb = supabaseAdmin(c.env);
    const expiresAt = expiresIn ? new Date(Date.now() + expiresIn * 1000).toISOString() : null;

    // Encrypt tokens before storage
    const encryptedAccessToken = await encryptToken(accessToken, c.env.TOKEN_ENCRYPTION_KEY);
    const encryptedRefreshToken = refreshToken
      ? await encryptToken(refreshToken, c.env.TOKEN_ENCRYPTION_KEY)
      : null;

    const providerWorkspaceKey = providerWorkspaceId || "default";
    const metadata: Record<string, unknown> = {
      connected_at: new Date().toISOString(),
      raw_scopes: tokens.scope,
    };
    if (provider === "salesforce") {
      const instanceUrl =
        typeof tokens.instance_url === "string"
          ? tokens.instance_url
          : typeof tokens.instanceUrl === "string"
            ? tokens.instanceUrl
            : null;
      if (instanceUrl) {
        metadata.instance_url = instanceUrl;
      }
    }
    if (provider === "salesforce" && providerWorkspaceId) {
      metadata.salesforce_orgs = [{ org_id: providerWorkspaceId, org_name: providerWorkspaceName }];
      metadata.primary_salesforce_org_id = providerWorkspaceId;
    }

    await sb.upsert(
      "connectors",
      {
        user_id: userId,
        tenant_id: tenantId || null,
        provider,
        status: "connected",
        access_token: encryptedAccessToken,
        refresh_token: encryptedRefreshToken,
        token_type: tokenType,
        expires_at: expiresAt,
        provider_user_id: providerUserId,
        provider_workspace_id: providerWorkspaceKey,
        provider_workspace_name: providerWorkspaceName,
        scopes,
        sync_enabled: true,
        tokens_encrypted: true,
        metadata,
      },
      "tenant_id,user_id,provider,provider_workspace_id"
    );

    // ------------------------------------------------------------------
    // Installation-id → tenant bindings (for webhook tenant resolution)
    // ------------------------------------------------------------------
    // Webhook payload signatures generally do not cover query params. For multi-tenant
    // apps (Slack, GitHub Apps, etc.), we must resolve tenant from signed identifiers
    // in the body (workspace/portal/installation IDs) mapped to tenant.
    if (tenantId && c.env.CONNECTOR_STATUS) {
      try {
        if (provider === "slack" && providerWorkspaceId) {
          await c.env.CONNECTOR_STATUS.put(
            `slack:workspace:${providerWorkspaceId}:tenant`,
            tenantId
          );
        }

        if (provider === "hubspot") {
          const portalId =
            (tokens?.hub_id as string | number | undefined) ??
            (tokens?.portalId as string | number | undefined) ??
            (tokens?.portal_id as string | number | undefined);
          if (portalId) {
            await c.env.CONNECTOR_STATUS.put(`hubspot:portal:${String(portalId)}:tenant`, tenantId);
          }
        }

        if (provider === "github" && providerWorkspaceId) {
          await c.env.CONNECTOR_STATUS.put(
            `github:installation:${providerWorkspaceId}:tenant`,
            tenantId
          );
        }

        if (provider === "salesforce" && providerWorkspaceId) {
          await c.env.CONNECTOR_STATUS.put(
            `salesforce:org:${providerWorkspaceId}:tenant`,
            tenantId
          );
        }
      } catch (e) {
        console.warn("[connectors] Failed to write installation→tenant KV mapping", e);
      }
    }

    if (tenantId) {
      c.executionCtx.waitUntil(
        triggerInitialConnectorHydration(c.env, tenantId, provider).catch((error) => {
          console.error(`[connectors] Failed to queue initial creamy sync for ${provider}:`, error);
        })
      );
    }

    console.log(`[connectors] ✅ ${provider} connected for user ${userId}`);

    // Redirect back to integrations page with success
    return c.json(
      { success: true, provider },
      { headers: { "X-Redirect-URL": `${origin}/integrations?connected=${provider}` } }
    );
  } catch (err: any) {
    console.error(`[connectors] callback error for ${provider}:`, err);
    return c.json(
      { error: err.message },
      { status: 500, headers: { "X-Redirect-URL": `${origin}/integrations?error=internal` } }
    );
  }
});

/**
 * POST /v1/connectors/:provider/disconnect
 * Revokes connection — clears tokens, sets status to 'disconnected'.
 */
app.post("/v1/connectors/:provider/disconnect", async (c) => {
  const provider = c.req.param("provider");
  const userId = c.req.header("x-user-id") || c.req.header("x-spine-context-user-id");

  if (!userId) {
    return c.json({ error: "User not authenticated" }, 401);
  }

  try {
    const sb = supabaseAdmin(c.env);
    await sb.update(
      "connectors",
      { user_id: userId, provider },
      {
        status: "disconnected",
        access_token: null,
        refresh_token: null,
        expires_at: null,
        sync_enabled: false,
        metadata: { disconnected_at: new Date().toISOString() },
      }
    );

    return c.json({ success: true, provider, status: "disconnected" });
  } catch (err: any) {
    console.error(`[connectors] disconnect error for ${provider}:`, err);
    return c.json({ error: err.message }, 500);
  }
});

/**
 * GET /v1/connectors/:provider/status
 * Returns current connection status for a single provider.
 */
app.get("/v1/connectors/:provider/status", async (c) => {
  const provider = c.req.param("provider");
  const userId = c.req.header("x-user-id") || c.req.header("x-spine-context-user-id");

  if (!userId) {
    return c.json({ error: "User not authenticated" }, 401);
  }

  try {
    const sb = supabaseAdmin(c.env);
    const rows = await sb.select("connectors", { user_id: userId, provider });

    if (!rows || rows.length === 0) {
      return c.json({ provider, status: "not_connected" });
    }

    const conn = rows[0];
    return c.json({
      provider,
      status: conn.status,
      provider_workspace_name: conn.provider_workspace_name,
      last_sync_at: conn.last_sync_at,
      sync_enabled: conn.sync_enabled,
      sync_error: conn.sync_error,
      connected_at: conn.metadata?.connected_at,
    });
  } catch (err: any) {
    return c.json({ error: err.message }, 500);
  }
});

/**
 * GET /v1/connectors/list
 * Returns all connectors for the authenticated user.
 */
app.get("/v1/connectors/list", async (c) => {
  const userId = c.req.header("x-user-id") || c.req.header("x-spine-context-user-id");

  if (!userId) {
    return c.json({ error: "User not authenticated" }, 401);
  }

  try {
    const sb = supabaseAdmin(c.env);
    const rows = await sb.select(
      "connectors",
      { user_id: userId },
      "provider,status,provider_workspace_name,last_sync_at,sync_enabled,sync_error,metadata"
    );

    return c.json({ connectors: rows || [] });
  } catch (err: any) {
    return c.json({ error: err.message }, 500);
  }
});

/**
 * GET /v1/connectors/catalog
 * Returns the available connector catalog (id, name, domain, category, authType, authReady) for discovery.
 * authReady: true if OAuth authorize/callback is wired for this provider.
 * Query params: departments=Sales,Marketing&industries=SaaS / Technology (comma-separated for filtering).
 */
app.get("/v1/connectors/catalog", async (c) => {
  try {
    const catalog = getSerializableCatalog();
    const departmentsParam = c.req.query("departments");
    const industriesParam = c.req.query("industries");

    let filteredCatalog = catalog;

    // Filter by departments if specified
    if (departmentsParam) {
      const deptFilter = new Set(departmentsParam.split(",").map((d) => d.trim()));
      filteredCatalog = filteredCatalog.filter(
        (conn) => !conn.departments || conn.departments.some((dept) => deptFilter.has(dept))
      );
    }

    // Filter by industries if specified
    if (industriesParam) {
      const industryFilter = new Set(industriesParam.split(",").map((i) => i.trim()));
      filteredCatalog = filteredCatalog.filter(
        (conn) =>
          !conn.industries || conn.industries.some((industry) => industryFilter.has(industry))
      );
    }

    const connectors = filteredCatalog.map((conn) => ({
      ...conn,
      authReady: OAUTH_READY_PROVIDERS.has(conn.id),
    }));
    return c.json({ connectors });
  } catch (err: any) {
    return c.json({ error: err.message }, 500);
  }
});

// ============================================================================
// MIDDLEWARE EXPORT (for Gateway)
// ============================================================================

/**
 * Middleware to resolve tenant context
 * Used by the Gateway service for request routing
 */
export async function tenantMiddleware(request: Request, env: Env): Promise<Response | null> {
  try {
    const context = await resolveTenantContext(request, env);

    // Add tenant context to request headers for downstream services
    const newHeaders = new Headers(request.headers);
    newHeaders.set("x-tenant-id", context.tenantId);
    newHeaders.set("x-workspace-id", context.workspaceId);
    newHeaders.set("x-tenant-plan", context.plan);
    newHeaders.set("x-tenant-features", context.features.join(","));

    return null; // Continue to next handler
  } catch (error: any) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 401,
      headers: { "Content-Type": "application/json" },
    });
  }
}

export default app;
