/**
 * lib/shared/spine.ts
 *
 * Spine — Single Source of Truth hydration contract.
 * Every independent application calls this to hydrate its data context
 * from the backend Gateway. Each app gets its own scoped Spine payload;
 * the backend enforces org + user + department scoping.
 *
 * The Spine is NOT a React context here — it is the raw data contract.
 * Each app wraps it in its own provider.
 */

import type { SpinePayload, AuthSession, Department, Industry } from "./types"

// ─── Spine fetch ──────────────────────────────────────────────────────────────

export interface SpineFetchOptions {
  session: AuthSession
  department?: Department
  industry?: Industry
  /** Which data slices to include. Omit for all. */
  include?: Array<"connectors" | "features" | "metadata">
}

/**
 * Fetches the Spine payload from the Gateway BFF.
 * Each independent app calls this independently — no shared cache between apps.
 */
export async function fetchSpine(opts: SpineFetchOptions): Promise<SpinePayload> {
  const params = new URLSearchParams()
  if (opts.department) params.set("department", opts.department)
  if (opts.industry) params.set("industry", opts.industry)
  if (opts.include?.length) params.set("include", opts.include.join(","))

  const res = await fetch(`/api/spine?${params.toString()}`, {
    headers: { Authorization: `Bearer ${opts.session.accessToken}` },
    next: { revalidate: 60 },
  })

  if (!res.ok) {
    throw new SpineError(`Spine fetch failed: ${res.status} ${res.statusText}`)
  }

  return res.json() as Promise<SpinePayload>
}

// ─── Spine normalizer ─────────────────────────────────────────────────────────

/**
 * Normalizes a raw Gateway spine response into the canonical SpinePayload shape.
 * Handles schema differences between Gateway versions.
 */
export function normalizeSpinePayload(raw: unknown): SpinePayload {
  if (!raw || typeof raw !== "object") {
    throw new SpineError("Invalid spine payload: expected object")
  }

  const r = raw as Record<string, unknown>

  return {
    user: r["user"] as SpinePayload["user"],
    department: (r["department"] ?? "OPERATIONS") as SpinePayload["department"],
    industry: (r["industry"] ?? "SAAS") as SpinePayload["industry"],
    connectors: Array.isArray(r["connectors"]) ? r["connectors"] as SpinePayload["connectors"] : [],
    features: Array.isArray(r["features"]) ? r["features"] as SpinePayload["features"] : [],
    metadata: (r["metadata"] ?? {}) as Record<string, unknown>,
    fetchedAt: typeof r["fetchedAt"] === "string" ? r["fetchedAt"] : new Date().toISOString(),
  }
}

// ─── Spine cache (per-app, in-memory) ────────────────────────────────────────

const _cache = new Map<string, { payload: SpinePayload; ts: number }>()
const CACHE_TTL_MS = 60_000

/**
 * Cache key is per-user + per-app projection. Each app has its own cache slot.
 */
function spineCacheKey(userId: string, appId: string): string {
  return `${userId}::${appId}`
}

export function getCachedSpine(userId: string, appId: string): SpinePayload | null {
  const entry = _cache.get(spineCacheKey(userId, appId))
  if (!entry) return null
  if (Date.now() - entry.ts > CACHE_TTL_MS) {
    _cache.delete(spineCacheKey(userId, appId))
    return null
  }
  return entry.payload
}

export function setCachedSpine(userId: string, appId: string, payload: SpinePayload): void {
  _cache.set(spineCacheKey(userId, appId), { payload, ts: Date.now() })
}

export function invalidateSpine(userId: string, appId?: string): void {
  if (appId) {
    _cache.delete(spineCacheKey(userId, appId))
  } else {
    // Invalidate all entries for this user across all apps
    for (const key of _cache.keys()) {
      if (key.startsWith(`${userId}::`)) _cache.delete(key)
    }
  }
}

// ─── Error ────────────────────────────────────────────────────────────────────

export class SpineError extends Error {
  constructor(message: string) {
    super(message)
    this.name = "SpineError"
  }
}
