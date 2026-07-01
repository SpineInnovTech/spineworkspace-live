/**
 * Spine Entity360 — canonical model for a Customer Success account.
 *
 * Entity360 is the ONE cross-system truth for an entity. The CS Workbench and
 * the Twin read this; nothing reads Salesforce/Slack directly. It is assembled
 * by the ingestion pipeline (entity resolution over CanonicalModels) and is the
 * only thing projections and ADK consume.
 *
 *   Salesforce Account + Contacts + Cases  ┐
 *                                          ├─► Entity360 "Acme Corp"
 *   Slack Channel + Messages               ┘   (ARR, health, cases, timeline, signals)
 */

import type { CanonicalEntityType, ISOTimestamp } from "../types"

/** A contributing system for (part of) an entity. */
export interface SourceRef {
  integrationId: string
  provider: string // "salesforce" | "slack" | …
  externalId: string // the record id in that system
  entityType: CanonicalEntityType
}

/** A resolved child record attached to the account. */
export interface RelatedRef {
  id: string // Spine-local id
  source: SourceRef
  displayName: string
  fields: Record<string, unknown>
}

/** Account-level rollup metrics the CS lens and Twin reason over. */
export interface AccountMetrics {
  arr?: number // annual recurring revenue
  healthScore?: number // 0–100
  openCases: number
  contactCount: number
  conversationCount: number
  messageCount30d: number
  escalations: number
}

export type SignalKind =
  | "escalation_detected"
  | "health_score_risk"
  | "renewal_at_risk"
  | "open_case_high_priority"

export type SignalSeverity = "info" | "warn" | "critical"

/** A detected condition worth the Twin's / a human's attention. */
export interface Signal {
  id: string
  kind: SignalKind
  severity: SignalSeverity
  summary: string
  source: SourceRef
  detectedAt: ISOTimestamp
  evidence?: Record<string, unknown>
}

/** A sequenced cross-system touchpoint. */
export interface TimelineEvent {
  id: string
  at: ISOTimestamp
  provider: string
  entityType: CanonicalEntityType
  summary: string
  source: SourceRef
}

/** The canonical Entity360 for an account. */
export interface AccountEntity360 {
  entityId: string // stable Spine UUID
  entityType: "account"
  displayName: string
  workspaceId: string
  /** Keys used to resolve records to this entity (domain, external ids). */
  resolutionKeys: Record<string, string>
  /** Every system that contributed to this entity. */
  sources: SourceRef[]
  /** Merged canonical account attributes (last-writer-wins per field). */
  attributes: Record<string, unknown>
  metrics: AccountMetrics
  related: {
    contacts: RelatedRef[]
    cases: RelatedRef[]
    conversations: RelatedRef[]
  }
  signals: Signal[]
  timeline: TimelineEvent[]
  createdAt: ISOTimestamp
  updatedAt: ISOTimestamp
}

/** Read API the CS Workbench / Twin use — implemented by the Spine store. */
export interface Entity360Store {
  getAccount(entityId: string): AccountEntity360 | undefined
  listAccounts(workspaceId: string): AccountEntity360[]
  /** Find an account by a resolution key value (e.g. domain "acme.com"). */
  findAccountByKey(workspaceId: string, key: string, value: string): AccountEntity360 | undefined
}
