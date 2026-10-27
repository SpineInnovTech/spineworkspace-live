/**
 * Auth Endpoints — CF Edge JWT from D1
 *
 * Signup: creates tenant + user in D1, issues JWT
 * Login: validates credentials against D1, issues JWT
 * Me: validates JWT, returns user context
 *
 * Per D-011: CF edge creates user first. No Supabase for initial users.
 * Promotion to Supabase happens manually after reviewing usage patterns.
 */

import { signJWT, verifyJWT } from "./lib/jwt";
import { internalErrorResponse } from "./lib/safe-error";

// Auth issuer/audience — canonical defaults for the SpineWorkspace deployment;
// every deployment supplies its own via env (AUTH_ISSUER / AUTH_AUDIENCE).
const DEFAULT_AUTH_ISSUER = "https://auth.spineworkspace.com";
const DEFAULT_AUTH_AUDIENCE = "https://app.spineworkspace.com";
const authIssuer = (env: { AUTH_ISSUER?: string }) => env?.AUTH_ISSUER || DEFAULT_AUTH_ISSUER;
const authAudience = (env: { AUTH_AUDIENCE?: string }) => env?.AUTH_AUDIENCE || DEFAULT_AUTH_AUDIENCE;
import { auditLog, extractClientIp } from "./lib/audit";
import type { Env } from "./index";
import { mapDescopePrincipal, type VerifiedPrincipal } from "./descope-auth";
import { resolveIdentityProjectIdForRuntime } from "./effective-config-boot";
import { resolveIdentityPrincipal } from "./identity-principal";
import { tenantMembershipRowId } from "@spineworkspace/types";
import { profileFromMembershipRows } from "./tenant-membership-profile";
import { canonicalDomainIds, WORK_ROLE_OPTIONS, workProfileFromMetadata, workProfileHomePath, workRoleOption } from "@spineworkspace/workbench-config";
import { roleGrantFor } from "./domain-grants";
import { ensureVerifiedTenantMembership } from "./tenant-membership-sync";
import { provisionExternalWorkspace } from "./external-workspace";
import { ensureCanonicalTenant } from "./canonical-registration";

// A legacy row id can link a principal only while explicit authority is absent.
const SQL_VERIFIED_PRINCIPAL_MATCH = "(principal_id = ? OR (id = ? AND COALESCE(principal_id, '') = ''))";
const SQL_VERIFIED_TENANT_PRINCIPAL_MATCH = `tenant_id = ? AND ${SQL_VERIFIED_PRINCIPAL_MATCH}`;

/**
 * Route /api/v1/auth/* requests to the appropriate auth handler.
 */
export async function routeAuthRequest(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url);
  const path = url.pathname.replace("/api/v1/auth", "");

  // CORS preflight — must respond before any auth logic
  if (request.method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET, POST, PATCH, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, Authorization, x-tenant-id, x-user-id",
        "Access-Control-Max-Age": "86400",
      },
    });
  }

  try {
    if (path === "/signup" && request.method === "POST") {
      return await handleSignup(request, env);
    }
    if (path === "/login" && request.method === "POST") {
      return await handleLogin(request, env);
    }
    if (path === "/me" && request.method === "GET") {
      return await handleMe(request, env);
    }
    if (path === "/update" && request.method === "PATCH") {
      return await handleUpdate(request, env);
    }
    if ((path === "/reset-password" || path === "/reset-password/") && request.method === "POST") {
      return await handleResetPassword(request, env);
    }

    // Social OAuth (Google / GitHub) — browser navigations, public.
    const oauthMatch = path.match(/^\/oauth\/(google|github)\/(start|callback)$/);
    if (oauthMatch && request.method === "GET") {
      const provider = oauthMatch[1] as "google" | "github";
      return oauthMatch[2] === "start"
        ? await handleOAuthStart(request, env, provider)
        : await handleOAuthCallback(request, env, provider);
    }

    return json({ error: "Unknown auth endpoint" }, 404);
  } catch (err: any) {
    return internalErrorResponse("gateway.auth", err, request, { error: "Authentication error" });
  }
}

// ============================================================================
// SIGNUP — POST /api/v1/auth/signup
// ============================================================================

async function handleSignup(request: Request, env: Env): Promise<Response> {
  let body: any;
  try {
    body = await request.json();
  } catch {
    return json({ error: "Invalid JSON" }, 400);
  }

  const { email, password, name, company_name, slug } = body;

  if (!email || !password || !name) {
    return json({ error: "email, password, and name are required" }, 400);
  }

  // A new tenant membership. Reuse the existing principal when this email
  // already belongs to other tenants — signup must not mint a second person.
  const tenantId = crypto.randomUUID();
  const workspaceId = crypto.randomUUID();
  const now = new Date().toISOString();
  const tenantSlug =
    slug ||
    email
      .split("@")[0]
      .toLowerCase()
      .replace(/[^a-z0-9-]/g, "-");

  // Hash password (simple SHA-256 for edge — upgrade to bcrypt/argon2 for prod)
  const passwordHash = await hashPassword(password);

  const tenantsDb = getTenantsDb(env);
  if (!tenantsDb) return json({ error: "Database not available" }, 503);

  const existingPrincipal = await tenantsDb
    .prepare(
      `SELECT COALESCE(principal_id, id) AS principal_id FROM tenant_users WHERE lower(email) = lower(?) LIMIT 1`
    )
    .bind(email)
    .first<{ principal_id?: string }>();
  const userId = existingPrincipal?.principal_id || crypto.randomUUID();

  // Check slug uniqueness
  const slugExists = await tenantsDb
    .prepare(`SELECT id FROM tenants WHERE slug = ?`)
    .bind(tenantSlug)
    .first();

  if (slugExists) {
    return json({ error: "Workspace slug already taken" }, 409);
  }

  // Batch: create tenant + user + workspace atomically
  await tenantsDb.batch([
    tenantsDb
      .prepare(
        `INSERT INTO tenants (id, name, slug, plan, status, settings, metadata, created_at, updated_at)
         VALUES (?, ?, ?, 'free', 'active', '{}', '{}', ?, ?)`
      )
      .bind(tenantId, company_name || name, tenantSlug, now, now),

    tenantsDb
      .prepare(
        `INSERT INTO tenant_users (id, tenant_id, principal_id, email, name, role, status, metadata, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, 'owner', 'active', ?, ?, ?)`
      )
      .bind(
        tenantMembershipRowId(tenantId, userId),
        tenantId,
        userId,
        email,
        name,
        JSON.stringify({ password_hash: passwordHash }),
        now,
        now
      ),

    tenantsDb
      .prepare(
        `INSERT INTO workspaces (id, tenant_id, name, type, settings, created_at, updated_at)
         VALUES (?, ?, 'Default', 'production', '{}', ?, ?)`
      )
      .bind(workspaceId, tenantId, now, now),
  ]);

  // Issue JWT
  const token = await signJWT(
    {
      iss: authIssuer(env),
      aud: authAudience(env),
      sub: userId,
      tenant_id: tenantId,
      role: "owner",
      scope: "full",
      exp: Math.floor(Date.now() / 1000) + 86400, // 24h
    },
    env.OAUTH_PRIVATE_KEY,
    env.OAUTH_HS256_SECRET
  );

  await auditLog(tenantsDb, {
    tenantId,
    userId,
    action: "auth.signup",
    resource: `user:${userId}`,
    detail: { email, provider: "password" },
    ipAddress: extractClientIp(request),
  });

  return json(
    {
      token,
      user: { id: userId, email, name, role: "owner" },
      tenant: { id: tenantId, name: company_name || name, slug: tenantSlug, plan: "free" },
      workspace: { id: workspaceId, name: "Default" },
    },
    201
  );
}

// ============================================================================
// LOGIN — POST /api/v1/auth/login
// ============================================================================

async function handleLogin(request: Request, env: Env): Promise<Response> {
  let body: any;
  try {
    body = await request.json();
  } catch {
    return json({ error: "Invalid JSON" }, 400);
  }

  const { email, password } = body;
  const requestedTenantId = typeof body.tenant_id === "string" ? body.tenant_id.trim() : "";

  if (!email || !password) {
    return json({ error: "email and password are required" }, 400);
  }

  const tenantsDb = getTenantsDb(env);
  if (!tenantsDb) return json({ error: "Database not available" }, 503);

  const memberships =
    (
      await tenantsDb
        .prepare(
          `SELECT tu.id as membership_id, COALESCE(tu.principal_id, tu.id) as principal_id,
                  tu.tenant_id, tu.email, tu.name, tu.role, tu.metadata,
                  t.name as tenant_name, t.slug, t.plan
           FROM tenant_users tu
           JOIN tenants t ON t.id = tu.tenant_id
           WHERE tu.email = ? AND tu.status = 'active'`
        )
        .bind(email)
        .all<{
          membership_id: string;
          principal_id: string;
          tenant_id: string;
          email: string;
          name: string;
          role: string;
          metadata: string;
          tenant_name: string;
          slug: string;
          plan: string;
        }>()
    ).results ?? [];

  if (memberships.length === 0) {
    return json({ error: "Invalid credentials" }, 401);
  }

  let user = memberships[0];
  if (memberships.length > 1) {
    const selected = requestedTenantId
      ? memberships.find((row) => row.tenant_id === requestedTenantId)
      : undefined;
    if (!selected) {
      return json({ error: "TENANT_SELECTION_REQUIRED", code: "TENANT_SELECTION_REQUIRED" }, 403);
    }
    user = selected;
  }

  // Verify password
  const metadata = user.metadata ? JSON.parse(user.metadata) : {};
  const storedHash = metadata.password_hash;

  if (!storedHash) {
    // User exists but has no password (e.g., Google OAuth user)
    return json({ error: "Use Google sign-in for this account" }, 401);
  }

  const passwordHash = await hashPassword(password);
  if (passwordHash !== storedHash) {
    return json({ error: "Invalid credentials" }, 401);
  }

  // Update last_seen
  await tenantsDb
    .prepare(`UPDATE tenant_users SET last_seen_at = ? WHERE id = ?`)
    .bind(new Date().toISOString(), user.membership_id)
    .run();

  await auditLog(tenantsDb, {
    tenantId: user.tenant_id,
    userId: user.principal_id,
    action: "auth.login",
    resource: `user:${user.principal_id}`,
    detail: { email, provider: "password" },
    ipAddress: extractClientIp(request),
  });

  // Issue JWT
  const token = await signJWT(
    {
      iss: authIssuer(env),
      aud: authAudience(env),
      sub: user.principal_id,
      tenant_id: user.tenant_id,
      role: user.role,
      scope: "full",
      exp: Math.floor(Date.now() / 1000) + 86400, // 24h
    },
    env.OAUTH_PRIVATE_KEY,
    env.OAUTH_HS256_SECRET
  );

  return json({
    token,
    user: { id: user.principal_id, email: user.email, name: user.name, role: user.role },
    tenant: { id: user.tenant_id, name: user.tenant_name, slug: user.slug, plan: user.plan },
  });
}

// ============================================================================
// ME — GET /api/v1/auth/me
// ============================================================================

async function handleMe(request: Request, env: Env): Promise<Response> {
  const authHeader = request.headers.get("Authorization");
  if (!authHeader?.startsWith("Bearer ")) {
    return json({ error: "Missing or invalid Authorization header" }, 401);
  }

  const token = authHeader.slice(7);

  // When Descope is configured (gateway-test / prod), accept Descope sessions
  // first so post-auth routing (apps/web resolvePostAuthReturnTo) works.
  const descopeConfigured = Boolean(env.DESCOPE_PROJECT_ID || env.AUTH_PROVIDER_PROJECT_ID);
  if (descopeConfigured) {
    const principal = await resolveIdentityPrincipal(token, env);
    if (principal) {
      return meResponseFromDescope(principal, env);
    }
  }

  const result = await verifyJWT(
    token,
    authIssuer(env),
    authAudience(env),
    undefined,
    env.OAUTH_HS256_SECRET,
    { descopeProjectId: resolveIdentityProjectIdForRuntime(env) ?? env.DESCOPE_PROJECT_ID }
  );

  if (!result.valid || !result.payload) {
    return json({ error: result.error || "Invalid token" }, 401);
  }

  const userId = typeof result.payload.sub === "string" ? result.payload.sub : "";
  if (!userId) {
    return json({ error: "Invalid token subject" }, 401);
  }

  const email = typeof result.payload.email === "string" ? result.payload.email : undefined;
  const name = typeof result.payload.name === "string"
    ? result.payload.name
    : typeof result.payload.nickname === "string"
      ? result.payload.nickname
      : undefined;
  const roles = Array.isArray(result.payload.roles)
    ? (result.payload.roles as string[])
    : typeof result.payload.role === "string"
      ? [result.payload.role]
      : [];
  const selectedTenantId =
    (typeof result.payload.tenant_id === "string" && result.payload.tenant_id) ||
    (typeof result.payload.dct === "string" && result.payload.dct) ||
    undefined;
  const rawTenants = result.payload.tenants;
  const tenants = Array.isArray(rawTenants)
    ? rawTenants
    : rawTenants && typeof rawTenants === "object"
      ? Object.keys(rawTenants)
      : selectedTenantId
        ? [selectedTenantId]
        : [];

  const verifiedPrincipal = mapDescopePrincipal({
    userId,
    email,
    name,
    roles,
    tenants,
    selectedTenantId,
  });

  return meResponseFromDescope(verifiedPrincipal, env);
}

/**
 * Shape shared by legacy JWT and Descope `/auth/me` responses.
 * Web `resolvePostAuthReturnTo` reads `tenant_id` / `profile.tenant_id`
 * (not only nested `tenant.id`).
 */
export function buildMeResponse(input: {
  user: { id: string; email?: string; name?: string; role?: string };
  tenant: { id: string; name?: string | null; slug?: string | null; plan?: string | null } | null;
  tenantId: string | null;
  needsTenantSelection?: boolean;
  membershipMetadata?: unknown;
}): Record<string, unknown> {
  let meta = input.membershipMetadata;
  if (typeof meta === "string") {
    try { meta = JSON.parse(meta); } catch {}
  }
  let metadataAllowed: string[] = [];
  if (meta && typeof meta === "object" && !Array.isArray(meta)) {
    const rawAllowed = (meta as Record<string, unknown>).allowed_domains;
    if (Array.isArray(rawAllowed)) {
      metadataAllowed = rawAllowed.filter((d): d is string => typeof d === "string");
    }
  }
  const membershipDomains = input.tenantId
    ? canonicalDomainIds([...roleGrantFor(input.user.role).departments, ...metadataAllowed])
    : [];
  const savedProfile = workProfileFromMetadata(input.membershipMetadata);
  const workProfile = savedProfile && membershipDomains.includes(savedProfile.projectionId) ? savedProfile : null;
  return {
    user: input.user,
    tenant: input.tenant,
    tenant_id: input.tenantId,
    profile: { tenant_id: input.tenantId },
    needsTenantSelection: Boolean(input.needsTenantSelection),
    work_profile: workProfile,
    needs_work_profile: Boolean(input.tenantId && !workProfile),
    allowed_domains: input.tenantId ? roleGrantFor(input.user.role, input.membershipMetadata ?? null).departments : [],
    available_work_roles: WORK_ROLE_OPTIONS.filter((option) => {
      if ("requiresDomainGrant" in option && option.requiresDomainGrant) {
        return Boolean(input.tenantId) && canonicalDomainIds(roleGrantFor(input.user.role, input.membershipMetadata ?? null).departments).includes(option.projectionId);
      }
      if (input.user.role === "member") {
        return option.role !== "founder" && (
          membershipDomains.includes(option.projectionId) ||
          (!savedProfile && !("requiresDomainGrant" in option && option.requiresDomainGrant))
        );
      }
      return membershipDomains.includes(option.projectionId);
    }),
    default_next: workProfile ? workProfileHomePath(workProfile) : "/onboarding/welcome",
  };
}

async function meResponseFromDescope(
  principal: VerifiedPrincipal,
  env: Env
): Promise<Response> {
  const tenantsDb = getTenantsDb(env);
  let tenantId = principal.tenantId || "";
  let role = principal.roles[0] || "member";
  let email = principal.email || "";
  let name = principal.name || "";

  if (principal.needsTenantSelection) {
    return json(
      buildMeResponse({
        user: { id: principal.userId, email, name, role },
        tenant: null,
        tenantId: null,
        needsTenantSelection: true,
      })
    );
  }

  if (tenantsDb) {
    const membershipQuery = `SELECT tu.id, tu.email, tu.name, tu.role, tu.tenant_id, tu.metadata,
                t.name as tenant_name, t.slug, t.plan
         FROM tenant_users tu
         LEFT JOIN tenants t ON t.id = tu.tenant_id
         WHERE tu.status = 'active' AND `;
    const loadMemberships = async () => (
      await tenantsDb
        .prepare(`${membershipQuery} (tu.principal_id = ? OR (tu.id = ? AND COALESCE(tu.principal_id, '') = ''))`)
        .bind(principal.userId, principal.userId)
        .all<Record<string, unknown>>()
    ).results ?? [];
    let memberships = await loadMemberships();

    if (tenantId && !memberships.some((row) => row.tenant_id === tenantId)) {
      // Public /auth/me runs before the Gateway's authenticated-request sync.
      // A first login may project an IdP-verified selected membership only;
      // request hints and email never create or relink tenant authority.
      if (!principal.membershipTenantIds?.includes(tenantId)) {
        return json({ error: "membership_required" }, 403);
      }
      const sync = await ensureVerifiedTenantMembership({ DB: tenantsDb }, {
        tenantId, principalId: principal.userId, email, roles: principal.roles,
      });
      if (!sync.ok) {
        const denied = sync.code === "MEMBERSHIP_INACTIVE" || sync.code === "MEMBERSHIP_PRINCIPAL_MISMATCH";
        return json({ error: sync.code, message: sync.message }, denied ? 403 : 503);
      }
      // Return the stored membership and profile, never a claim-only response.
      memberships = await loadMemberships();
      if (!memberships.some((row) => row.tenant_id === tenantId)) {
        return json({ error: "MEMBERSHIP_SYNC_FAILED", message: "membership_row_missing_after_write" }, 503);
      }
    }

    const rows = memberships.map((row) => ({
      id: typeof row.id === "string" ? row.id : undefined,
      tenant_id: typeof row.tenant_id === "string" ? row.tenant_id : null,
      role: typeof row.role === "string" ? row.role : null,
    }));
    const storeProfile = profileFromMembershipRows(rows, tenantId || null);
    const membership = tenantId
      ? memberships.find((row) => row.tenant_id === tenantId)
      : memberships.find((row) => row.tenant_id === storeProfile.tenant_id);

    if (!tenantId) {
      if (storeProfile.needsTenantSelection) {
        return json(
          buildMeResponse({
            user: { id: principal.userId, email, name, role },
            tenant: null,
            tenantId: null,
            needsTenantSelection: true,
          })
        );
      }
      tenantId = storeProfile.tenant_id || "";
    }

    if (membership) {
      role = (membership.role as string) || role;
      email = (membership.email as string) || email;
      name = (membership.name as string) || name;
      return json(
        buildMeResponse({
          user: {
            id: principal.userId,
            email,
            name,
            role,
          },
          tenant: tenantId
            ? {
                id: tenantId,
                name: (membership.tenant_name as string) || null,
                slug: (membership.slug as string) || null,
                plan: (membership.plan as string) || null,
              }
            : null,
          tenantId: tenantId || null,
          membershipMetadata: membership.metadata ?? null,
        })
      );
    }

    if (tenantId) return json({ error: "membership_required" }, 403);
  }
  if (!tenantsDb) return json({ error: "workspace_store_unavailable" }, 503);

  // Authenticated Descope user with no tenant yet → web sends them to onboarding.
  return json(
    buildMeResponse({
      user: { id: principal.userId, email, name, role },
      tenant: null,
      tenantId: null,
    })
  );
}

// ============================================================================
// UPDATE — PATCH /api/v1/auth/update
// Persists onboarding metadata (department, domain, onboarding_complete, etc.)
// to tenant_users.metadata in D1. No Supabase.
// ============================================================================

async function handleUpdate(request: Request, env: Env): Promise<Response> {
  const authHeader = request.headers.get("Authorization");
  if (!authHeader?.startsWith("Bearer ")) {
    return json({ error: "Missing or invalid Authorization header" }, 401);
  }

  const token = authHeader.slice(7);
  const body: unknown = await request.json().catch(() => null);
  if (!body || typeof body !== "object" || Array.isArray(body)) return json({ error: "Invalid JSON object" }, 400);
  const patch = body as Record<string, unknown>;
  if (Object.hasOwn(patch, "work_profile")) {
    return updateWorkProfile(token, patch, env);
  }
  const result = await verifyJWT(
    token,
    authIssuer(env),
    authAudience(env),
    undefined,
    env.OAUTH_HS256_SECRET,
    { descopeProjectId: resolveIdentityProjectIdForRuntime(env) ?? env.DESCOPE_PROJECT_ID }
  );

  if (!result.valid || !result.payload) {
    return json({ error: result.error || "Invalid token" }, 401);
  }

  const { sub: userId, tenant_id } = result.payload;

  const db = getTenantsDb(env);
  if (!db) return json({ error: "Database not available" }, 503);

  // Merge incoming patch into existing metadata JSON.
  const existing = await db
    .prepare(
      `SELECT metadata, department FROM tenant_users WHERE ${SQL_VERIFIED_TENANT_PRINCIPAL_MATCH}`
    )
    .bind(tenant_id, userId, userId)
    .first<{ metadata: string | null; department: string | null }>();

  let metadata: Record<string, any> = {};
  if (existing?.metadata) {
    try {
      metadata = JSON.parse(existing.metadata);
    } catch {
      /* ignore */
    }
  }
  const merged = { ...metadata, ...patch };
  const department = typeof patch.department === "string" ? patch.department : existing?.department || null;

  await db
    .prepare(
      `UPDATE tenant_users SET metadata = ?, department = ?, updated_at = datetime('now')
       WHERE ${SQL_VERIFIED_TENANT_PRINCIPAL_MATCH}`
    )
    .bind(JSON.stringify(merged), department, tenant_id, userId, userId)
    .run();

  // Never echo sensitive fields (password hashes, tokens) back to the client.
  const safe = { ...merged };
  delete safe.password_hash;
  delete safe.passwordHash;
  delete safe.password;
  return json({ success: true, metadata: safe });
}

/** A work role narrows presentation; it cannot mutate membership or privileges. */
async function updateWorkProfile(token: string, patch: Record<string, unknown>, env: Env): Promise<Response> {
  if (Object.keys(patch).some((key) => key !== "work_profile")) return json({ error: "work_profile_fields_invalid" }, 400);
  const requested = patch.work_profile;
  const option = requested && typeof requested === "object" && !Array.isArray(requested)
    ? workRoleOption((requested as { role?: unknown }).role) : null;
  if (!option) return json({ error: "work_role_invalid" }, 400);
  const context = requested as Record<string, unknown>;
  if (Object.keys(context).some((key) => !["role", "projectionId", "industry", "organization"].includes(key)) ||
      (context.industry !== undefined && (typeof context.industry !== "string" || !context.industry.trim() || context.industry.length > 100)) ||
      (context.organization !== undefined && (typeof context.organization !== "string" || !context.organization.trim() || context.organization.length > 200))) {
    return json({ error: "work_profile_fields_invalid" }, 400);
  }
  const db = getTenantsDb(env);
  if (!db) return json({ error: "workspace_store_unavailable" }, 503);
  let principalId: string | undefined;
  let selectedTenantId: string | null = null;
  const principal = await resolveIdentityPrincipal(token, env);
  if (principal) {
    if (principal.needsTenantSelection) return json({ error: "tenant_selection_required" }, 409);
    principalId = principal.userId;
    selectedTenantId = principal.tenantId ?? null;
  } else {
    const verified = await verifyJWT(token, authIssuer(env), authAudience(env), undefined, env.OAUTH_HS256_SECRET,
      { descopeProjectId: resolveIdentityProjectIdForRuntime(env) ?? env.DESCOPE_PROJECT_ID });
    if (!verified.valid || !verified.payload) return json({ error: "authentication_required" }, 401);
    principalId = typeof verified.payload.sub === "string" ? verified.payload.sub : undefined;
    selectedTenantId = typeof verified.payload.tenant_id === "string" ? verified.payload.tenant_id : null;
  }
  if (!principalId) return json({ error: "authentication_required" }, 401);
  let rows = (await db.prepare(`SELECT id, tenant_id, role, metadata FROM tenant_users
    WHERE ${SQL_VERIFIED_PRINCIPAL_MATCH} AND status = 'active'`).bind(principalId, principalId)
    .all<{ id: string; tenant_id: string; role: string; metadata?: string }>()).results ?? [];
  if (rows.length === 0 && !selectedTenantId) {
    try {
      const email = principal && "email" in principal && typeof principal.email === "string" ? principal.email : "";
      const provisioned = await provisionExternalWorkspace(db, {
        userId: principalId,
        email,
      });
      if (provisioned?.tenantId) {
        selectedTenantId = provisioned.tenantId;
        rows = (await db.prepare(`SELECT id, tenant_id, role, metadata FROM tenant_users
          WHERE ${SQL_VERIFIED_PRINCIPAL_MATCH} AND status = 'active'`).bind(principalId, principalId)
          .all<{ id: string; tenant_id: string; role: string; metadata?: string }>()).results ?? [];
      }
    } catch {
      // Fall through to existing error handling
    }
  }
  if (selectedTenantId && !rows.some((row) => row.tenant_id === selectedTenantId)) {
    return json({ error: "membership_required" }, 403);
  }
  const active = profileFromMembershipRows(rows, selectedTenantId);
  if (active.needsTenantSelection) return json({ error: "tenant_selection_required" }, 409);
  const membership = rows.find((row) => row.tenant_id === active.tenant_id);
  if (!membership) return json({ error: "membership_required" }, 403);
  let existingMeta: Record<string, unknown> = {};
  if (membership.metadata) {
    try {
      const parsed = JSON.parse(membership.metadata);
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        existingMeta = parsed as Record<string, unknown>;
      }
    } catch {}
  }
  let existingAllowed: string[] = [];
  if (Array.isArray(existingMeta.allowed_domains)) {
    existingAllowed = existingMeta.allowed_domains.filter((d): d is string => typeof d === "string");
  }

  const roleBaseDepartments = canonicalDomainIds(roleGrantFor(membership.role).departments);
  const requiresDomainGrant = "requiresDomainGrant" in option && option.requiresDomainGrant;
  const existingGrants = canonicalDomainIds([...roleBaseDepartments, ...existingAllowed]);
  const permitted = requiresDomainGrant
    ? (membership.role === "member" ? existingGrants : roleBaseDepartments)
    : membership.role === "member"
      ? (option.role === "founder" ? roleBaseDepartments : canonicalDomainIds([...existingGrants, option.projectionId]))
      : roleBaseDepartments;

  if (!permitted.includes(option.projectionId)) return json({ error: "work_role_not_permitted" }, 403);
  const workProfile = { role: option.role, projectionId: option.projectionId,
    ...(typeof context.industry === "string" ? { industry: context.industry.trim() } : {}),
    ...(typeof context.organization === "string" ? { organization: context.organization.trim() } : {}),
  };
  const updatedAllowedDomains = Array.from(new Set([...existingAllowed, option.projectionId, "personal"]));

  await db.prepare(`UPDATE tenant_users SET metadata = json_set(
    CASE WHEN json_valid(metadata) THEN CASE WHEN json_type(metadata) = 'object' THEN metadata ELSE '{}' END ELSE '{}' END,
    '$.work_profile', json(?),
    '$.allowed_domains', json(?)), updated_at = datetime('now')
    WHERE ${SQL_VERIFIED_TENANT_PRINCIPAL_MATCH} AND status = 'active' AND role = ?`)
    .bind(JSON.stringify(workProfile), JSON.stringify(updatedAllowedDomains), membership.tenant_id, principalId, principalId, membership.role).run();
  const confirmed = await db.prepare(`SELECT metadata, role FROM tenant_users
    WHERE ${SQL_VERIFIED_TENANT_PRINCIPAL_MATCH} AND status = 'active'`)
    .bind(membership.tenant_id, principalId, principalId).first<{ metadata?: string; role: string }>();
  if (!confirmed || workProfileFromMetadata(confirmed.metadata)?.role !== option.role) {
    return json({ error: "work_profile_not_saved" }, 503);
  }
  const allowedDomains = roleGrantFor(confirmed.role, confirmed.metadata ?? null).departments;
  if (!allowedDomains.includes(option.projectionId)) return json({ error: "work_role_not_permitted" }, 403);
  try {
    if (typeof workProfile.organization === "string" && workProfile.organization) {
      await db.prepare(`UPDATE tenants SET name = ?, updated_at = datetime('now') WHERE id = ?`)
        .bind(workProfile.organization, membership.tenant_id).run();
    }
    await db.prepare(
      `INSERT INTO tenant_spine_config (tenant_id, domains, industry, schema_version, subscription_tier, created_at, updated_at)
       VALUES (?, ?, ?, '1', 'free', datetime('now'), datetime('now'))
       ON CONFLICT(tenant_id) DO UPDATE SET
         domains = excluded.domains,
         industry = CASE WHEN excluded.industry != 'unknown' THEN excluded.industry ELSE tenant_spine_config.industry END,
         updated_at = datetime('now')`
    ).bind(membership.tenant_id, JSON.stringify(allowedDomains), workProfile.industry || "unknown").run();
    if (env.HYPERDRIVE) {
      await ensureCanonicalTenant(env.HYPERDRIVE, {
        tenantId: membership.tenant_id,
        name: workProfile.organization || undefined,
      }).catch(() => null);
    }
  } catch {
    // Non-fatal on lightweight test stores without tenant_spine_config
  }
  return json({ success: true, work_profile: workProfile,
    allowed_domains: allowedDomains,
    default_next: workProfileHomePath(workProfile) });
}

// ============================================================================
// HELPERS
// ============================================================================

/**
 * Get the D1 database binding from the env.
 * The tenants service is embedded in gateway — we access its DB binding.
 */
function getTenantsDb(env: Env): D1Database | null {
  // The tenants app is imported directly; it uses env.DB but the gateway
  // doesn't have a DB binding in its own wrangler.toml. We need to add it.
  // For now, fallback to the CONNECTOR service binding's D1 or return null.
  return (env as any).DB || null;
}

/**
 * Simple password hashing using SHA-256.
 * For production: upgrade to scrypt or argon2id via a dedicated CF Worker.
 */
async function hashPassword(password: string): Promise<string> {
  const data = new TextEncoder().encode(password + "iw-salt-2026");
  const hash = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(hash))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

async function handleResetPassword(request: Request, env: Env): Promise<Response> {
  let body: any;
  try {
    body = await request.json();
  } catch {
    return json({ error: "Invalid JSON" }, 400);
  }

  const { email } = body;
  if (!email) {
    return json({ error: "email is required" }, 400);
  }

  // NOTE: Real email delivery is ops-plane (not product plane per doctrine).
  // For now we ack success. In production the ops email worker or external
  // can pick up from D1 audit or KV and send the reset link/token.
  // The frontend already calls this; this wires the route so it doesn't 404.
  console.log("[auth] reset-password requested for", email);

  // Optionally record in a table for ops follow-up (best effort)
  try {
    const db = getTenantsDb(env);
    if (db) {
      await db
        .prepare(
          `INSERT OR IGNORE INTO password_reset_requests (email, requested_at) VALUES (?, ?)`
        )
        .bind(email, new Date().toISOString())
        .run();
    }
  } catch {
    // non fatal
  }

  return json({ success: true, message: "If the email exists, a reset link will be sent." });
}

// ============================================================================
// SOCIAL OAUTH — Google / GitHub  (GET /api/v1/auth/oauth/:provider/start|callback)
// Stateless: CSRF state is a short-lived signed JWT carrying the app redirect.
// ============================================================================

type OAuthProvider = "google" | "github";

interface ProviderCfg {
  authorize: string;
  token: string;
  userinfo: string;
  emails?: string;
  scope: string;
  idKey: string;
  secretKey: string;
}

const OAUTH_PROVIDERS: Record<OAuthProvider, ProviderCfg> = {
  google: {
    authorize: "https://accounts.google.com/o/oauth2/v2/auth",
    token: "https://oauth2.googleapis.com/token",
    userinfo: "https://openidconnect.googleapis.com/v1/userinfo",
    scope: "openid email profile",
    idKey: "GOOGLE_CLIENT_ID",
    secretKey: "GOOGLE_CLIENT_SECRET",
  },
  github: {
    authorize: "https://github.com/login/oauth/authorize",
    token: "https://github.com/login/oauth/access_token",
    userinfo: "https://api.github.com/user",
    emails: "https://api.github.com/user/emails",
    scope: "read:user user:email",
    idKey: "GITHUB_CLIENT_ID",
    secretKey: "GITHUB_CLIENT_SECRET",
  },
};

const DEFAULT_APP_CALLBACK = `${DEFAULT_AUTH_AUDIENCE}/auth/callback`;

/**
 * Resolve a binding that may be a Cloudflare Secrets Store secret ({ get(): Promise<string> })
 * or a plain string env var.
 */
async function readSecret(v: any): Promise<string> {
  if (!v) return "";
  if (typeof v === "string") return v;
  if (typeof v.get === "function") {
    try {
      return (await v.get()) || "";
    } catch {
      return "";
    }
  }
  return "";
}

function appErrorRedirect(appRedirect: string, msg: string): Response {
  const u = new URL(appRedirect);
  u.searchParams.set("auth_error", msg);
  return Response.redirect(u.toString(), 302);
}

async function handleOAuthStart(
  request: Request,
  env: Env,
  provider: OAuthProvider
): Promise<Response> {
  const cfg = OAUTH_PROVIDERS[provider];
  const clientId = await readSecret((env as any)[cfg.idKey]);
  if (!clientId) return json({ error: `${provider} sign-in not configured` }, 503);

  const url = new URL(request.url);
  const appRedirect = url.searchParams.get("redirect_uri") || DEFAULT_APP_CALLBACK;
  const gatewayCallback = `${url.origin}/api/v1/auth/oauth/${provider}/callback`;

  try {
    // Signed, short-lived state (CSRF) carrying the app redirect target.
    const state = await signJWT(
      {
        iss: authIssuer(env),
        aud: authAudience(env),
        sub: "oauth-state",
        tenant_id: "-",
        role: "-",
        scope: "oauth-state",
        provider,
        app_redirect: appRedirect,
        nonce: crypto.randomUUID(),
        exp: Math.floor(Date.now() / 1000) + 600,
      },
      env.OAUTH_PRIVATE_KEY,
      env.OAUTH_HS256_SECRET
    );

    const authUrl = new URL(cfg.authorize);
    authUrl.searchParams.set("client_id", clientId);
    authUrl.searchParams.set("redirect_uri", gatewayCallback);
    authUrl.searchParams.set("response_type", "code");
    authUrl.searchParams.set("scope", cfg.scope);
    authUrl.searchParams.set("state", state);
    if (provider === "google") {
      authUrl.searchParams.set("access_type", "online");
      authUrl.searchParams.set("prompt", "select_account");
    }
    return Response.redirect(authUrl.toString(), 302);
  } catch (err) {
    console.error(`OAuth ${provider} start failed`, err);
    return appErrorRedirect(appRedirect, "oauth_start_failed");
  }
}

async function handleOAuthCallback(
  request: Request,
  env: Env,
  provider: OAuthProvider
): Promise<Response> {
  const cfg = OAUTH_PROVIDERS[provider];
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state") || "";

  // Verify CSRF state (signed JWT) and recover the app redirect.
  const sv = await verifyJWT(
    state,
    authIssuer(env),
    authAudience(env),
    undefined,
    env.OAUTH_HS256_SECRET
  );
  const appRedirect = (sv.valid && (sv.payload as any)?.app_redirect) || DEFAULT_APP_CALLBACK;
  if (!sv.valid || (sv.payload as any)?.provider !== provider) {
    return appErrorRedirect(appRedirect, "state_invalid");
  }
  if (!code) return appErrorRedirect(appRedirect, "missing_code");

  const clientId = await readSecret((env as any)[cfg.idKey]);
  const clientSecret = await readSecret((env as any)[cfg.secretKey]);
  const gatewayCallback = `${url.origin}/api/v1/auth/oauth/${provider}/callback`;

  // Exchange code → access token.
  let accessToken = "";
  try {
    const tokenRes = await fetch(cfg.token, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded", Accept: "application/json" },
      body: new URLSearchParams({
        client_id: clientId,
        client_secret: clientSecret,
        code,
        redirect_uri: gatewayCallback,
        grant_type: "authorization_code",
      }),
    });
    const tok = (await tokenRes.json()) as any;
    accessToken = tok.access_token;
  } catch {
    return appErrorRedirect(appRedirect, "token_exchange_failed");
  }
  if (!accessToken) return appErrorRedirect(appRedirect, "no_access_token");

  // Resolve identity (email + name).
  let email = "";
  let name = "";
  try {
    if (provider === "google") {
      const ui = (await (
        await fetch(cfg.userinfo, { headers: { Authorization: `Bearer ${accessToken}` } })
      ).json()) as any;
      email = ui.email || "";
      name = ui.name || ui.given_name || (email ? email.split("@")[0] : "");
    } else {
      const ghHeaders = {
        Authorization: `Bearer ${accessToken}`,
        "User-Agent": "spineworkspace-auth",
        Accept: "application/vnd.github+json",
      };
      const u = (await (await fetch(cfg.userinfo, { headers: ghHeaders })).json()) as any;
      name = u.name || u.login || "";
      email = u.email || "";
      if (!email && cfg.emails) {
        const list = (await (await fetch(cfg.emails, { headers: ghHeaders })).json()) as any[];
        const primary =
          (Array.isArray(list) &&
            (list.find((e) => e.primary && e.verified) ||
              list.find((e) => e.verified) ||
              list[0])) ||
          null;
        email = primary?.email || "";
      }
    }
  } catch {
    return appErrorRedirect(appRedirect, "userinfo_failed");
  }
  if (!email) return appErrorRedirect(appRedirect, "no_email");

  // Upsert tenant/user in D1 and issue our JWT.
  let token: string;
  try {
    token = await upsertOAuthUserAndIssueJwt(env, email, name, provider);
  } catch (e: any) {
    console.error("[auth:oauth] upsert failed:", e?.message || e);
    return appErrorRedirect(appRedirect, "account_provision_failed");
  }

  await auditLog(getTenantsDb(env), {
    tenantId: "-",
    action: "auth.oauth",
    resource: `user:${email}`,
    detail: { email, provider },
    ipAddress: extractClientIp(request),
  });

  // Hand the token back via fragment (not query) so it never lands in logs/referrers.
  return Response.redirect(`${appRedirect}#token=${encodeURIComponent(token)}`, 302);
}

/**
 * Find-or-create the tenant/user for a social identity, then issue the app JWT.
 * No password is stored (social-only users authenticate via provider).
 */
async function upsertOAuthUserAndIssueJwt(
  env: Env,
  email: string,
  name: string,
  provider: OAuthProvider
): Promise<string> {
  const db = getTenantsDb(env);
  if (!db) throw new Error("Database not available");

  const existingRows =
    (
      await db
        .prepare(
          `SELECT tu.id, COALESCE(tu.principal_id, tu.id) as principal_id, tu.tenant_id, tu.role
             FROM tenant_users tu WHERE tu.email = ? AND tu.status = 'active'`
        )
        .bind(email)
        .all<{ id: string; principal_id: string; tenant_id: string; role: string }>()
    ).results ?? [];

  let userId: string;
  let tenantId: string;
  let role: string;

  if (existingRows.length > 0) {
    const storeProfile = profileFromMembershipRows(existingRows, null);
    userId = existingRows[0].principal_id;
    tenantId = storeProfile.tenant_id || "";
    role = storeProfile.role || "owner";
    if (storeProfile.needsTenantSelection) {
      tenantId = "";
    }
    for (const row of existingRows) {
      await db
        .prepare(`UPDATE tenant_users SET last_seen_at = ? WHERE id = ?`)
        .bind(new Date().toISOString(), row.id)
        .run();
    }
  } else {
    userId = crypto.randomUUID();
    tenantId = crypto.randomUUID();
    const workspaceId = crypto.randomUUID();
    role = "owner";
    const now = new Date().toISOString();
    const displayName = name || email.split("@")[0];
    let slug = email
      .split("@")[0]
      .toLowerCase()
      .replace(/[^a-z0-9-]/g, "-");
    // Ensure slug uniqueness (append short suffix on collision).
    const slugTaken = await db.prepare(`SELECT id FROM tenants WHERE slug = ?`).bind(slug).first();
    if (slugTaken) slug = `${slug}-${userId.slice(0, 6)}`;

    await db.batch([
      db
        .prepare(
          `INSERT INTO tenants (id, name, slug, plan, status, settings, metadata, created_at, updated_at)
           VALUES (?, ?, ?, 'free', 'active', '{}', '{}', ?, ?)`
        )
        .bind(tenantId, displayName, slug, now, now),
      db
        .prepare(
          `INSERT INTO tenant_users (id, tenant_id, principal_id, email, name, role, status, metadata, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, 'owner', 'active', ?, ?, ?)`
        )
        .bind(
          tenantMembershipRowId(tenantId, userId),
          tenantId,
          userId,
          email,
          displayName,
          JSON.stringify({ oauth_provider: provider }),
          now,
          now
        ),
      db
        .prepare(
          `INSERT INTO workspaces (id, tenant_id, name, type, settings, created_at, updated_at)
           VALUES (?, ?, 'Default', 'production', '{}', ?, ?)`
        )
        .bind(workspaceId, tenantId, now, now),
    ]);
  }

  return signJWT(
    {
      iss: authIssuer(env),
      aud: authAudience(env),
      sub: userId,
      tenant_id: tenantId,
      role,
      scope: "full",
      exp: Math.floor(Date.now() / 1000) + 86400,
    },
    env.OAUTH_PRIVATE_KEY,
    env.OAUTH_HS256_SECRET
  );
}

function json(data: any, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Credentials": "true",
      "Access-Control-Allow-Methods": "GET, POST, PATCH, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization, x-tenant-id, x-user-id",
      Vary: "Origin",
    },
  });
}
