/**
 * MCP Auth Middleware
 * 
 * Validates MCP access tokens (HMAC-signed, 15-minute TTL).
 * Extracts and populates SpineMcpActor context from request headers.
 * 
 * Used in all tool dispatch handlers to enforce tenant isolation.
 */

interface McpTokenPayload {
  tenant_id: string
  user_id: string
  exp: number
  iat: number
}

interface TokenValidationResult {
  valid: boolean
  payload?: McpTokenPayload
  error?: string
}

/**
 * Parse and validate MCP token from Authorization header.
 * 
 * Token format: "Bearer {payload_b64}.{sig_b64}"
 * Payload: { tenant_id, user_id, exp, iat } as JSON
 * Signature: HMAC-SHA256({payload_b64}, secret)
 * 
 * Returns validation result with extracted payload.
 */
export async function validateMcpToken(
  authHeader: string | undefined,
  secret: string
): Promise<TokenValidationResult> {
  if (!authHeader) {
    return { valid: false, error: "Missing Authorization header" }
  }

  // Parse "Bearer {token}" format
  const parts = authHeader.split(" ")
  if (parts.length !== 2 || parts[0] !== "Bearer") {
    return { valid: false, error: "Invalid Authorization header format" }
  }

  const token = parts[1]
  const tokenParts = token.split(".")

  if (tokenParts.length !== 2) {
    return { valid: false, error: "Invalid token format" }
  }

  const [payloadB64, sigB64] = tokenParts

  try {
    // Decode payload
    const payloadJson = atob(payloadB64)
    const payload: McpTokenPayload = JSON.parse(payloadJson)

    // Check expiration
    const now = Date.now()
    if (payload.exp < now) {
      return { valid: false, error: "Token expired" }
    }

    // Verify signature
    const enc = new TextEncoder()
    const key = await crypto.subtle.importKey(
      "raw",
      enc.encode(secret),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["verify"]
    )

    const expectedSig = await crypto.subtle.sign(
      "HMAC",
      key,
      enc.encode(payloadB64)
    )

    const expectedSigB64 = btoa(
      String.fromCharCode(...new Uint8Array(expectedSig))
    )

    if (sigB64 !== expectedSigB64) {
      return { valid: false, error: "Invalid token signature" }
    }

    return { valid: true, payload }
  } catch (error) {
    const message = error instanceof Error ? error.message : "Token validation failed"
    return { valid: false, error: message }
  }
}

/**
 * Extract tenant ID from request headers or token.
 * 
 * Priority:
 * 1. x-tenant-id header (from client request context)
 * 2. tenant_id in MCP token payload
 * 
 * Falls back to tenant_id from token if header not present.
 */
export function extractTenantId(
  headers: Record<string, string>,
  tokenPayload: McpTokenPayload | undefined
): string | undefined {
  // Check explicit header first
  if (headers["x-tenant-id"]) {
    return headers["x-tenant-id"]
  }

  // Fall back to token payload
  return tokenPayload?.tenant_id
}

/**
 * Extract user ID from request headers or token.
 * 
 * Priority:
 * 1. x-user-id header (from client request context)
 * 2. user_id in MCP token payload
 */
export function extractUserId(
  headers: Record<string, string>,
  tokenPayload: McpTokenPayload | undefined
): string | undefined {
  if (headers["x-user-id"]) {
    return headers["x-user-id"]
  }

  return tokenPayload?.user_id
}

/**
 * Validate tenant isolation.
 * 
 * If user provides x-tenant-id header, must match token tenant_id.
 * This prevents privilege escalation (e.g., one tenant trying to access another).
 */
export function validateTenantIsolation(
  requestTenantId: string | undefined,
  tokenTenantId: string | undefined
): { valid: boolean; error?: string } {
  if (!tokenTenantId) {
    return { valid: false, error: "No tenant in token" }
  }

  // If client specified a tenant, it must match token
  if (requestTenantId && requestTenantId !== tokenTenantId) {
    return { valid: false, error: "Tenant ID mismatch" }
  }

  return { valid: true }
}

/**
 * Middleware: extract and validate auth from request.
 * 
 * Returns actor context or error.
 * 
 * Call this at the start of each tool handler.
 */
export async function authMiddleware(
  request: Request,
  secret: string
): Promise<{ success: boolean; actor?: any; error?: string }> {
  // Get headers
  const authHeader = request.headers.get("Authorization") || undefined
  const headers = Object.fromEntries(request.headers.entries())

  // Validate token
  const tokenValidation = await validateMcpToken(authHeader, secret)

  if (!tokenValidation.valid) {
    return { success: false, error: tokenValidation.error }
  }

  const tokenPayload = tokenValidation.payload!

  // Extract tenant and user
  const tenantId = extractTenantId(headers, tokenPayload)
  const userId = extractUserId(headers, tokenPayload)

  // Validate tenant isolation
  const isolationCheck = validateTenantIsolation(
    headers["x-tenant-id"],
    tokenPayload.tenant_id
  )

  if (!isolationCheck.valid) {
    return { success: false, error: isolationCheck.error }
  }

  // Return actor context
  return {
    success: true,
    actor: {
      tenant_id: tenantId,
      user_id: userId,
      authenticated: true,
      token_iat: tokenPayload.iat,
      token_exp: tokenPayload.exp,
    },
  }
}
