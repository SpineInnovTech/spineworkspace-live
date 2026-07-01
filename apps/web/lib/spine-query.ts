/**
 * Spine Query Helper: Client-side interface to query Spine data
 * 
 * Abstracts MCP calls for normalizer + UI components.
 * Handles token management, error handling, and caching.
 * 
 * Usage:
 *   const accounts = await querySpine('account', { status: 'active' })
 *   const deals = await querySpine('opportunity', { stage: 'negotiation' }, { limit: 50 })
 */

import { getMcpToken } from "@/app/actions/spine"

const CACHE = new Map<string, { data: any[]; timestamp: number }>()
const CACHE_TTL = 5 * 60 * 1000 // 5 minutes

export interface QueryOptions {
  limit?: number
  offset?: number
  sort?: string
  useCache?: boolean
}

export interface QueryFilter {
  [key: string]: any
}

/**
 * Query Spine for entities matching filters
 * Returns normalized canonical entities
 */
export async function querySpine(
  entityType: string,
  filters: QueryFilter = {},
  options: QueryOptions = {}
): Promise<any[]> {
  const {
    limit = 100,
    offset = 0,
    sort = "created_at:desc",
    useCache = true,
  } = options

  // Check cache
  const cacheKey = `${entityType}:${JSON.stringify(filters)}:${limit}:${offset}`
  if (useCache) {
    const cached = CACHE.get(cacheKey)
    if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
      console.log(`[SpineQuery] Cache hit for ${cacheKey}`)
      return cached.data
    }
  }

  try {
    // Get MCP token from session
    const token = await getMcpToken()
    if (!token) {
      console.warn("[SpineQuery] No MCP token available")
      return []
    }

    // Call MCP tool
    const response = await fetch("https://mcp.integratewise.ai/call", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        tool: "spine.query",
        arguments: {
          entity_type: entityType,
          filters,
          limit,
          offset,
          sort,
        },
      }),
    })

    if (!response.ok) {
      console.error(`[SpineQuery] API error: ${response.status}`)
      return []
    }

    const result = await response.json()
    const entities = result.entities || result.data || []

    // Cache result
    if (useCache) {
      CACHE.set(cacheKey, { data: entities, timestamp: Date.now() })
    }

    return entities
  } catch (error) {
    console.error(`[SpineQuery] Failed to query ${entityType}:`, error)
    return []
  }
}

/**
 * Get single entity by source_id
 */
export async function getSpineEntity(
  entityType: string,
  sourceId: string
): Promise<any | null> {
  try {
    const token = await getMcpToken()
    if (!token) return null

    const response = await fetch("https://mcp.integratewise.ai/call", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        tool: "spine.get",
        arguments: {
          entity_type: entityType,
          source_id: sourceId,
        },
      }),
    })

    if (!response.ok) return null
    const result = await response.json()
    return result.entity || null
  } catch (error) {
    console.error(`[SpineQuery] Failed to get entity:`, error)
    return null
  }
}

/**
 * Get summary statistics for entity type
 */
export async function getSpineSummary(
  entityType: string,
  filters: QueryFilter = {}
): Promise<any | null> {
  try {
    const token = await getMcpToken()
    if (!token) return null

    const response = await fetch("https://mcp.integratewise.ai/call", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        tool: "spine.summary",
        arguments: {
          entity_type: entityType,
          filters,
        },
      }),
    })

    if (!response.ok) return null
    return response.json()
  } catch (error) {
    console.error(`[SpineQuery] Failed to get summary:`, error)
    return null
  }
}

/**
 * Search entities via semantic search (requires connected_sources + memory)
 */
export async function searchSpine(
  query: string,
  entityTypes?: string[]
): Promise<any[]> {
  try {
    const token = await getMcpToken()
    if (!token) return []

    const response = await fetch("https://mcp.integratewise.ai/call", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        tool: "memory.search",
        arguments: {
          query,
          entity_types: entityTypes,
        },
      }),
    })

    if (!response.ok) return []
    const result = await response.json()
    return result.results || []
  } catch (error) {
    console.error(`[SpineQuery] Failed to search spine:`, error)
    return []
  }
}

/**
 * Get connected sources for current tenant
 */
export async function getConnectedSources(): Promise<string[]> {
  try {
    const token = await getMcpToken()
    if (!token) return []

    const response = await fetch("https://mcp.integratewise.ai/call", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        tool: "spine.connected_sources",
      }),
    })

    if (!response.ok) return []
    const result = await response.json()
    return result.connectors || result.sources || []
  } catch (error) {
    console.error(`[SpineQuery] Failed to get connected sources:`, error)
    return []
  }
}

/**
 * Clear query cache (e.g., after data update)
 */
export function clearSpineCache(): void {
  CACHE.clear()
  console.log("[SpineQuery] Cache cleared")
}

/**
 * Clear specific cache entry
 */
export function clearSpineCacheEntry(cacheKey: string): void {
  CACHE.delete(cacheKey)
}

/**
 * Get cache statistics
 */
export function getSpineCacheStats(): {
  size: number
  entries: string[]
} {
  return {
    size: CACHE.size,
    entries: Array.from(CACHE.keys()),
  }
}
