/**
 * Entity resolution scoring.
 *
 * Decides whether an incoming record belongs to an existing Entity360, matching
 * on external_id, domain, and email domain. A candidate merges when confidence
 * ≥ the threshold (0.85 for Customer Zero); otherwise a new entity is created.
 */

import type { AccountEntity360 } from "./entity360"

export const DEFAULT_CONFIDENCE_THRESHOLD = 0.85

/** Normalize a website/domain/email into a bare lowercased domain. */
export function extractDomain(value: unknown): string | undefined {
  if (typeof value !== "string" || !value) return undefined
  let v = value.trim().toLowerCase()
  if (v.includes("@")) v = v.split("@")[1] ?? ""
  v = v.replace(/^https?:\/\//, "").replace(/^www\./, "")
  v = v.split("/")[0]
  return v || undefined
}

export interface ResolutionKeys {
  /** provider-scoped external id, e.g. "salesforce:001A". */
  sourceKey?: string
  domain?: string
  emailDomain?: string
}

export interface MatchResult {
  entityId?: string
  confidence: number
}

/**
 * Score an incoming record's keys against existing accounts and return the best
 * match. Confidence: exact provider external id = 1.0, domain = 0.9, email
 * domain = 0.85.
 */
export function bestAccountMatch(
  keys: ResolutionKeys,
  accounts: Iterable<AccountEntity360>,
  sourceIndex: Map<string, string>,
): MatchResult {
  // Strongest signal: the exact provider external id already maps to an entity.
  if (keys.sourceKey) {
    const entityId = sourceIndex.get(keys.sourceKey)
    if (entityId) return { entityId, confidence: 1.0 }
  }

  let best: MatchResult = { confidence: 0 }
  for (const account of accounts) {
    const score = scoreAgainstAccount(keys, account)
    if (score > best.confidence) best = { entityId: account.entityId, confidence: score }
  }
  return best
}

function scoreAgainstAccount(keys: ResolutionKeys, account: AccountEntity360): number {
  const accountDomain = account.resolutionKeys.domain
  if (accountDomain) {
    if (keys.domain && keys.domain === accountDomain) return 0.9
    if (keys.emailDomain && keys.emailDomain === accountDomain) return 0.85
  }
  return 0
}
