/**
 * Actor Resolution Middleware
 * 
 * Resolves full SpineMcpActor context from D1:
 * - User profile (name, email)
 * - Tenant info (tier, region)
 * - Role and permissions
 * - Connected sources
 */

interface SpineMcpActor {
  tenant_id: string
  user_id: string
  email: string
  name: string
  role: string
  tier: string
  connected_sources: string[]
  permissions: string[]
  _authenticated: boolean
}

interface ActorResolutionResult {
  success: boolean
  actor?: SpineMcpActor
  error?: string
}

/**
 * Resolve actor from D1 using tenant_id and user_id.
 * 
 * Queries:
 * 1. users table: email, name, role
 * 2. tenant_spine_config: tier, connected_sources
 * 3. role_permissions: derive permissions from role
 * 
 * Returns full actor context or error.
 */
export async function resolveActor(
  db: D1Database,
  tenantId: string,
  userId: string
): Promise<ActorResolutionResult> {
  try {
    // Query user
    const user = await db
      .prepare(
        `SELECT email, name, role FROM users 
         WHERE id = ? AND tenant_id = ?`
      )
      .bind(userId, tenantId)
      .first<{ email: string; name: string; role: string }>()

    if (!user) {
      return { success: false, error: "User not found" }
    }

    // Query tenant config
    const config = await db
      .prepare(
        `SELECT subscription_tier, connected_connectors FROM tenant_spine_config 
         WHERE tenant_id = ?`
      )
      .bind(tenantId)
      .first<{ subscription_tier: string; connected_connectors: string }>()

    const tier = config?.subscription_tier || "starter"
    const connectedSources = config?.connected_connectors
      ? JSON.parse(config.connected_connectors)
      : []

    // Derive permissions from role
    const permissions = derivePermissions(user.role, tier)

    // Build actor
    const actor: SpineMcpActor = {
      tenant_id: tenantId,
      user_id: userId,
      email: user.email,
      name: user.name,
      role: user.role,
      tier,
      connected_sources: connectedSources,
      permissions,
      _authenticated: true,
    }

    return { success: true, actor }
  } catch (error) {
    const message = error instanceof Error ? error.message : "Actor resolution failed"
    return { success: false, error: message }
  }
}

/**
 * Derive permissions from role and tier.
 * 
 * Role-based:
 * - admin: all permissions
 * - manager: read + write + report
 * - user: read + execute
 * 
 * Tier-based:
 * - free: no memory or advanced features
 * - starter: base features
 * - pro: advanced features
 * - enterprise: all features
 */
function derivePermissions(role: string, tier: string): string[] {
  const basePermissions = [
    "spine:query",
    "spine:get",
    "spine:summary",
    "spine:connected_sources",
  ]

  const tierGates: Record<string, string[]> = {
    free: basePermissions,
    starter: [
      ...basePermissions,
      "memory:search",
      "memory:propose",
      "connector:list",
    ],
    pro: [
      ...basePermissions,
      "memory:search",
      "memory:propose",
      "connector:list",
      "connector:authorize",
      "twin:query",
      "report:generate",
    ],
    enterprise: [
      "spine:*",
      "memory:*",
      "connector:*",
      "twin:*",
      "report:*",
      "audit:*",
    ],
  }

  const rolePermissions: Record<string, string[]> = {
    admin: ["*"],
    manager: [
      ...tierGates[tier] || basePermissions,
      "user:list",
      "user:invite",
    ],
    user: tierGates[tier] || basePermissions,
  }

  // Default to 'user' role if not found
  const perms = rolePermissions[role] || rolePermissions.user

  // Expand wildcards (for testing only, in production use permission gates)
  if (perms.includes("*")) {
    return [
      "spine:*",
      "memory:*",
      "connector:*",
      "twin:*",
      "report:*",
      "audit:*",
    ]
  }

  return perms
}

/**
 * Check if actor has permission.
 * 
 * Supports wildcard matching:
 * - "spine:*" matches "spine:query", "spine:get", etc.
 * - "*" matches everything
 */
export function hasPermission(actor: SpineMcpActor, requiredPerm: string): boolean {
  // Admin always has access
  if (actor.role === "admin") {
    return true
  }

  // Check if any permission matches
  for (const perm of actor.permissions) {
    // Exact match
    if (perm === requiredPerm) {
      return true
    }

    // Wildcard match (e.g., "spine:*" matches "spine:query")
    if (perm.endsWith(":*")) {
      const prefix = perm.slice(0, -2) // Remove ":*"
      if (requiredPerm.startsWith(prefix + ":")) {
        return true
      }
    }

    // Global wildcard
    if (perm === "*") {
      return true
    }
  }

  return false
}

/**
 * Check if actor can access entity type.
 * 
 * Checks:
 * 1. Does tenant have this entity type configured?
 * 2. Does actor's role have permission?
 */
export async function canAccessEntityType(
  db: D1Database,
  actor: SpineMcpActor,
  entityType: string
): Promise<boolean> {
  // Admin can access all
  if (actor.role === "admin") {
    return true
  }

  // Query tenant config
  const config = await db
    .prepare(
      `SELECT allowed_entity_types FROM tenant_spine_config WHERE tenant_id = ?`
    )
    .bind(actor.tenant_id)
    .first<{ allowed_entity_types: string }>()

  if (!config) {
    // Enterprise tier gets all types by default
    return actor.tier === "enterprise"
  }

  const allowedTypes = JSON.parse(config.allowed_entity_types || "[]")

  // Check if entity type is allowed
  return allowedTypes.includes(entityType)
}

/**
 * Check if actor's tenant has connector connected.
 * 
 * Used to gate spine.get and memory tools.
 */
export function hasConnectorConnected(
  actor: SpineMcpActor,
  connectorId: string
): boolean {
  // Admin always has access
  if (actor.role === "admin") {
    return true
  }

  // Check connected_sources
  return actor.connected_sources.includes(connectorId)
}

/**
 * Validation gate: combine all actor checks.
 * 
 * Returns permission check or descriptive error.
 */
export async function validateActorCanAccessTool(
  actor: SpineMcpActor,
  toolName: string,
  db: D1Database,
  context?: { entityType?: string; connector?: string }
): Promise<{ allowed: boolean; reason?: string }> {
  // Check tool permission
  const toolPermission = toolNameToPermission(toolName)
  if (!hasPermission(actor, toolPermission)) {
    return {
      allowed: false,
      reason: `Permission denied. Required: ${toolPermission}. Tier: ${actor.tier}`,
    }
  }

  // Check entity type if provided
  if (context?.entityType) {
    const canAccess = await canAccessEntityType(
      db,
      actor,
      context.entityType
    )
    if (!canAccess) {
      return {
        allowed: false,
        reason: `Entity type "${context.entityType}" not configured for workspace`,
      }
    }
  }

  // Check connector if provided
  if (context?.connector) {
    const hasConnector = hasConnectorConnected(actor, context.connector)
    if (!hasConnector) {
      return {
        allowed: false,
        reason: `Connector "${context.connector}" not connected. Connect at /connectors`,
      }
    }
  }

  return { allowed: true }
}

/**
 * Map tool name to permission string.
 */
function toolNameToPermission(toolName: string): string {
  if (toolName.startsWith("spine.")) {
    return `spine:${toolName.split(".")[1]}`
  }
  if (toolName.startsWith("memory.")) {
    return `memory:${toolName.split(".")[1]}`
  }
  if (toolName.startsWith("connector.")) {
    return `connector:${toolName.split(".")[1]}`
  }
  return toolName
}
