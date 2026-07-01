/**
 * Spine ingestion pipeline — SpineIngestionSink implementation.
 *
 * Receives raw SpineIngestionRecords from the Integration Manager, runs entity
 * resolution against the in-memory Entity360 store, and upserts AccountEntity360
 * objects. Non-account entity types (contact, case, conversation, message) are
 * attached as RelatedRefs to the resolved parent account.
 *
 * Confidence gate: records below DEFAULT_CONFIDENCE_THRESHOLD (0.85) spawn a
 * new entity rather than merge into an existing one.
 */

import { randomUUID } from "crypto"
import type { CanonicalEntityType, SpineIngestionRecord, SpineIngestionSink } from "../types"
import type { AccountEntity360, RelatedRef, Signal, SourceRef, TimelineEvent } from "./entity360"
import { DEFAULT_CONFIDENCE_THRESHOLD, bestAccountMatch, extractDomain } from "./entity-resolution"
import type { InMemoryEntity360Store } from "./spine-store"

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function now(): string {
  return new Date().toISOString()
}

function uuid(): string {
  return randomUUID()
}

function sourceRefFromRecord(record: SpineIngestionRecord): SourceRef {
  return {
    integrationId: record.source_integration_id,
    provider: String(record.canonical_model.fields["provider"] ?? record.source_integration_id),
    externalId: record.canonical_model.external_id,
    entityType: record.entity_type,
  }
}

/** Build a bare AccountEntity360 skeleton for a newly discovered account. */
function newAccountEntity360(
  record: SpineIngestionRecord,
  workspaceId: string,
  resolutionKeys: Record<string, string>,
): AccountEntity360 {
  const ts = now()
  const fields = record.canonical_model.fields
  return {
    entityId: uuid(),
    entityType: "account",
    displayName: String(fields["name"] ?? fields["account_name"] ?? "Unknown Account"),
    workspaceId,
    resolutionKeys,
    sources: [sourceRefFromRecord(record)],
    attributes: { ...fields },
    metrics: {
      openCases: 0,
      contactCount: 0,
      conversationCount: 0,
      messageCount30d: 0,
      escalations: 0,
    },
    related: { contacts: [], cases: [], conversations: [] },
    signals: [],
    timeline: [],
    createdAt: ts,
    updatedAt: ts,
  }
}

/** Last-writer-wins field merge into an existing account. */
function mergeAccountFields(
  existing: AccountEntity360,
  record: SpineIngestionRecord,
): AccountEntity360 {
  const fields = record.canonical_model.fields
  const ts = now()

  // Merge resolution keys (union)
  const mergedKeys = { ...existing.resolutionKeys, ...record.canonical_model.resolution_keys }

  // Append source ref if this integration hasn't contributed before
  const sourceRef = sourceRefFromRecord(record)
  const hasSource = existing.sources.some(
    (s) => s.integrationId === sourceRef.integrationId && s.externalId === sourceRef.externalId,
  )
  const sources = hasSource ? existing.sources : [...existing.sources, sourceRef]

  // Merge numeric metrics
  const arr = typeof fields["arr"] === "number" ? fields["arr"] : existing.metrics.arr
  const healthScore =
    typeof fields["health_score"] === "number"
      ? fields["health_score"]
      : existing.metrics.healthScore

  return {
    ...existing,
    displayName:
      String(fields["name"] ?? fields["account_name"] ?? "") || existing.displayName,
    resolutionKeys: mergedKeys,
    sources,
    attributes: { ...existing.attributes, ...fields },
    metrics: { ...existing.metrics, arr, healthScore },
    updatedAt: ts,
  }
}

/** Attach a non-account record to its parent account as a RelatedRef. */
function attachRelated(
  account: AccountEntity360,
  record: SpineIngestionRecord,
): AccountEntity360 {
  const ref: RelatedRef = {
    id: uuid(),
    source: sourceRefFromRecord(record),
    displayName: deriveDisplayName(record),
    fields: record.canonical_model.fields,
  }

  const type = record.entity_type as CanonicalEntityType
  let related = { ...account.related }

  if (type === "contact") {
    related = { ...related, contacts: [...related.contacts, ref] }
  } else if (type === "case") {
    related = { ...related, cases: [...related.cases, ref] }
  } else if (type === "conversation" || type === "message") {
    related = { ...related, conversations: [...related.conversations, ref] }
  }

  // Recompute simple metrics from the updated related arrays
  const metrics = {
    ...account.metrics,
    contactCount: related.contacts.length,
    openCases: related.cases.filter(
      (c) => c.fields["status"] !== "closed" && c.fields["status"] !== "resolved",
    ).length,
    conversationCount: related.conversations.length,
  }

  // Emit a timeline event
  const event: TimelineEvent = {
    id: uuid(),
    at: record.ingested_at,
    provider: sourceRefFromRecord(record).provider,
    entityType: type,
    summary: ref.displayName,
    source: sourceRefFromRecord(record),
  }

  return { ...account, related, metrics, timeline: [...account.timeline, event], updatedAt: now() }
}

function deriveDisplayName(record: SpineIngestionRecord): string {
  const f = record.canonical_model.fields
  const candidates = [
    f["subject"],
    f["title"],
    f["name"],
    f["display_name"],
    record.entity_type,
  ]
  return String(candidates.find((v) => typeof v === "string" && v) ?? record.entity_type)
}

// ---------------------------------------------------------------------------
// Pipeline
// ---------------------------------------------------------------------------

/**
 * Resolving ingestion pipeline. Implements SpineIngestionSink so the
 * Integration Manager can write into it without knowing about Entity360.
 */
export class ResolvingIngestionPipeline implements SpineIngestionSink {
  /**
   * Maps "provider:externalId" → entityId for O(1) exact-match lookup.
   * Mirrors AccountEntity360.sources to avoid a full store scan.
   */
  private readonly sourceIndex = new Map<string, string>()

  constructor(
    private readonly store: InMemoryEntity360Store,
    private readonly workspaceId: string,
    private readonly confidenceThreshold = DEFAULT_CONFIDENCE_THRESHOLD,
  ) {}

  async ingest(records: SpineIngestionRecord[]): Promise<void> {
    for (const record of records) {
      this.processRecord(record)
    }
  }

  private processRecord(record: SpineIngestionRecord): void {
    if (record.entity_type === "account") {
      this.ingestAccount(record)
    } else {
      this.ingestRelated(record)
    }
  }

  // -- Account ingestion -----------------------------------------------------

  private ingestAccount(record: SpineIngestionRecord): void {
    const { resolutionKeys, sourceKey } = this.deriveKeys(record)

    const match = bestAccountMatch(
      {
        sourceKey,
        domain: resolutionKeys["domain"],
        emailDomain: resolutionKeys["email_domain"],
      },
      this.store.listAccounts(this.workspaceId),
      this.sourceIndex,
    )

    if (match.entityId && match.confidence >= this.confidenceThreshold) {
      // Merge into existing entity
      const existing = this.store.getAccount(match.entityId)!
      const merged = mergeAccountFields(existing, record)
      this.store.upsert(merged)
      if (sourceKey) this.sourceIndex.set(sourceKey, merged.entityId)
    } else {
      // New entity
      const account = newAccountEntity360(record, this.workspaceId, resolutionKeys)
      this.store.upsert(account)
      if (sourceKey) this.sourceIndex.set(sourceKey, account.entityId)
    }
  }

  // -- Related record ingestion ----------------------------------------------

  private ingestRelated(record: SpineIngestionRecord): void {
    const { resolutionKeys, sourceKey } = this.deriveKeys(record)

    // Related records carry an account_id or domain that resolves to a parent
    const parentMatch = bestAccountMatch(
      {
        sourceKey: resolutionKeys["account_source_key"],
        domain: resolutionKeys["domain"],
        emailDomain: resolutionKeys["email_domain"],
      },
      this.store.listAccounts(this.workspaceId),
      this.sourceIndex,
    )

    if (!parentMatch.entityId || parentMatch.confidence < this.confidenceThreshold) {
      // No parent found — create a placeholder account and attach to it
      const placeholder = newAccountEntity360(
        { ...record, entity_type: "account", canonical_model: { ...record.canonical_model, entity_type: "account" } },
        this.workspaceId,
        resolutionKeys,
      )
      this.store.upsert(placeholder)
      if (sourceKey) this.sourceIndex.set(sourceKey, placeholder.entityId)
      const withRelated = attachRelated(placeholder, record)
      this.store.upsert(withRelated)
    } else {
      const parent = this.store.getAccount(parentMatch.entityId)!
      const updated = attachRelated(parent, record)
      this.store.upsert(updated)
    }
  }

  // -- Key derivation --------------------------------------------------------

  private deriveKeys(record: SpineIngestionRecord): {
    resolutionKeys: Record<string, string>
    sourceKey: string | undefined
  } {
    const cm = record.canonical_model
    const f = cm.fields
    const rk = { ...cm.resolution_keys }

    // Derive domain from website / email fields if not already present
    if (!rk["domain"]) {
      const website = String(f["website"] ?? f["domain"] ?? "")
      const d = extractDomain(website)
      if (d) rk["domain"] = d
    }
    if (!rk["email_domain"]) {
      const email = String(f["email"] ?? f["billing_email"] ?? "")
      const d = extractDomain(email)
      if (d) rk["email_domain"] = d
    }

    // The canonical source key ties integration provider to external id
    const provider = String(f["provider"] ?? record.source_integration_id)
    const sourceKey = cm.external_id ? `${provider}:${cm.external_id}` : undefined

    return { resolutionKeys: rk, sourceKey }
  }

  // -- Diagnostics -----------------------------------------------------------

  sourceIndexSize(): number {
    return this.sourceIndex.size
  }
}
