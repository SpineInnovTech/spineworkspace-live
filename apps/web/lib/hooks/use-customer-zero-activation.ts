"use client"

import { useCallback, useState } from "react"

export interface ActivationHydrationRow {
  integrationId: string
  provider: string
  ingested: number
  ok: boolean
  error?: string
}

export interface ActivationResponse {
  ok: boolean
  workspace: { id: string; slug: string; name: string; tier: string }
  ecosystemConnectionId: string
  integrations: Array<{ id: string; provider: string; status: string }>
  hydration: ActivationHydrationRow[]
  totalIngested: number
  spineCountsByType: Record<string, number>
  durationMs: number
}

type ActivationPhase = "idle" | "activating" | "done" | "error"

/**
 * Drives Customer Zero activation from the onboarding UI:
 * signup (Descope) → enable Salesforce + Slack → hydrate the Spine.
 * Calls POST /api/v1/customer-zero/activate (identity via the Descope session).
 */
export function useCustomerZeroActivation() {
  const [phase, setPhase] = useState<ActivationPhase>("idle")
  const [result, setResult] = useState<ActivationResponse | null>(null)
  const [error, setError] = useState<string | null>(null)

  const activate = useCallback(async () => {
    setPhase("activating")
    setError(null)
    try {
      const res = await fetch("/api/v1/customer-zero/activate", { method: "POST" })
      const data = await res.json()
      if (!res.ok) {
        throw new Error(data?.error || `Activation failed (${res.status})`)
      }
      setResult(data as ActivationResponse)
      setPhase("done")
      return data as ActivationResponse
    } catch (err) {
      const message = err instanceof Error ? err.message : "Activation failed"
      setError(message)
      setPhase("error")
      return null
    }
  }, [])

  return { phase, result, error, activate }
}
