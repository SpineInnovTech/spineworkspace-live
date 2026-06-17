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
import type { Env } from "./index";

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

  if (path === "/signup" && request.method === "POST") {
    return handleSignup(request, env);
  }
  if (path === "/login" && request.method === "POST") {
    return handleLogin(request, env);
  }
  if (path === "/me" && request.method === "GET") {
    return handleMe(request, env);
  }
  if (path === "/update" && request.method === "PATCH") {
    return handleUpdate(request, env);
  }
  if ((path === "/reset-password" || path === "/reset-password/") && request.method === "POST") {
    return handleResetPassword(request, env);
  }

  return json({ error: "Unknown auth endpoint" }, 404);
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

  // Use the tenants service (embedded) to create tenant + user
  const tenantId = crypto.randomUUID();
  const userId = crypto.randomUUID();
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

  // Check if email already exists
  const tenantsDb = getTenantsDb(env);
  if (!tenantsDb) return json({ error: "Database not available" }, 503);

  const existing = await tenantsDb
    .prepare(`SELECT id FROM tenant_users WHERE email = ?`)
    .bind(email)
    .first();

  if (existing) {
    return json({ error: "Email already registered" }, 409);
  }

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
        `INSERT INTO tenant_users (id, tenant_id, email, name, role, status, metadata, created_at, updated_at)
         VALUES (?, ?, ?, ?, 'owner', 'active', ?, ?, ?)`
      )
      .bind(
        userId,
        tenantId,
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
      iss: "https://auth.integratewise.ai",
      aud: "https://app.integratewise.ai",
      sub: userId,
      tenant_id: tenantId,
      role: "owner",
      scope: "full",
      exp: Math.floor(Date.now() / 1000) + 86400, // 24h
    },
    env.OAUTH_PRIVATE_KEY
  );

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

  if (!email || !password) {
    return json({ error: "email and password are required" }, 400);
  }

  const tenantsDb = getTenantsDb(env);
  if (!tenantsDb) return json({ error: "Database not available" }, 503);

  // Find user by email
  const user = await tenantsDb
    .prepare(
      `SELECT tu.id, tu.tenant_id, tu.email, tu.name, tu.role, tu.metadata,
              t.name as tenant_name, t.slug, t.plan
       FROM tenant_users tu
       JOIN tenants t ON t.id = tu.tenant_id
       WHERE tu.email = ? AND tu.status = 'active'`
    )
    .bind(email)
    .first<{
      id: string;
      tenant_id: string;
      email: string;
      name: string;
      role: string;
      metadata: string;
      tenant_name: string;
      slug: string;
      plan: string;
    }>();

  if (!user) {
    return json({ error: "Invalid credentials" }, 401);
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
    .bind(new Date().toISOString(), user.id)
    .run();

  // Issue JWT
  const token = await signJWT(
    {
      iss: "https://auth.integratewise.ai",
      aud: "https://app.integratewise.ai",
      sub: user.id,
      tenant_id: user.tenant_id,
      role: user.role,
      scope: "full",
      exp: Math.floor(Date.now() / 1000) + 86400, // 24h
    },
    env.OAUTH_PRIVATE_KEY
  );

  return json({
    token,
    user: { id: user.id, email: user.email, name: user.name, role: user.role },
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
  const result = await verifyJWT(
    token,
    "https://auth.integratewise.ai",
    "https://app.integratewise.ai"
  );

  if (!result.valid || !result.payload) {
    return json({ error: result.error || "Invalid token" }, 401);
  }

  const { sub: userId, tenant_id, role } = result.payload;

  const tenantsDb = getTenantsDb(env);
  if (!tenantsDb) return json({ error: "Database not available" }, 503);

  const user = await tenantsDb
    .prepare(
      `SELECT tu.id, tu.email, tu.name, tu.role, tu.status,
              t.id as tenant_id, t.name as tenant_name, t.slug, t.plan, t.settings
       FROM tenant_users tu
       JOIN tenants t ON t.id = tu.tenant_id
       WHERE tu.id = ? AND tu.tenant_id = ?`
    )
    .bind(userId, tenant_id)
    .first();

  if (!user) {
    return json({ error: "User not found" }, 404);
  }

  return json({
    user: {
      id: (user as any).id,
      email: (user as any).email,
      name: (user as any).name,
      role: (user as any).role,
    },
    tenant: {
      id: (user as any).tenant_id,
      name: (user as any).tenant_name,
      slug: (user as any).slug,
      plan: (user as any).plan,
    },
  });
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
  const result = await verifyJWT(
    token,
    "https://auth.integratewise.ai",
    "https://app.integratewise.ai"
  );

  if (!result.valid || !result.payload) {
    return json({ error: result.error || "Invalid token" }, 401);
  }

  const { sub: userId, tenant_id } = result.payload;

  let patch: Record<string, any>;
  try {
    patch = await request.json();
  } catch {
    patch = {};
  }

  const db = getTenantsDb(env);
  if (!db) return json({ error: "Database not available" }, 503);

  // Merge incoming patch into existing metadata JSON.
  const existing = await db
    .prepare(`SELECT metadata, department FROM tenant_users WHERE id = ? AND tenant_id = ?`)
    .bind(userId, tenant_id)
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
  const department = patch.department || existing?.department || null;

  await db
    .prepare(
      `UPDATE tenant_users SET metadata = ?, department = ?, updated_at = datetime('now')
       WHERE id = ? AND tenant_id = ?`
    )
    .bind(JSON.stringify(merged), department, userId, tenant_id)
    .run();

  // Never echo sensitive fields (password hashes, tokens) back to the client.
  const safe = { ...merged };
  delete safe.password_hash;
  delete safe.passwordHash;
  delete safe.password;
  return json({ success: true, metadata: safe });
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

function json(data: any, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, PATCH, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization, x-tenant-id, x-user-id",
    },
  });
}
