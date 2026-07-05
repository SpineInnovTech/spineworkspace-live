/**
 * lib/shared/services.ts
 *
 * Service call contract for all independent app projections.
 * Wraps the Gateway BFF with typed, retry-capable fetch functions.
 * Each app imports what it needs — there is no global service bus.
 *
 * Gateway routing: /api/gateway → Cloudflare Worker → backend services.
 */

import type { GatewayRequest, GatewayResponse, ConnectorStatus } from "./types"
import { getStoredSession } from "./auth"

// ─── Config ───────────────────────────────────────────────────────────────────

const GATEWAY_BASE = process.env.NEXT_PUBLIC_GATEWAY_URL ?? "/api/gateway"
const DEFAULT_TIMEOUT_MS = 15_000
const MAX_RETRIES = 2

// ─── Core fetch ───────────────────────────────────────────────────────────────

export async function gatewayFetch<TReq, TRes>(
  req: GatewayRequest<TReq>,
  opts?: { retries?: number; timeoutMs?: number }
): Promise<GatewayResponse<TRes>> {
  const session = getStoredSession()
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    "X-Request-ID": crypto.randomUUID(),
    ...(session ? { Authorization: `Bearer ${session.accessToken}` } : {}),
    ...(req.headers ?? {}),
  }

  const url = `${GATEWAY_BASE}${req.endpoint}`
  const retries = opts?.retries ?? MAX_RETRIES
  const timeoutMs = opts?.timeoutMs ?? DEFAULT_TIMEOUT_MS

  let lastError: Error | null = null

  for (let attempt = 0; attempt <= retries; attempt++) {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), timeoutMs)

    try {
      const res = await fetch(url, {
        method: req.method,
        headers,
        body: req.body ? JSON.stringify(req.body) : undefined,
        signal: controller.signal,
      })

      clearTimeout(timer)

      const requestId = res.headers.get("x-request-id") ?? headers["X-Request-ID"]

      if (!res.ok) {
        const errBody = await res.json().catch(() => ({})) as Record<string, unknown>
        throw new ServiceError(
          (errBody["message"] as string) ?? `Gateway error: ${res.status}`,
          res.status,
          requestId
        )
      }

      const data = await res.json() as TRes
      return { data, status: res.status, ok: true, requestId }
    } catch (err) {
      clearTimeout(timer)
      lastError = err instanceof Error ? err : new Error(String(err))

      // Do not retry on client errors (4xx) or AbortError
      if (err instanceof ServiceError && err.status >= 400 && err.status < 500) break
      if (err instanceof Error && err.name === "AbortError") break

      if (attempt < retries) {
        await sleep(Math.pow(2, attempt) * 200) // exponential backoff: 200ms, 400ms
      }
    }
  }

  throw lastError ?? new Error("Unknown gateway error")
}

// ─── Typed service helpers ────────────────────────────────────────────────────

export const services = {
  /** Fetch connected integrations for the current user */
  async getConnectors(): Promise<GatewayResponse<ConnectorStatus[]>> {
    return gatewayFetch<never, ConnectorStatus[]>({
      endpoint: "/connectors",
      method: "GET",
    })
  },

  /** Fetch feature flags */
  async getFeatureFlags() {
    return gatewayFetch({
      endpoint: "/features",
      method: "GET",
    })
  },

  /** Trigger a connector sync */
  async triggerSync(connectorId: string) {
    return gatewayFetch({
      endpoint: `/connectors/${connectorId}/sync`,
      method: "POST",
    })
  },

  /** AI chat message */
  async sendChatMessage(messages: Array<{ role: string; content: string }>, department?: string, industry?: string) {
    return gatewayFetch({
      endpoint: "/ai/chat",
      method: "POST",
      body: { messages, department, industry },
    })
  },

  /** Fetch normalized records */
  async getNormalizedRecords(type: string, source?: string) {
    const params = new URLSearchParams({ type })
    if (source) params.set("source", source)
    return gatewayFetch({
      endpoint: `/records?${params.toString()}`,
      method: "GET",
    })
  },
}

// ─── Error ────────────────────────────────────────────────────────────────────

export class ServiceError extends Error {
  constructor(message: string, public readonly status: number, public readonly requestId: string) {
    super(message)
    this.name = "ServiceError"
  }
}

// ─── Util ─────────────────────────────────────────────────────────────────────

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}
