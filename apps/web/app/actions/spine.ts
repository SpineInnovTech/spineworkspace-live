/**
 * Spine Server Actions: Server-side MCP token management
 * 
 * Handles:
 * - MCP token retrieval from session/storage
 * - Token validation and refresh
 * - Secure token storage (httpOnly cookies preferred in production)
 */

"use server"

import { cookies } from "next/headers"
import { headers } from "next/headers"

/**
 * Get MCP token from session/cookies
 * Called by spine-query.ts and other components
 * 
 * Token is stored in:
 * 1. Session storage (client-side, after onboarding)
 * 2. Cookie (httpOnly, more secure)
 * 3. Request headers (X-MCP-Token header)
 */
export async function getMcpToken(): Promise<string | null> {
  try {
    // Check request headers first (for API routes)
    const headersList = await headers()
    const headerToken = headersList.get("x-mcp-token")
    if (headerToken) {
      console.log("[getMcpToken] Found token in request header")
      return headerToken
    }

    // Check cookies (httpOnly, most secure)
    const cookieStore = await cookies()
    const cookieToken = cookieStore.get("mcp_token")?.value
    if (cookieToken) {
      console.log("[getMcpToken] Found token in cookie")
      return cookieToken
    }

    // No token found
    console.warn("[getMcpToken] No MCP token found in session/cookies")
    return null
  } catch (error) {
    console.error("[getMcpToken] Error retrieving token:", error)
    return null
  }
}

/**
 * Store MCP token in secure cookie
 * Called after onboarding completion
 * 
 * Sets httpOnly cookie with 15-minute expiry (matches token TTL)
 */
export async function storeMcpToken(token: string): Promise<void> {
  try {
    const cookieStore = await cookies()
    cookieStore.set("mcp_token", token, {
      httpOnly: true, // Prevents XSS access
      secure: process.env.NODE_ENV === "production", // HTTPS only in production
      sameSite: "lax", // CSRF protection
      maxAge: 15 * 60, // 15 minutes (matches token TTL)
      path: "/",
    })
    console.log("[storeMcpToken] Token stored in secure cookie")
  } catch (error) {
    console.error("[storeMcpToken] Failed to store token:", error)
    throw error
  }
}

/**
 * Clear MCP token from storage
 * Called on logout
 */
export async function clearMcpToken(): Promise<void> {
  try {
    const cookieStore = await cookies()
    cookieStore.delete("mcp_token")
    console.log("[clearMcpToken] Token cleared")
  } catch (error) {
    console.error("[clearMcpToken] Failed to clear token:", error)
  }
}

/**
 * Validate MCP token format (basic check)
 * Full validation happens on MCP server side
 */
export async function validateMcpToken(token: string): Promise<boolean> {
  if (!token) return false

  // Token format: {payload_b64}.{sig_b64}
  const parts = token.split(".")
  if (parts.length !== 2) return false

  try {
    // Decode payload to check structure
    const payload = JSON.parse(Buffer.from(parts[0], "base64").toString("utf-8"))
    if (!payload.tenant_id || !payload.user_id || !payload.exp) {
      return false
    }

    // Check expiration
    if (payload.exp < Date.now()) {
      console.warn("[validateMcpToken] Token expired")
      return false
    }

    return true
  } catch (error) {
    console.error("[validateMcpToken] Failed to validate token:", error)
    return false
  }
}

/**
 * Get token claims without validation
 * Used to extract user_id, tenant_id for logging/tracing
 */
export async function getTokenClaims(token?: string | null): Promise<any | null> {
  try {
    const tokenToUse = token || (await getMcpToken())
    if (!tokenToUse) return null

    const parts = tokenToUse.split(".")
    if (parts.length !== 2) return null

    const payload = JSON.parse(Buffer.from(parts[0], "base64").toString("utf-8"))
    return payload
  } catch (error) {
    console.error("[getTokenClaims] Failed to extract claims:", error)
    return null
  }
}

/**
 * Call MCP tool from server action
 * More secure than client-side calls for sensitive operations
 */
export async function callSpineMcpTool(
  toolName: string,
  args: Record<string, any>,
  token?: string | null
): Promise<any> {
  try {
    const mcpToken = token || (await getMcpToken())
    if (!mcpToken) {
      throw new Error("No MCP token available")
    }

    const response = await fetch("https://mcp.integratewise.ai/call", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${mcpToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        tool: toolName,
        arguments: args,
      }),
    })

    if (!response.ok) {
      throw new Error(`MCP API returned ${response.status}`)
    }

    return response.json()
  } catch (error) {
    console.error(`[callSpineMcpTool] Failed to call ${toolName}:`, error)
    throw error
  }
}

/**
 * Batch call multiple MCP tools
 * More efficient than multiple individual calls
 */
export async function batchCallSpineMcpTools(
  calls: Array<{ toolName: string; args: Record<string, any> }>,
  token?: string | null
): Promise<any[]> {
  try {
    const mcpToken = token || (await getMcpToken())
    if (!mcpToken) {
      throw new Error("No MCP token available")
    }

    // Execute in parallel
    return Promise.all(
      calls.map((call) =>
        callSpineMcpTool(call.toolName, call.args, mcpToken)
      )
    )
  } catch (error) {
    console.error("[batchCallSpineMcpTools] Batch call failed:", error)
    throw error
  }
}
