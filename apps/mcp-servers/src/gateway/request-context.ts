/**
 * Spine MCP Gateway — Request Context
 *
 * Resolves the full request context for every MCP request:
 * identity, organization, account, work, permissions, connected connectors.
 */

export interface SpineRequestContext {
  // Identity
  userId: string;
  tenantId: string;
  orgId?: string;

  // Account context
  accountId?: string;
  accountName?: string;

  // Work context
  workId?: string;
  workType?: string;

  // Permissions
  roles: string[];
  permissions: string[];
  allowedDomains: string[];
  allowedConnectors: string[];

  // Connected state
  connectedConnectors: string[];

  // Metadata
  authMethod: "oauth" | "api_key" | "service_token";
  authProvider?: string;
  sessionId?: string;
  requestId: string;
}

/**
 * Resolve request context from the incoming request.
 * This is the One Auth boundary — every request gets a full context.
 */
export async function resolveRequestContext(
  request: Request,
  env: { AUTH_SECRET?: string; EDGE_DB?: D1Database; DATABASE_URL?: string }
): Promise<SpineRequestContext> {
  const requestId = crypto.randomUUID();

  // Extract auth token
  const authHeader = request.headers.get("Authorization");
  if (!authHeader) {
    throw new Error("Missing Authorization header");
  }

  const [scheme, token] = authHeader.split(" ");
  if (scheme !== "Bearer" || !token) {
    throw new Error("Invalid Authorization format");
  }

  // If D1 is not available, use a minimal context for testing
  if (!env.EDGE_DB) {
    return {
      userId: "test-user",
      tenantId: "test-tenant",
      accountId: request.headers.get("x-account-id") ?? "test-account",
      workId: request.headers.get("x-work-id") ?? undefined,
      roles: ["admin"],
      permissions: ["*"],
      allowedDomains: ["*"],
      allowedConnectors: ["*"],
      connectedConnectors: [],
      authMethod: "api_key" as const,
      requestId,
    };
  }

  // Resolve identity from token
  const identity = await resolveIdentity(token, env);

  // Extract optional context hints from headers
  const headerAccountId = request.headers.get("x-account-id") ?? undefined;
  const headerWorkId = request.headers.get("x-work-id") ?? undefined;

  // Resolve connected connectors for this tenant
  const connectedConnectors = await resolveConnectedConnectors(
    identity.tenantId,
    env
  );

  // Resolve allowed domains and connectors
  const { allowedDomains, allowedConnectors } = await resolvePermissions(
    identity.userId,
    identity.tenantId,
    env
  );

  return {
    userId: identity.userId,
    tenantId: identity.tenantId,
    orgId: identity.orgId,
    accountId: headerAccountId ?? identity.defaultAccountId,
    accountName: identity.defaultAccountName,
    workId: headerWorkId,
    roles: identity.roles,
    permissions: identity.permissions,
    allowedDomains,
    allowedConnectors,
    connectedConnectors,
    authMethod: identity.authMethod,
    authProvider: identity.authProvider,
    sessionId: identity.sessionId,
    requestId,
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// Internal resolution helpers
// ─────────────────────────────────────────────────────────────────────────────

interface ResolvedIdentity {
  userId: string;
  tenantId: string;
  orgId?: string;
  defaultAccountId?: string;
  defaultAccountName?: string;
  roles: string[];
  permissions: string[];
  authMethod: "oauth" | "api_key" | "service_token";
  authProvider?: string;
  sessionId?: string;
}

async function resolveIdentity(
  token: string,
  env: { AUTH_SECRET?: string; EDGE_DB: D1Database }
): Promise<ResolvedIdentity> {
  // Check if it's an API key
  if (token.startsWith("iw_")) {
    const keyRecord = await env.EDGE_DB.prepare(
      `SELECT user_id, tenant_id, roles, permissions FROM api_keys WHERE key_hash = ? AND status = 'active'`
    ).bind(hashToken(token)).first() as Record<string, unknown> | null;

    if (!keyRecord) {
      throw new Error("Invalid API key");
    }

    return {
      userId: keyRecord.user_id as string,
      tenantId: keyRecord.tenant_id as string,
      roles: JSON.parse((keyRecord.roles as string) ?? "[]"),
      permissions: JSON.parse((keyRecord.permissions as string) ?? "[]"),
      authMethod: "api_key",
    };
  }

  // Check if it's a service token
  if (token.startsWith("st_")) {
    const serviceRecord = await env.EDGE_DB.prepare(
      `SELECT service_id, tenant_id, capabilities FROM service_tokens WHERE token_hash = ? AND status = 'active'`
    ).bind(hashToken(token)).first() as Record<string, unknown> | null;

    if (!serviceRecord) {
      throw new Error("Invalid service token");
    }

    return {
      userId: serviceRecord.service_id as string,
      tenantId: serviceRecord.tenant_id as string,
      roles: ["service"],
      permissions: JSON.parse((serviceRecord.capabilities as string) ?? "[]"),
      authMethod: "service_token",
    };
  }

  // Otherwise, treat as OAuth JWT
  const payload = await verifyJWT(token, env.AUTH_SECRET);
  if (!payload) {
    throw new Error("Invalid JWT token");
  }

  return {
    userId: payload.sub as string,
    tenantId: payload.tenant_id as string,
    orgId: payload.org_id as string | undefined,
    defaultAccountId: payload.default_account_id as string | undefined,
    defaultAccountName: payload.default_account_name as string | undefined,
    roles: (payload.roles as string[]) ?? [],
    permissions: (payload.permissions as string[]) ?? [],
    authMethod: "oauth",
    authProvider: payload.auth_provider as string | undefined,
    sessionId: payload.session_id as string | undefined,
  };
}

async function resolveConnectedConnectors(
  tenantId: string,
  env: { EDGE_DB: D1Database }
): Promise<string[]> {
  const rows = await env.EDGE_DB.prepare(
    `SELECT provider FROM connections WHERE tenant_id = ? AND status = 'connected'`
  ).bind(tenantId).all();

  return (rows.results ?? []).map((r) => (r as { provider: string }).provider);
}

async function resolvePermissions(
  userId: string,
  tenantId: string,
  env: { EDGE_DB: D1Database }
): Promise<{ allowedDomains: string[]; allowedConnectors: string[] }> {
  const userRecord = await env.EDGE_DB.prepare(
    `SELECT allowed_domains, allowed_connectors FROM user_permissions WHERE user_id = ? AND tenant_id = ?`
  ).bind(userId, tenantId).first();

  if (!userRecord) {
    return { allowedDomains: [], allowedConnectors: [] };
  }

  const record = userRecord as { allowed_domains: string; allowed_connectors: string };
  return {
    allowedDomains: JSON.parse(record.allowed_domains ?? "[]"),
    allowedConnectors: JSON.parse(record.allowed_connectors ?? "[]"),
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// Crypto helpers
// ─────────────────────────────────────────────────────────────────────────────

function hashToken(token: string): string {
  // Simple hash for demo; use crypto.subtle.digest in production
  let hash = 0;
  for (let i = 0; i < token.length; i++) {
    const char = token.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash |= 0;
  }
  return hash.toString(16);
}

async function verifyJWT(
  token: string,
  secret: string
): Promise<Record<string, unknown> | null> {
  try {
    // Simplified JWT verification; use jose or similar in production
    const parts = token.split(".");
    if (parts.length !== 3) return null;

    const payload = JSON.parse(atob(parts[1]));
    if (payload.exp && payload.exp < Date.now() / 1000) {
      return null; // Expired
    }

    return payload;
  } catch {
    return null;
  }
}
