/**
 * Tenants Service
 *
 * Multi-tenant context resolution, tenant CRUD, invitation system,
 * SSO configuration, and tenant management API for SpineWorkspace.
 *
 * Storage: D1 (spineworkspace-spine-cache) for tenants, tenant_users, workspaces.
 * Connector OAuth tokens remain in Supabase (connectors table).
 */

import { Hono, type Context } from "hono";
import { cors } from "hono/cors";
import { getSerializableCatalog } from "@spineworkspace/connectors";
import {
  syncTenantConnectedConnector,
  classifyConnector,
  getFlowTypeDescription,
} from "@spineworkspace/types";
import { encryptToken } from "@spineworkspace/lib/crypto";
import type { ConnectorStatus as ConnectorFormalStatus } from "@spineworkspace/types";
import { resolveTenantContext, getPlanLimits, getTenantBySlug } from "./context";
import type { Env } from "./context";
import type { Plan, WorkspaceType } from "./types";
import { OAUTH_REGISTRY, OAUTH_STATS } from "./oauth-configs";
import { correlationIdFrom, resolveAuthority, writeMembershipAudit } from "./authority";
import { acceptInvitation } from "./invitations";
import { decideContinuityAccess } from "./continuity-access";
import { effectiveConsentScopes, isConsentEffective } from "./consent";
import { workspaceConfiguration } from "./workspace-configuration";
import { readBoundedTenantBody, resolveBoundTenantAuthority } from "./tenant-route-authority";
import type { ContinuityAccessRequest } from "@spineworkspace/types";

const app = new Hono<{ Bindings: Env }>();

/** Roles that may change tenant membership. Resolved from the membership row. */
const MEMBERSHIP_ADMIN_ROLES = new Set(["owner", "admin"]);

async function authorizeTenantRoute(
  c: Context<{ Bindings: Env }>,
  tenantId: string,
  write = false,
): Promise<Response | null> {
  c.header("Cache-Control", "private, no-store");
  const authority = await resolveBoundTenantAuthority(c.req.raw, c.env, tenantId);
  if (!authority.ok) {
    return c.json({ error: authority.code, message: authority.message }, authority.status);
  }
  if (write && !MEMBERSHIP_ADMIN_ROLES.has(authority.role.toLowerCase())) {
    return c.json({ error: "admin_membership_required", message: "Shared tenant settings require owner or admin membership" }, 403);
  }
  return null;
}

async function tenantObjectBody(request: Request): Promise<
  | { ok: true; value: Record<string, unknown> }
  | { ok: false; error: string; status: 400 | 413 }
> {
  try {
    const text = await readBoundedTenantBody(request);
    if (text === null) return { ok: false, error: "Request exceeds 16 KiB", status: 413 };
    const value: unknown = JSON.parse(text);
    if (!value || typeof value !== "object" || Array.isArray(value)) {
      return { ok: false, error: "A JSON object is required", status: 400 };
    }
    return { ok: true, value: value as Record<string, unknown> };
  } catch {
    return { ok: false, error: "Invalid JSON", status: 400 };
  }
}

// Tenant settings and metadata may contain provider/SSO credentials. Neither
// is part of the member-readable tenant identity response, including on PATCH.
const TENANT_PUBLIC_COLUMNS = "id, name, slug, plan, status, created_at, updated_at";

async function verifiedTenantPlan(env: Env, tenantId: string): Promise<Plan | null> {
  const row = await env.DB.prepare("SELECT plan FROM tenants WHERE id = ?")
    .bind(tenantId).first<{ plan: string }>();
  if (!row) return null;
  if (!["personal", "team", "org", "enterprise"].includes(row.plan)) {
    throw new Error("Tenant plan is unavailable");
  }
  return row.plan as Plan;
}

function publicSsoConfiguration(value: unknown): Record<string, string | boolean> {
  const source = value && typeof value === "object" && !Array.isArray(value)
    ? value as Record<string, unknown> : {};
  const result: Record<string, string | boolean> = { enabled: source.enabled === true };
  for (const key of ["provider", "domain", "client_id", "issuer_url", "metadata_url", "configured_at"]) {
    if (typeof source[key] === "string") result[key] = source[key];
  }
  if (typeof source.enforce === "boolean") result.enforce = source.enforce;
  if (typeof source.client_secret === "string" && source.client_secret) result.client_secret = "********";
  return result;
}

/** Consent decisions this service records. */
const CONSENT_DECISIONS = new Set(["granted", "denied", "revoked"]);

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
    throw new Error(
      `Initial creamy sync trigger failed for ${provider}: ${response.status} ${message}`
    );
  }
}

/**
 * Initialize D1 buffer for Flow C connectors (AI/Knowledge)
 * Flow C NEVER writes directly to Spine - only via D1 buffer → Triage → Knowledge UI
 */
async function initializeD1Buffer(tenantId: string, provider: string, _env: Env): Promise<void> {
  console.log(`[connectors] Initializing D1 buffer for ${provider} (tenant: ${tenantId})`);
  console.log(`[connectors] D1 buffer initialized for ${provider} (Flow C - no immediate sync)`);
}

// CORS middleware
app.use("*", cors());

app.route("/v1/tenants/:tenantId/workspaces/:workspaceId/configuration", workspaceConfiguration);

// Health check
app.get("/health", (c) => {
  return c.json({ status: "ok", service: "tenants", version: "2.0", storage: "d1" });
});

// ============================================================================
// TENANT CONTEXT RESOLUTION
// ============================================================================

/**
 * GET /context
 * Get tenant context for current request
 */
app.get("/context", async (c) => {
  c.header("Cache-Control", "private, no-store");
  const authority = await resolveBoundTenantAuthority(c.req.raw, c.env, c.req.header("x-tenant-id"));
  if (!authority.ok) return c.json({ error: authority.code, message: authority.message }, authority.status);
  try {
    // Workspace headers are selection hints too. Require an actual workspace
    // owned by the verified tenant; never return the legacy "default" sentinel.
    const requestedWorkspace = c.req.header("x-workspace-id");
    const workspace = requestedWorkspace
      ? await c.env.DB.prepare("SELECT id FROM workspaces WHERE tenant_id = ? AND id = ?")
        .bind(authority.tenantId, requestedWorkspace).first<{ id: string }>()
      : await c.env.DB.prepare("SELECT id FROM workspaces WHERE tenant_id = ? ORDER BY created_at, id LIMIT 1")
        .bind(authority.tenantId).first<{ id: string }>();
    if (!workspace) return c.json({ error: "workspace_not_available" }, 403);
    const scoped = new Request(c.req.url, { headers: {
      "x-tenant-id": authority.tenantId, "x-workspace-id": workspace.id,
    } });
    const context = await resolveTenantContext(scoped, c.env);
    return c.json({
      tenantId: authority.tenantId, workspaceId: workspace.id,
      plan: context.plan, limits: context.limits,
      features: Array.isArray(context.features) ? context.features.filter((value) => typeof value === "string") : [],
    });
  } catch {
    return c.json({ error: "tenant_context_unavailable" }, 503);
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
// TENANT CRUD (D1)
// ============================================================================

/** Legacy creation cannot bind a supplied email to the authenticated principal. */
app.post("/v1/tenants", (c) => {
  c.header("Cache-Control", "no-store");
  return c.json({
    error: "tenant_creation_unsupported",
    message: "Use the authenticated Gateway workspace provisioning endpoint to create or enter your workspace.",
    endpoint: "/api/v1/onboarding/workspace",
  }, 410);
});

/**
 * GET /v1/tenants/:tenantId
 * Get tenant identity details; credentials and arbitrary configuration stay private.
 */
app.get("/v1/tenants/:tenantId", async (c) => {
  const tenantId = c.req.param("tenantId");
  const denied = await authorizeTenantRoute(c, tenantId);
  if (denied) return denied;

  try {
    const tenant = await c.env.DB.prepare(`SELECT ${TENANT_PUBLIC_COLUMNS} FROM tenants WHERE id = ?`)
      .bind(tenantId)
      .first();

    if (!tenant) {
      return c.json({ error: "Tenant not found" }, 404);
    }

    return c.json({ tenant });
  } catch (error: any) {
    return c.json({ error: error.message }, 500);
  }
});

/**
 * PATCH /v1/tenants/:tenantId
 * Update tenant settings (self-service)
 */
app.patch("/v1/tenants/:tenantId", async (c) => {
  const tenantId = c.req.param("tenantId");
  const denied = await authorizeTenantRoute(c, tenantId, true);
  if (denied) return denied;
  const parsed = await tenantObjectBody(c.req.raw);
  if (!parsed.ok) return c.json({ error: parsed.error }, parsed.status);
  const body = parsed.value;

  const allowedFields = ["name", "settings", "metadata"];
  const setClauses: string[] = [];
  const values: unknown[] = [];

  for (const [key, value] of Object.entries(body)) {
    if (allowedFields.includes(key)) {
      if (key === "name" && (typeof value !== "string" || !value.trim())) {
        return c.json({ error: "name must be a nonempty string" }, 400);
      }
      if ((key === "settings" || key === "metadata") &&
          (!value || typeof value !== "object" || Array.isArray(value))) {
        return c.json({ error: `${key} must be an object` }, 400);
      }
      setClauses.push(`${key} = ?`);
      values.push(key === "settings" || key === "metadata" ? JSON.stringify(value) : value);
    }
  }

  if (setClauses.length === 0) {
    return c.json({ error: "No valid fields to update" }, 400);
  }

  setClauses.push(`updated_at = ?`);
  values.push(new Date().toISOString());
  values.push(tenantId);

  try {
    const result = await c.env.DB.prepare(`UPDATE tenants SET ${setClauses.join(", ")} WHERE id = ?`)
      .bind(...values)
      .run();

    const updated = await c.env.DB.prepare(`SELECT ${TENANT_PUBLIC_COLUMNS} FROM tenants WHERE id = ?`)
      .bind(tenantId)
      .first();

    if (!updated || result.meta.changes === 0) return c.json({ error: "Tenant not found" }, 404);
    if (result.meta.changes !== 1) return c.json({ error: "tenant_update_unverified" }, 503);

    return c.json({ success: true, tenant: updated });
  } catch (error: any) {
    return c.json({ error: error.message }, 500);
  }
});

// ============================================================================
// WORKSPACE MANAGEMENT (D1)
// ============================================================================

/**
 * GET /v1/tenants/:tenantId/workspaces
 * List workspaces for a tenant
 */
app.get("/v1/tenants/:tenantId/workspaces", async (c) => {
  const tenantId = c.req.param("tenantId");
  const denied = await authorizeTenantRoute(c, tenantId);
  if (denied) return denied;

  try {
    const { results } = await c.env.DB.prepare(
      `SELECT * FROM workspaces WHERE tenant_id = ? ORDER BY created_at DESC`
    )
      .bind(tenantId)
      .all();

    return c.json({ workspaces: results });
  } catch (error: any) {
    return c.json({ error: error.message }, 500);
  }
});

/**
 * GET /v1/tenants/:tenantId/onboarding
 * Read the tenant's durable onboarding state (canon: server-side, tenant-scoped,
 * resumable). Stored in tenants.metadata.onboarding — governance domain, not Spine.
 */
app.get("/v1/tenants/:tenantId/onboarding", async (c) => {
  const tenantId = c.req.param("tenantId");
  const denied = await authorizeTenantRoute(c, tenantId);
  if (denied) return denied;

  try {
    const tenant = await c.env.DB.prepare(`SELECT metadata FROM tenants WHERE id = ?`)
      .bind(tenantId)
      .first<{ metadata: string | null }>();

    if (!tenant) return c.json({ error: "Tenant not found" }, 404);

    let onboarding: unknown = null;
    if (tenant.metadata) {
      try {
        const parsed = JSON.parse(tenant.metadata);
        onboarding = parsed.onboarding ?? null;
      } catch {
        onboarding = null;
      }
    }

    return c.json({ tenantId, onboarding });
  } catch (error: any) {
    return c.json({ error: error.message }, 500);
  }
});

/**
 * PUT /v1/tenants/:tenantId/onboarding
 * Persist onboarding progress: { steps: {...}, completed: boolean, profile: {...} }.
 * The step model is owned by the client flow (lib/onboarding); the service only
 * validates the envelope and stores it durably.
 */
app.put("/v1/tenants/:tenantId/onboarding", async (c) => {
  const tenantId = c.req.param("tenantId");
  const denied = await authorizeTenantRoute(c, tenantId, true);
  if (denied) return denied;
  const parsed = await tenantObjectBody(c.req.raw);
  if (!parsed.ok) return c.json({ error: parsed.error }, parsed.status);
  const body = parsed.value;

  const { steps, completed = false, profile } = body ?? {};
  if (typeof steps !== "object" || steps === null || Array.isArray(steps)) {
    return c.json({ error: "steps object is required" }, 400);
  }
  if (typeof completed !== "boolean") {
    return c.json({ error: "completed must be a boolean" }, 400);
  }

  const now = new Date().toISOString();

  try {
    const tenant = await c.env.DB.prepare(`SELECT metadata FROM tenants WHERE id = ?`)
      .bind(tenantId)
      .first<{ metadata: string | null }>();

    if (!tenant) return c.json({ error: "Tenant not found" }, 404);

    let metadata: Record<string, unknown> = {};
    if (tenant.metadata) {
      try {
        metadata = JSON.parse(tenant.metadata);
      } catch {
        metadata = {};
      }
    }

    metadata.onboarding = {
      steps,
      completed,
      ...(profile ? { profile } : {}),
      updatedAt: now,
    };

    await c.env.DB.prepare(`UPDATE tenants SET metadata = ?, updated_at = ? WHERE id = ?`)
      .bind(JSON.stringify(metadata), now, tenantId)
      .run();

    return c.json({ success: true, tenantId, onboarding: metadata.onboarding });
  } catch (error: any) {
    return c.json({ error: error.message }, 500);
  }
});

/**
 * POST /v1/tenants/:tenantId/workspaces
 * Create a new workspace
 */
app.post("/v1/tenants/:tenantId/workspaces", async (c) => {
  const tenantId = c.req.param("tenantId");
  const denied = await authorizeTenantRoute(c, tenantId, true);
  if (denied) return denied;
  const parsed = await tenantObjectBody(c.req.raw);
  if (!parsed.ok) return c.json({ error: parsed.error }, parsed.status);
  const body = parsed.value;

  const { name, type = "production" as WorkspaceType, settings = {} } = body;

  if (typeof name !== "string" || !name.trim()) {
    return c.json({ error: "name is required" }, 400);
  }
  if (!["production", "staging", "development"].includes(String(type)) ||
      !settings || typeof settings !== "object" || Array.isArray(settings)) {
    return c.json({ error: "Invalid workspace type or settings" }, 400);
  }

  try {
    const workspaceId = crypto.randomUUID();
    const now = new Date().toISOString();

    await c.env.DB.prepare(
      `INSERT INTO workspaces (id, tenant_id, name, type, settings, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    )
      .bind(workspaceId, tenantId, name, type, JSON.stringify(settings), now, now)
      .run();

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
  const tenantId = c.req.param("tenantId");
  const workspaceId = c.req.param("workspaceId");
  const denied = await authorizeTenantRoute(c, tenantId, true);
  if (denied) return denied;

  try {
    const workspace = await c.env.DB.prepare(
      "SELECT id FROM workspaces WHERE id = ? AND tenant_id = ?"
    ).bind(workspaceId, tenantId).first();
    if (!workspace) return c.json({ error: "Workspace not found" }, 404);

    // Check the tenant count in the write itself. Two requests may both have
    // observed two workspaces, but the second write must preserve the survivor.
    const result = await c.env.DB.prepare(
      `DELETE FROM workspaces WHERE id = ? AND tenant_id = ?
       AND (SELECT COUNT(*) FROM workspaces WHERE tenant_id = ?) > 1`
    )
      .bind(workspaceId, tenantId, tenantId)
      .run();
    if (result.meta.changes === 0) {
      const remaining = await c.env.DB.prepare(
        "SELECT id FROM workspaces WHERE id = ? AND tenant_id = ?"
      ).bind(workspaceId, tenantId).first();
      return remaining
        ? c.json({ error: "Cannot delete the only workspace" }, 400)
        : c.json({ error: "Workspace not found" }, 404);
    }
    if (result.meta.changes !== 1) return c.json({ error: "workspace_deletion_unverified" }, 503);

    return c.json({ success: true, deleted: true });
  } catch (error: any) {
    return c.json({ error: error.message }, 500);
  }
});

// ============================================================================
// USER INVITATION SYSTEM (D1)
// ============================================================================

/**
 * GET /v1/tenants/:tenantId/users
 * List users for a tenant
 */
app.get("/v1/tenants/:tenantId/users", async (c) => {
  const tenantId = c.req.param("tenantId");
  // The route tenant is a request. Authority comes from the verified
  // credential plus an active membership row for that tenant.
  const authority = await resolveAuthority(c.req.raw, c.env, { requestedTenantId: tenantId });
  if (!authority.ok) {
    return c.json({ error: authority.code, message: authority.message }, authority.status);
  }

  try {
    const { results } = await c.env.DB.prepare(
      // Shape-tolerant read: tenant_users may carry the tenants-service shape
      // (with avatar_url) or the gateway-auth shape (without it) depending on
      // which membership migration rebuilt the shared D1 database.
      `SELECT * FROM tenant_users WHERE tenant_id = ? ORDER BY created_at DESC`
    )
      .bind(tenantId)
      .all();

    // Parse metadata JSON for each user and keep the response contract stable
    // across both membership shapes.
    const users = results.map((u: any) => ({
      avatar_url: null,
      ...u,
      metadata: u.metadata ? JSON.parse(u.metadata) : {},
    }));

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
  const tenantId = c.req.param("tenantId");
  const authority = await resolveAuthority(c.req.raw, c.env, { requestedTenantId: tenantId });
  if (!authority.ok) {
    return c.json({ error: authority.code, message: authority.message }, authority.status);
  }
  if (!MEMBERSHIP_ADMIN_ROLES.has(authority.role)) {
    return c.json(
      { error: "insufficient_role", message: "Only an owner or admin may invite members" },
      403
    );
  }

  const body = await c.req.json();
  const { email, role = "member", name } = body;

  if (!email) {
    return c.json({ error: "email is required" }, 400);
  }

  // tenant_users.name is NOT NULL — an invitation without a display name
  // derives one from the email local-part instead of writing NULL.
  const displayName =
    (typeof name === "string" && name.trim()) || email.split("@")[0] || "member";

  try {
    // Check plan limits
    const context = await resolveTenantContext(c.req.raw, c.env);
    const countRow = await c.env.DB.prepare(
      `SELECT COUNT(*) as total FROM tenant_users WHERE tenant_id = ?`
    )
      .bind(tenantId)
      .first<{ total: number }>();

    if ((countRow?.total ?? 0) >= context.limits.users) {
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
    const existing = await c.env.DB.prepare(
      `SELECT id FROM tenant_users WHERE tenant_id = ? AND email = ?`
    )
      .bind(tenantId, email)
      .first();

    if (existing) {
      return c.json({ error: "User already exists in this tenant" }, 409);
    }

    // Create invitation token
    const invitationToken = crypto.randomUUID();
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

    const userId = crypto.randomUUID();
    const now = new Date().toISOString();
    const metadata = JSON.stringify({
      invitation_token: invitationToken,
      invitation_expires_at: expiresAt.toISOString(),
    });

    await c.env.DB.prepare(
      `INSERT INTO tenant_users (id, tenant_id, principal_id, email, name, role, status, metadata, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, 'invited', ?, ?, ?)`
    )
      .bind(`mem:${tenantId}:${userId}`, tenantId, userId, email, displayName, role, metadata, now, now)
      .run();

    return c.json(
      {
        success: true,
        invitation: {
          id: userId,
          email,
          role,
          status: "invited",
          expires_at: expiresAt.toISOString(),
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
 *
 * The invitation token identifies the invitation; it is not authority. The
 * accepting identity must be verified, and its verified email must match the
 * invited address. Accepting rebinds the membership row's principal_id to the
 * verified principal — the invited row starts with a placeholder id — and
 * writes an audit row for both the allowed and the denied outcome.
 */
app.post("/v1/invitations/accept", async (c) => {
  const body = (await c.req.json().catch(() => null)) as
    | { token?: unknown; name?: unknown }
    | null;
  const token = typeof body?.token === "string" ? body.token.trim() : "";
  const name = typeof body?.name === "string" ? body.name.trim() : "";
  if (!token) {
    return c.json({ error: "token_required" }, 400);
  }

  const authority = await resolveAuthority(c.req.raw, c.env, {
    requireMembership: false,
    requireVerifiedEmail: true,
  });
  if (!authority.ok) {
    return c.json({ error: authority.code, message: authority.message }, authority.status);
  }
  const result = await acceptInvitation({
    db: c.env.DB,
    token,
    name,
    principalId: authority.principalId,
    verifiedEmail: authority.email,
    policyVersion: authority.policyVersion,
    correlationId: correlationIdFrom(c.req.raw),
  });

  if (!result.ok) {
    return c.json({ error: result.code, message: result.message }, result.status);
  }
  return c.json(result);
});

/**
 * GET /v1/memberships
 *
 * Resolve the effective actor for the caller. The browser never supplies the
 * tenant, role or policy version — they are derived from the verified
 * credential and the membership projection. A caller with several memberships
 * and no explicit selection gets `tenant_selection_required`, never a default.
 */
app.get("/v1/memberships", async (c) => {
  const requested = c.req.query("tenant_id");
  const authority = await resolveAuthority(c.req.raw, c.env, {
    requestedTenantId: requested ?? null,
  });
  if (!authority.ok) {
    return c.json({ error: authority.code, message: authority.message }, authority.status);
  }
  return c.json({
    principalId: authority.principalId,
    tenantId: authority.tenantId,
    membershipId: authority.membershipId,
    role: authority.role,
    email: authority.email,
    policyVersion: authority.policyVersion,
    credentialExpiresAt: authority.credentialExpiresAt,
    memberships: authority.memberships,
  });
});

/**
 * POST /v1/consent
 *
 * Record a host-consent decision for the verified principal. Consent is
 * evidence: a new row is appended and the previous decision is never
 * rewritten, so revocation is a new record rather than an edit.
 */
app.post("/v1/consent", async (c) => {
  const authority = await resolveAuthority(c.req.raw, c.env, {});
  if (!authority.ok) {
    return c.json({ error: authority.code, message: authority.message }, authority.status);
  }

  const body = (await c.req.json().catch(() => null)) as Record<string, unknown> | null;
  const clientId = typeof body?.clientId === "string" ? body.clientId.trim() : "";
  const decision = typeof body?.decision === "string" ? body.decision.trim() : "";
  const scopes = Array.isArray(body?.scopes)
    ? (body.scopes as unknown[]).filter(
        (scope): scope is string => typeof scope === "string" && scope.trim().length > 0
      )
    : [];

  if (!clientId) return c.json({ error: "client_id_required" }, 400);
  if (!CONSENT_DECISIONS.has(decision)) return c.json({ error: "invalid_decision" }, 400);
  if (scopes.length === 0) return c.json({ error: "scopes_required" }, 400);

  const host = typeof body?.host === "string" ? body.host.trim() || null : null;
  const redirectUri =
    typeof body?.redirectUri === "string" ? body.redirectUri.trim() || null : null;
  const expiresAt = typeof body?.expiresAt === "string" ? body.expiresAt : null;
  const correlationId = correlationIdFrom(c.req.raw);
  const id = `con_${crypto.randomUUID()}`;
  const createdAt = new Date().toISOString();

  if (expiresAt !== null && Number.isNaN(Date.parse(expiresAt))) {
    return c.json({ error: "invalid_expires_at" }, 400);
  }
  const revokedAt = decision === "revoked" ? createdAt : null;

  try {
    await c.env.DB.prepare(
      `INSERT INTO host_consent_records
         (id, tenant_id, principal_id, client_id, host, scopes_json, decision,
          policy_version, redirect_uri, expires_at, revoked_at, correlation_id, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
      .bind(
        id,
        authority.tenantId,
        authority.principalId,
        clientId,
        host,
        JSON.stringify(scopes),
        decision,
        authority.policyVersion,
        redirectUri,
        expiresAt,
        revokedAt,
        correlationId,
        createdAt
      )
      .run();

    if (decision === "revoked") {
      await c.env.DB.prepare(
        `UPDATE host_consent_records
            SET revoked_at = ?
          WHERE tenant_id = ? AND principal_id = ? AND client_id = ?
            AND decision = 'granted' AND revoked_at IS NULL`
      )
        .bind(createdAt, authority.tenantId, authority.principalId, clientId)
        .run();
    }

    const auditId = await writeMembershipAudit(c.env.DB, {
      tenantId: authority.tenantId,
      principalId: authority.principalId,
      actorId: authority.principalId,
      action: decision === "revoked" ? "consent.revoked" : "consent.recorded",
      subjectId: clientId,
      decision: decision === "granted" ? "allowed" : "denied",
      reason: decision,
      policyVersion: authority.policyVersion,
      correlationId,
      evidence: { clientId, host, scopes, redirectUri },
    });

    return c.json(
      {
        ok: true,
        consent: {
          id,
          tenantId: authority.tenantId,
          principalId: authority.principalId,
          clientId,
          host,
          scopes,
          decision,
          policyVersion: authority.policyVersion,
          redirectUri,
          expiresAt,
          revokedAt,
          correlationId,
          createdAt,
        },
        auditId,
      },
      201
    );
  } catch (error: any) {
    return c.json({ error: error.message }, 500);
  }
});

/**
 * GET /v1/consent
 * Consent history for the verified principal, newest decision first.
 */
app.get("/v1/consent", async (c) => {
  const authority = await resolveAuthority(c.req.raw, c.env, {});
  if (!authority.ok) {
    return c.json({ error: authority.code, message: authority.message }, authority.status);
  }

  try {
    const { results } = await c.env.DB.prepare(
      `SELECT id, tenant_id, principal_id, client_id, host, scopes_json, decision,
              policy_version, redirect_uri, expires_at, revoked_at, correlation_id, created_at
         FROM host_consent_records
        WHERE tenant_id = ? AND principal_id = ?
        ORDER BY created_at DESC`
    )
      .bind(authority.tenantId, authority.principalId)
      .all<Record<string, string | null>>();

    const now = new Date();
    const newestPerClient = new Set<string>();
    const records = (results ?? []).map((row) => {
      const client = row.client_id ?? "";
      const isNewest = !newestPerClient.has(client);
      newestPerClient.add(client);
      return {
        id: row.id,
        tenantId: row.tenant_id,
        principalId: row.principal_id,
        clientId: row.client_id,
        host: row.host,
        scopes: row.scopes_json ? (JSON.parse(row.scopes_json) as string[]) : [],
        decision: row.decision,
        policyVersion: row.policy_version,
        redirectUri: row.redirect_uri,
        expiresAt: row.expires_at,
        revokedAt: row.revoked_at ?? null,
        effective: isNewest && isConsentEffective(row as never, now),
        correlationId: row.correlation_id,
        createdAt: row.created_at,
      };
    });

    return c.json({ records });
  } catch (error: any) {
    return c.json({ error: error.message }, 500);
  }
});

/**
 * POST /v1/continuity/decide
 *
 * Decide whether the verified actor may touch one continuity scope (org, human
 * or ai). The tenant, principal and credential kind come from the server-side
 * authority, never from the body. The response uses Govern's vocabulary and
 * `indeterminate` fails closed. Every decision is audited, including denials.
 */
app.post("/v1/continuity/decide", async (c) => {
  const authority = await resolveAuthority(c.req.raw, c.env, {});
  if (!authority.ok) {
    return c.json({ error: authority.code, message: authority.message }, authority.status);
  }

  const body = (await c.req.json().catch(() => null)) as Partial<ContinuityAccessRequest> | null;
  if (!body || typeof body !== "object") {
    return c.json({ error: "invalid_body" }, 400);
  }

  let consentScopes: Set<string>;
  try {
    const { results } = await c.env.DB.prepare(
      `SELECT client_id, scopes_json, decision, expires_at, revoked_at
         FROM host_consent_records
        WHERE tenant_id = ? AND principal_id = ?
        ORDER BY created_at DESC`
    )
      .bind(authority.tenantId, authority.principalId)
      .all<Record<string, string | null>>();
    consentScopes = effectiveConsentScopes((results ?? []) as never);
  } catch {
    // Consent facts are unreadable: decide with none, so nothing is granted by them.
    consentScopes = new Set();
  }

  const decision = decideContinuityAccess(authority, body as ContinuityAccessRequest, consentScopes);

  try {
    await writeMembershipAudit(c.env.DB, {
      tenantId: authority.tenantId,
      principalId: authority.principalId,
      actorId: authority.principalId,
      action: "continuity.decided",
      subjectId: `${decision.scope}:${decision.operation}`,
      decision: decision.outcome === "allowed" ? "allowed" : "denied",
      reason: `${decision.outcome}: ${decision.reason}`,
      policyVersion: authority.policyVersion,
      correlationId: correlationIdFrom(c.req.raw),
      evidence: { scope: decision.scope, operation: decision.operation, outcome: decision.outcome },
    });
  } catch {
    // An unauditable decision is not a decision: fail closed.
    return c.json(
      { ...decision, outcome: "indeterminate", reason: "Decision could not be audited" },
      503
    );
  }

  return c.json(decision, decision.outcome === "allowed" ? 200 : 403);
});

/**
 * DELETE /v1/tenants/:tenantId/users/:userId
 * Remove a user from the tenant
 */
app.delete("/v1/tenants/:tenantId/users/:userId", async (c) => {
  const tenantId = c.req.param("tenantId");
  const userId = c.req.param("userId");
  const authority = await resolveAuthority(c.req.raw, c.env, { requestedTenantId: tenantId });
  if (!authority.ok) {
    return c.json({ error: authority.code, message: authority.message }, authority.status);
  }
  if (!MEMBERSHIP_ADMIN_ROLES.has(authority.role)) {
    return c.json(
      { error: "insufficient_role", message: "Only an owner or admin may remove members" },
      403
    );
  }

  if (authority.principalId === userId) {
    return c.json({ error: "Cannot remove yourself" }, 400);
  }

  try {
    const user = await c.env.DB.prepare(
      `SELECT role FROM tenant_users WHERE tenant_id = ? AND (principal_id = ? OR id = ?)`
    )
      .bind(tenantId, userId, userId)
      .first<{ role: string }>();

    if (!user) {
      return c.json({ error: "User not found" }, 404);
    }

    if (user.role === "owner") {
      return c.json({ error: "Cannot remove the tenant owner" }, 400);
    }

    await c.env.DB.prepare(
      `DELETE FROM tenant_users WHERE tenant_id = ? AND (principal_id = ? OR id = ?)`
    )
      .bind(tenantId, userId, userId)
      .run();

    await writeMembershipAudit(c.env.DB, {
      tenantId,
      principalId: userId,
      actorId: authority.principalId,
      action: "membership.removed",
      subjectId: userId,
      decision: "allowed",
      reason: null,
      policyVersion: authority.policyVersion,
      correlationId: correlationIdFrom(c.req.raw),
      evidence: { removedRole: user.role },
    });

    return c.json({ success: true, deleted: true });
  } catch (error: any) {
    return c.json({ error: error.message }, 500);
  }
});

// ============================================================================
// SSO CONFIGURATION (D1 — stored in tenants.settings JSON)
// ============================================================================

/**
 * GET /v1/tenants/:tenantId/sso
 * Get SSO configuration for a tenant
 */
app.get("/v1/tenants/:tenantId/sso", async (c) => {
  const tenantId = c.req.param("tenantId");
  const denied = await authorizeTenantRoute(c, tenantId, true);
  if (denied) return denied;

  try {
    const row = await c.env.DB.prepare(`SELECT settings FROM tenants WHERE id = ?`)
      .bind(tenantId)
      .first<{ settings: string }>();

    if (!row) {
      return c.json({ error: "Tenant not found" }, 404);
    }

    const settings = row.settings ? JSON.parse(row.settings) : {};
    return c.json({ sso: publicSsoConfiguration(settings.sso) });
  } catch {
    return c.json({ error: "tenant_settings_unavailable" }, 503);
  }
});

/**
 * PUT /v1/tenants/:tenantId/sso
 * Configure SSO for a tenant (enterprise feature)
 */
app.put("/v1/tenants/:tenantId/sso", async (c) => {
  const tenantId = c.req.param("tenantId");
  const denied = await authorizeTenantRoute(c, tenantId, true);
  if (denied) return denied;
  const parsed = await tenantObjectBody(c.req.raw);
  if (!parsed.ok) return c.json({ error: parsed.error }, parsed.status);
  const body = parsed.value;

  // Check if plan supports SSO
  try {
    const plan = await verifiedTenantPlan(c.env, tenantId);
    if (!plan) return c.json({ error: "Tenant not found" }, 404);
    if (plan !== "enterprise" && plan !== "org") {
      return c.json(
        {
          error: "SSO is available on Org and Enterprise plans",
          upgrade_url: "/upgrade",
        },
        403
      );
    }
  } catch {
    return c.json({ error: "tenant_plan_unavailable" }, 503);
  }

  const {
    enabled = false,
    provider,
    domain,
    client_id,
    client_secret,
    issuer_url,
    metadata_url,
    enforce = false,
  } = body;

  if (typeof enabled !== "boolean" || typeof enforce !== "boolean" ||
      [provider, domain, client_id, client_secret, issuer_url, metadata_url]
        .some((value) => value !== undefined && typeof value !== "string")) {
    return c.json({ error: "Invalid SSO configuration" }, 400);
  }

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
    // Read current settings, merge SSO in
    const row = await c.env.DB.prepare(`SELECT settings FROM tenants WHERE id = ?`)
      .bind(tenantId)
      .first<{ settings: string }>();

    if (!row) return c.json({ error: "Tenant not found" }, 404);
    const settings = row.settings ? JSON.parse(row.settings) : {};
    settings.sso = ssoConfig;

    const now = new Date().toISOString();
    const result = await c.env.DB.prepare(`UPDATE tenants SET settings = ?, updated_at = ? WHERE id = ?`)
      .bind(JSON.stringify(settings), now, tenantId)
      .run();

    if (result.meta.changes === 0) return c.json({ error: "Tenant not found" }, 404);
    if (result.meta.changes !== 1) return c.json({ error: "sso_update_unverified" }, 503);
    const observed = await c.env.DB.prepare("SELECT settings FROM tenants WHERE id = ?")
      .bind(tenantId).first<{ settings: string }>();
    if (!observed) return c.json({ error: "Tenant not found" }, 404);
    const observedSso: unknown = JSON.parse(observed.settings).sso;
    if (JSON.stringify(observedSso) !== JSON.stringify(ssoConfig)) {
      return c.json({ error: "sso_configuration_changed" }, 409);
    }
    // Report the independently observed configuration, masking credentials.
    const responseConfig = publicSsoConfiguration(observedSso);
    return c.json({ success: true, sso: responseConfig });
  } catch {
    return c.json({ error: "tenant_settings_unavailable" }, 503);
  }
});

// ============================================================================
// USAGE & LIMITS (D1)
// ============================================================================

/**
 * GET /v1/tenants/:tenantId/usage
 * Get usage metrics for a tenant
 */
app.get("/v1/tenants/:tenantId/usage", async (c) => {
  const tenantId = c.req.param("tenantId");
  const denied = await authorizeTenantRoute(c, tenantId);
  if (denied) return denied;

  try {
    const plan = await verifiedTenantPlan(c.env, tenantId);
    if (!plan) return c.json({ error: "Tenant not found" }, 404);
    const limits = getPlanLimits(plan);

    const userCount = await c.env.DB.prepare(
      `SELECT COUNT(*) as total FROM tenant_users WHERE tenant_id = ? AND status = 'active'`
    )
      .bind(tenantId)
      .first<{ total: number }>();

    const users = userCount?.total ?? 0;

    return c.json({
      plan: plan,
      limits: limits,
      usage: {
        users: {
          current: users,
          limit: limits.users,
          percentage: Math.round((users / limits.users) * 100),
        },
      },
    });
  } catch {
    return c.json({ error: "tenant_settings_unavailable" }, 503);
  }
});

// ============================================================================
// CONNECTOR OAUTH & STATUS (Phase 1 — Token Circuit)
// Connector tokens stay in Supabase (connectors table). Not migrated to D1.
// ============================================================================

/**
 * Connectors store — D1-backed (DECISION 22: Cloudflare-only product plane).
 * Same select/upsert/update interface as before, but reads/writes the D1
 * `connectors` table instead of Supabase PostgREST. Connectors-table aware:
 * JSON fields (metadata, scopes), boolean fields (sync_enabled, tokens_encrypted),
 * and null-normalized conflict keys (tenant_id → '', provider_workspace_id → 'default').
 * Tokens remain encrypted exactly as before — only the storage plane changes.
 */
function connectorsDb(env: Env) {
  const db = env.DB;
  const JSON_FIELDS = new Set(["metadata", "scopes"]);
  const BOOL_FIELDS = new Set(["sync_enabled", "tokens_encrypted"]);
  const COLUMNS = [
    "id",
    "user_id",
    "tenant_id",
    "provider",
    "status",
    "access_token",
    "refresh_token",
    "token_type",
    "expires_at",
    "provider_user_id",
    "provider_workspace_id",
    "provider_workspace_name",
    "scopes",
    "sync_enabled",
    "tokens_encrypted",
    "last_sync_at",
    "sync_error",
    "metadata",
    "created_at",
    "updated_at",
  ];
  const enc = (k: string, v: unknown): unknown => {
    if (v === undefined) return null;
    if (BOOL_FIELDS.has(k)) return v ? 1 : 0;
    if (JSON_FIELDS.has(k)) {
      if (v === null) return null;
      return typeof v === "string" ? v : JSON.stringify(v);
    }
    return v;
  };
  const revive = (row: any) => {
    if (!row) return row;
    const out: any = { ...row };
    for (const k of JSON_FIELDS) {
      if (typeof out[k] === "string") {
        try {
          out[k] = JSON.parse(out[k]);
        } catch {
          /* leave string */
        }
      }
    }
    for (const k of BOOL_FIELDS) {
      if (out[k] !== undefined && out[k] !== null) out[k] = !!out[k];
    }
    return out;
  };
  return {
    async select(_table: string, filters: Record<string, string>, columns = "*") {
      const keys = Object.keys(filters);
      for (const k of keys) {
        if (!COLUMNS.includes(k)) {
          throw new Error(`Invalid filter column: ${k}`);
        }
      }
      if (columns !== "*") {
        const parsedCols = columns.split(",").map((c) => c.trim());
        for (const c of parsedCols) {
          if (!COLUMNS.includes(c)) {
            throw new Error(`Invalid select column: ${c}`);
          }
        }
      }
      const where = keys.length ? "WHERE " + keys.map((k) => `${k} = ?`).join(" AND ") : "";
      const { results } = await db
        .prepare(`SELECT ${columns === "*" ? "*" : columns} FROM connectors ${where}`)
        .bind(...keys.map((k) => filters[k]))
        .all();
      return (results || []).map(revive) as any[];
    },
    async upsert(_table: string, data: Record<string, unknown>, _onConflict: string) {
      const now = new Date().toISOString();
      const row: Record<string, unknown> = {
        id: (data.id as string) || crypto.randomUUID(),
        created_at: (data.created_at as string) || now,
        ...data,
        updated_at: now,
        tenant_id: (data.tenant_id as string | null) ?? "",
        provider_workspace_id: (data.provider_workspace_id as string) || "default",
      };
      if (row.tenant_id === null || row.tenant_id === undefined) row.tenant_id = "";
      const cols = COLUMNS.filter((c) => row[c] !== undefined);
      const placeholders = cols.map(() => "?").join(", ");
      const updates = cols
        .filter((c) => c !== "id" && c !== "created_at")
        .map((c) => `${c} = excluded.${c}`)
        .join(", ");
      await db
        .prepare(
          `INSERT INTO connectors (${cols.join(", ")}) VALUES (${placeholders})
           ON CONFLICT(tenant_id, user_id, provider, provider_workspace_id) DO UPDATE SET ${updates}`
        )
        .bind(...cols.map((c) => enc(c, row[c])))
        .run();
      return [revive(row)];
    },
    async update(_table: string, filters: Record<string, string>, data: Record<string, unknown>) {
      const setData: Record<string, unknown> = { ...data, updated_at: new Date().toISOString() };
      const setKeys = Object.keys(setData);
      const whereKeys = Object.keys(filters);
      await db
        .prepare(
          `UPDATE connectors SET ${setKeys.map((k) => `${k} = ?`).join(", ")} WHERE ${whereKeys
            .map((k) => `${k} = ?`)
            .join(" AND ")}`
        )
        .bind(...setKeys.map((k) => enc(k, setData[k])), ...whereKeys.map((k) => filters[k]))
        .run();
      return [];
    },
  };
}

/**
 * Build token endpoint configuration from OAuth registry
 */
function buildTokenEndpoint(provider: string, config: any) {
  const getBody = (code: string, redirectUri: string, clientId: string, clientSecret: string) => {
    const base: Record<string, string> = {
      grant_type: "authorization_code",
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: redirectUri,
      code,
    };

    switch (provider) {
      case "slack":
        return {
          client_id: clientId,
          client_secret: clientSecret,
          redirect_uri: redirectUri,
          code,
        };
      case "notion":
        return { grant_type: "authorization_code", redirect_uri: redirectUri, code };
      case "intercom":
        return { client_id: clientId, client_secret: clientSecret, code };
      case "stripe":
        return { grant_type: "authorization_code", client_secret: clientSecret, code };
      default:
        return base;
    }
  };

  let url = config.endpoints.token;
  url = url
    .replace("{subdomain}", "SUBDOMAIN")
    .replace("{site}", "SITE")
    .replace("{munchkinId}", "MUNCHKIN")
    .replace("{shop}", "SHOP")
    .replace("{host}", "HOST")
    .replace("{region}", "REGION")
    .replace("{server}", "SERVER");

  return { url, getBody };
}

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
> = (() => {
  const endpoints: Record<string, any> = {};
  for (const [provider, config] of Object.entries(OAUTH_REGISTRY)) {
    if (config.authType === "oauth2") {
      endpoints[provider] = buildTokenEndpoint(provider, config);
    }
  }
  return endpoints;
})();

/**
 * OAuth Environment Variable Mapping
 */
const OAUTH_ENV_MAP: Record<string, [string, string]> = {
  salesforce: ["SALESFORCE_CLIENT_ID", "SALESFORCE_CLIENT_SECRET"],
  hubspot: ["HUBSPOT_CLIENT_ID", "HUBSPOT_CLIENT_SECRET"],
  pipedrive: ["PIPEDRIVE_CLIENT_ID", "PIPEDRIVE_CLIENT_SECRET"],
  "zoho-crm": ["ZOHO_CLIENT_ID", "ZOHO_CLIENT_SECRET"],
  freshsales: ["FRESHSALES_CLIENT_ID", "FRESHSALES_CLIENT_SECRET"],
  close: ["CLOSE_API_KEY", ""],
  zendesk: ["ZENDESK_CLIENT_ID", "ZENDESK_CLIENT_SECRET"],
  freshdesk: ["FRESHDESK_CLIENT_ID", "FRESHDESK_CLIENT_SECRET"],
  front: ["FRONT_CLIENT_ID", "FRONT_CLIENT_SECRET"],
  helpscout: ["HELPSCOUT_CLIENT_ID", "HELPSCOUT_CLIENT_SECRET"],
  intercom: ["INTERCOM_CLIENT_ID", "INTERCOM_CLIENT_SECRET"],
  kustomer: ["KUSTOMER_CLIENT_ID", "KUSTOMER_CLIENT_SECRET"],
  "whatsapp-business": ["WHATSAPP_BUSINESS_CLIENT_ID", "WHATSAPP_BUSINESS_CLIENT_SECRET"],
  crisp: ["CRISP_CLIENT_ID", "CRISP_CLIENT_SECRET"],
  drift: ["DRIFT_CLIENT_ID", "DRIFT_CLIENT_SECRET"],
  stripe: ["STRIPE_CLIENT_ID", "STRIPE_CLIENT_SECRET"],
  chargebee: ["CHARGEBEE_API_KEY", "CHARGEBEE_SITE"],
  paddle: ["PADDLE_API_KEY", "PADDLE_VENDOR_ID"],
  quickbooks: ["QUICKBOOKS_CLIENT_ID", "QUICKBOOKS_CLIENT_SECRET"],
  xero: ["XERO_CLIENT_ID", "XERO_CLIENT_SECRET"],
  freshbooks: ["FRESHBOOKS_CLIENT_ID", "FRESHBOOKS_CLIENT_SECRET"],
  "hubspot-marketing": ["HUBSPOT_CLIENT_ID", "HUBSPOT_CLIENT_SECRET"],
  mailchimp: ["MAILCHIMP_CLIENT_ID", "MAILCHIMP_CLIENT_SECRET"],
  marketo: ["MARKETO_CLIENT_ID", "MARKETO_CLIENT_SECRET"],
  braze: ["BRAZE_API_KEY", "BRAZE_REST_ENDPOINT"],
  segment: ["SEGMENT_WRITE_KEY", ""],
  sendgrid: ["SENDGRID_API_KEY", ""],
  "customer-io": ["CUSTOMERIO_SITE_ID", "CUSTOMERIO_API_KEY"],
  klaviyo: ["KLAVIYO_CLIENT_ID", "KLAVIYO_CLIENT_SECRET"],
  "google-analytics": ["GOOGLE_CLIENT_ID", "GOOGLE_CLIENT_SECRET"],
  mixpanel: ["MIXPANEL_API_KEY", "MIXPANEL_API_SECRET"],
  amplitude: ["AMPLITUDE_API_KEY", "AMPLITUDE_SECRET_KEY"],
  heap: ["HEAP_APP_ID", "HEAP_API_KEY"],
  tableau: ["TABLEAU_CLIENT_ID", "TABLEAU_CLIENT_SECRET"],
  metabase: ["METABASE_API_KEY", "METABASE_INSTANCE_URL"],
  jira: ["JIRA_CLIENT_ID", "JIRA_CLIENT_SECRET"],
  asana: ["ASANA_CLIENT_ID", "ASANA_CLIENT_SECRET"],
  linear: ["LINEAR_CLIENT_ID", "LINEAR_CLIENT_SECRET"],
  monday: ["MONDAY_CLIENT_ID", "MONDAY_CLIENT_SECRET"],
  clickup: ["CLICKUP_CLIENT_ID", "CLICKUP_CLIENT_SECRET"],
  trello: ["TRELLO_API_KEY", "TRELLO_API_TOKEN"],
  github: ["GITHUB_CLIENT_ID", "GITHUB_CLIENT_SECRET"],
  gitlab: ["GITLAB_CLIENT_ID", "GITLAB_CLIENT_SECRET"],
  bitbucket: ["BITBUCKET_CLIENT_ID", "BITBUCKET_CLIENT_SECRET"],
  shopify: ["SHOPIFY_CLIENT_ID", "SHOPIFY_CLIENT_SECRET"],
  woocommerce: ["WOOCOMMERCE_CONSUMER_KEY", "WOOCOMMERCE_CONSUMER_SECRET"],
  bigcommerce: ["BIGCOMMERCE_CLIENT_ID", "BIGCOMMERCE_CLIENT_SECRET"],
  bamboohr: ["BAMBOOHR_CLIENT_ID", "BAMBOOHR_CLIENT_SECRET"],
  gmail: ["GOOGLE_CLIENT_ID", "GOOGLE_CLIENT_SECRET"],
  outlook: ["OUTLOOK_CLIENT_ID", "OUTLOOK_CLIENT_SECRET"],
  slack: ["SLACK_CLIENT_ID", "SLACK_CLIENT_SECRET"],
  teams: ["TEAMS_CLIENT_ID", "TEAMS_CLIENT_SECRET"],
  discord: ["DISCORD_CLIENT_ID", "DISCORD_CLIENT_SECRET"],
  zoom: ["ZOOM_CLIENT_ID", "ZOOM_CLIENT_SECRET"],
  "google-calendar": ["GOOGLE_CLIENT_ID", "GOOGLE_CLIENT_SECRET"],
  notion: ["NOTION_CLIENT_ID", "NOTION_CLIENT_SECRET"],
  "google-drive": ["GOOGLE_CLIENT_ID", "GOOGLE_CLIENT_SECRET"],
  dropbox: ["DROPBOX_CLIENT_ID", "DROPBOX_CLIENT_SECRET"],
  onedrive: ["ONEDRIVE_CLIENT_ID", "ONEDRIVE_CLIENT_SECRET"],
  airtable: ["AIRTABLE_CLIENT_ID", "AIRTABLE_CLIENT_SECRET"],
  calendly: ["CALENDLY_CLIENT_ID", "CALENDLY_CLIENT_SECRET"],
  "ai-chat": ["AI_CHAT_API_KEY", ""],
  mcp: ["MCP_API_KEY", ""],
  openai: ["OPENAI_API_KEY", ""],
};

function getOAuthCreds(
  provider: string,
  env: Env
): { clientId: string; clientSecret: string } | null {
  const mapping = OAUTH_ENV_MAP[provider];
  if (!mapping) {
    console.warn(`[oauth] No environment mapping for provider: ${provider}`);
    return null;
  }

  const [idVar, secretVar] = mapping;
  const clientId = (env as any)[idVar];
  const clientSecret = (env as any)[secretVar];

  if (!clientId && !clientSecret) {
    return null;
  }

  return {
    clientId: clientId || "",
    clientSecret: clientSecret || "",
  };
}

/**
 * Build authorization URL builder for a provider
 */
function buildAuthUrlBuilder(provider: string, config: any) {
  return (clientId: string, redirectUri: string, state: string): string => {
    const scopes = config.scopes?.join(" ") || "";
    let authorizeUrl = config.endpoints.authorize;

    authorizeUrl = authorizeUrl
      .replace("{subdomain}", "SUBDOMAIN")
      .replace("{site}", "SITE")
      .replace("{munchkinId}", "MUNCHKIN")
      .replace("{shop}", "SHOP")
      .replace("{host}", "HOST")
      .replace("{region}", "REGION")
      .replace("{server}", "SERVER");

    const params = new URLSearchParams();
    params.set("client_id", clientId);
    params.set("redirect_uri", redirectUri);
    params.set("state", state);
    params.set("response_type", "code");

    if (config.authType === "oauth2") {
      if (scopes) params.set("scope", scopes);
      if (config.pkce) params.set("code_challenge_method", "S256");

      const googleProviders = [
        "google",
        "gmail",
        "outlook",
        "google-calendar",
        "google-drive",
        "google-analytics",
      ];
      if (googleProviders.includes(provider)) {
        params.set("access_type", "offline");
        params.set("prompt", "consent");
      }
      if (provider === "jira") {
        params.set("audience", "api.atlassian.com");
        params.set("prompt", "consent");
      }
      if (provider === "notion") {
        params.set("owner", "user");
      }
    }

    return `${authorizeUrl}?${params.toString()}`;
  };
}

const AUTH_URLS: Record<string, (clientId: string, redirectUri: string, state: string) => string> =
  (() => {
    const urls: Record<string, any> = {};
    for (const [provider, config] of Object.entries(OAUTH_REGISTRY)) {
      if (config.authType === "oauth2" && config.endpoints.authorize) {
        urls[provider] = buildAuthUrlBuilder(provider, config);
      }
    }
    return urls;
  })();

const OAUTH_READY_PROVIDERS = new Set(Object.keys(AUTH_URLS));

/**
 * GET /v1/connectors/stats
 */
app.get("/v1/connectors/stats", async (c) => {
  return c.json({
    total: OAUTH_STATS.total,
    flowA: OAUTH_STATS.flowA,
    flowB: OAUTH_STATS.flowB,
    flowC: OAUTH_STATS.flowC,
    byAuthType: OAUTH_STATS.byAuthType,
    oauthReady: OAUTH_READY_PROVIDERS.size,
  });
});

/**
 * GET /v1/connectors/:provider/authorize
 */
app.get("/v1/connectors/:provider/authorize", async (c) => {
  const provider = c.req.param("provider");
  const origin = c.req.query("origin") || c.req.header("X-Origin") || "https://spineworkspace.com";
  const userId = c.req.header("x-user-id") || c.req.header("x-spine-context-user-id");
  const tenantId = c.req.header("x-tenant-id") || c.req.header("x-spine-context-tenant-id");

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

  const state = crypto.randomUUID();
  const redirectUri = `${origin}/oauth/callback/${provider}`;
  const authUrl = buildUrl(creds.clientId, redirectUri, state);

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
 */
app.get("/v1/connectors/:provider/callback", async (c) => {
  const provider = c.req.param("provider");
  const code = c.req.query("code");
  const state = c.req.query("state");
  const error = c.req.query("error");
  const origin = c.req.header("X-Origin") || "https://spineworkspace.com";

  if (error) {
    return c.json(
      { error: `OAuth denied: ${error}` },
      { status: 400, headers: { "X-Redirect-URL": `${origin}/integrations?error=${error}` } }
    );
  }

  if (!code) {
    return c.json({ error: "Missing authorization code" }, 400);
  }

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

  const redirectUri = `${origin}/oauth/callback/${provider}`;

  try {
    const tokenBody = tokenConfig.getBody(code, redirectUri, creds.clientId, creds.clientSecret);

    const isNotion = provider === "notion";
    const tokenHeaders: Record<string, string> = {
      "Content-Type":
        provider === "github" ? "application/json" : "application/x-www-form-urlencoded",
    };
    if (provider === "github") tokenHeaders["Accept"] = "application/json";
    if (isNotion) {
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

    const accessToken = tokens.access_token || tokens.authed_user?.access_token;
    const refreshToken = tokens.refresh_token || null;
    const expiresIn = tokens.expires_in ? Number(tokens.expires_in) : null;
    const tokenType = tokens.token_type || "bearer";
    const scopes = tokens.scope
      ? typeof tokens.scope === "string"
        ? tokens.scope.split(/[,\s]+/)
        : tokens.scope
      : [];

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
      if (installationId) providerWorkspaceId = String(installationId);
      try {
        const userRes = await fetch("https://api.github.com/user", {
          headers: { Authorization: `Bearer ${accessToken}`, "User-Agent": "SpineWorkspace" },
        });
        if (userRes.ok) {
          const user: any = await userRes.json();
          providerUserId = String(user.id);
        }
      } catch {
        /* optional */
      }
    }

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

    const sb = connectorsDb(c.env);
    const expiresAt = expiresIn ? new Date(Date.now() + expiresIn * 1000).toISOString() : null;

    const encryptedAccessToken = await encryptToken(accessToken, c.env.TOKEN_ENCRYPTION_KEY);
    const encryptedRefreshToken = refreshToken
      ? await encryptToken(refreshToken, c.env.TOKEN_ENCRYPTION_KEY)
      : null;

    const providerWorkspaceKey = providerWorkspaceId || "default";
    const metadata: Record<string, unknown> = {
      connected_at: new Date().toISOString(),
      raw_scopes: tokens.scope,
      client_id: creds.clientId,
      enc_client_secret: creds.clientSecret
        ? await encryptToken(creds.clientSecret, c.env.TOKEN_ENCRYPTION_KEY)
        : "",
    };
    if (provider === "salesforce") {
      const instanceUrl =
        typeof tokens.instance_url === "string"
          ? tokens.instance_url
          : typeof tokens.instanceUrl === "string"
            ? tokens.instanceUrl
            : null;
      if (instanceUrl) metadata.instance_url = instanceUrl;
      if (providerWorkspaceId) {
        metadata.salesforce_orgs = [
          { org_id: providerWorkspaceId, org_name: providerWorkspaceName },
        ];
        metadata.primary_salesforce_org_id = providerWorkspaceId;
      }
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

    // Installation-id → tenant bindings (for webhook tenant resolution)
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

    // Flow classification
    const flowType = classifyConnector(provider);
    const flowDescription = getFlowTypeDescription(flowType);
    metadata.flow_type = flowType;
    metadata.flow_description = flowDescription;
    metadata.routing = flowType === "A" ? "pipeline" : flowType === "B" ? "knowledge" : "d1-buffer";

    if (tenantId) {
      try {
        await syncTenantConnectedConnector({
          supabaseUrl: c.env.FORTRESS_DATABASE_URL,
          serviceRoleKey: c.env.FORTRESS_DATABASE_AUTH_TOKEN,
          tenantId,
          connectorId: provider,
          connected: true,
          flowType,
        });
      } catch (error) {
        console.warn(`[connectors] Failed to update tenant schema config for ${provider}:`, error);
      }

      if (flowType === "A" || flowType === "B") {
        c.executionCtx.waitUntil(
          triggerInitialConnectorHydration(c.env, tenantId, provider).catch((error) => {
            console.error(
              `[connectors] Failed to queue initial creamy sync for ${provider}:`,
              error
            );
          })
        );
      } else if (flowType === "C") {
        c.executionCtx.waitUntil(
          initializeD1Buffer(tenantId, provider, c.env).catch((error) => {
            console.error(`[connectors] Failed to initialize D1 buffer for ${provider}:`, error);
          })
        );
      }
    }

    console.log(`[connectors] ✅ ${provider} connected for user ${userId} (Flow ${flowType})`);

    return c.json(
      {
        success: true,
        provider,
        flowType,
        flowDescription,
        routing: flowType === "A" ? "pipeline" : flowType === "B" ? "knowledge" : "d1-buffer",
      },
      {
        headers: {
          "X-Redirect-URL": `${origin}/integrations?connected=${provider}&flow=${flowType}`,
        },
      }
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
 */
app.post("/v1/connectors/:provider/disconnect", async (c) => {
  const provider = c.req.param("provider");
  const userId = c.req.header("x-user-id") || c.req.header("x-spine-context-user-id");
  const tenantId = c.req.header("x-tenant-id") || c.req.header("x-spine-context-tenant-id") || "";

  if (!userId) {
    return c.json({ error: "User not authenticated" }, 401);
  }

  try {
    const sb = connectorsDb(c.env);
    const targetStatus: ConnectorFormalStatus = "paused";
    await sb.update(
      "connectors",
      { user_id: userId, provider },
      {
        status: targetStatus,
        access_token: null,
        refresh_token: null,
        expires_at: null,
        sync_enabled: false,
        metadata: { disconnected_at: new Date().toISOString(), previous_status: "connected" },
      }
    );

    if (tenantId) {
      try {
        await syncTenantConnectedConnector({
          supabaseUrl: c.env.FORTRESS_DATABASE_URL,
          serviceRoleKey: c.env.FORTRESS_DATABASE_AUTH_TOKEN,
          tenantId,
          connectorId: provider,
          connected: false,
        });
      } catch (error) {
        console.warn(
          `[connectors] Failed to remove ${provider} from tenant schema config ${tenantId}:`,
          error
        );
      }
    }

    return c.json({ success: true, provider, status: targetStatus });
  } catch (err: any) {
    console.error(`[connectors] disconnect error for ${provider}:`, err);
    return c.json({ error: err.message }, 500);
  }
});

/**
 * GET /v1/connectors/:provider/status
 */
app.get("/v1/connectors/:provider/status", async (c) => {
  const provider = c.req.param("provider");
  const userId = c.req.header("x-user-id") || c.req.header("x-spine-context-user-id");

  if (!userId) {
    return c.json({ error: "User not authenticated" }, 401);
  }

  try {
    const sb = connectorsDb(c.env);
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
 */
app.get("/v1/connectors/list", async (c) => {
  const userId = c.req.header("x-user-id") || c.req.header("x-spine-context-user-id");

  if (!userId) {
    return c.json({ error: "User not authenticated" }, 401);
  }

  try {
    const sb = connectorsDb(c.env);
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
 */
app.get("/v1/connectors/catalog", async (c) => {
  try {
    const catalog = getSerializableCatalog();
    const departmentsParam = c.req.query("departments");
    const industriesParam = c.req.query("industries");

    let filteredCatalog = catalog;

    if (departmentsParam) {
      const deptFilter = new Set(departmentsParam.split(",").map((d) => d.trim()));
      filteredCatalog = filteredCatalog.filter(
        (conn) => !conn.departments || conn.departments.some((dept) => deptFilter.has(dept))
      );
    }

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
