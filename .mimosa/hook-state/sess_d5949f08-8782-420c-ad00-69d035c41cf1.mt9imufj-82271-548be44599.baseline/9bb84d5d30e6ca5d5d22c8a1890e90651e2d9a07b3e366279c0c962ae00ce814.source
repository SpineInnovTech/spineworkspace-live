/**
 * Capability Execution Boundary — commits truth to the Spine.
 *
 * This is the EXECUTION LAYER between Capability (what can be done) and
 * Projection (what the UI consumes). It owns the write path:
 *   Approved Plan → Provider Execution → Spine Write → Timeline → Signal → Projection Refresh
 *
 * Communication hierarchy (frozen in CANONICAL_ARCHITECTURE_V4.md):
 *   1. In-process function call (this module)
 *   2. Repository D1/KV/R2/DO
 *   3. Service binding (same-account Worker)
 *   4. Cloudflare Queue (async)
 *   5. External HTTP (browser boundary / SaaS only)
 *
 * NO direct HTTP between Gateway/Spine/Pipeline within the same account.
 */
import type { D1Database } from "@cloudflare/workers-types";
import type { Env } from "../index";

export interface ExecutionResult {
  success: boolean;
  spineEntityId?: string;
  spineEntityType?: string;
  providerResult?: Record<string, unknown>;
  signalEmitted?: boolean;
  error?: string;
}

export interface CapabilityExecutionPlan {
  capabilityId: string;
  provider: string;
  providerConfigKey: string;
  connectionId: string;
  request: {
    method: string;
    endpoint: string;
    data: Record<string, unknown>;
  };
  review: Record<string, unknown>;
  activeContext: {
    contextId: string;
    entityType: string;
    entityId: string;
  };
}

/**
 * Executes an approved capability plan and writes the result to the Spine.
 * Returns the Spine entity ID/type for projection refresh and signal emission.
 */
export async function executeApprovedPlan(
  db: D1Database,
  env: Env,
  plan: CapabilityExecutionPlan,
  actor: { tenantId: string; userId: string }
): Promise<ExecutionResult> {
  const secret = await readSecret(env.NANGO_SECRET_KEY);
  if (!secret) {
    return { success: false, error: "provider_runtime_unavailable" };
  }

  // 1. Execute via provider adapter (Nango)
  const { createNangoClient } = await import("../lib/nango-client");
  const nango = createNangoClient(secret);
  const providerResult = await nango.proxy(
    plan.request.method as any,
    plan.providerConfigKey,
    plan.connectionId,
    plan.request.endpoint,
    plan.request.data
  );

  // 2. Map provider result to Spine entity
  const spineEntity = mapProviderResultToSpine(
    plan.capabilityId,
    plan.provider,
    plan.review,
    providerResult,
    plan.activeContext.entityType,
    plan.activeContext.entityId
  );

  // 3. Write to Spine (D1 direct - this IS the Spine write bus)
  const spineEntityId = await writeSpineEntity(db, actor.tenantId, spineEntity);

  // 4. Emit timeline event (audit + signal source)
  await emitTimelineEvent(db, actor.tenantId, {
    entityId: spineEntityId,
    entityType: spineEntity.type,
    action: `capability.${plan.capabilityId}.executed`,
    actorId: actor.userId,
    provider: plan.provider,
    metadata: {
      planCapabilityId: plan.capabilityId,
      providerResult: resultReference(plan.capabilityId, providerResult),
    },
    createdAt: new Date().toISOString(),
  });

  // 5. Emit signal for projection refresh (async via Queue in production)
  await emitRefreshSignal(env, actor.tenantId, {
    type: "spine_entity_updated",
    entityId: spineEntityId,
    entityType: spineEntity.type,
    capabilityId: plan.capabilityId,
    provider: plan.provider,
  });

  return {
    success: true,
    spineEntityId,
    spineEntityType: spineEntity.type,
    providerResult,
    signalEmitted: true,
  };
}

interface SpineEntity {
  type: string;
  sourceId: string;
  source: string;
  title: string;
  data: Record<string, unknown>;
  status: string;
  lastSyncedAt: string;
}

function mapProviderResultToSpine(
  capabilityId: string,
  provider: string,
  review: Record<string, unknown>,
  providerResult: unknown,
  entityType: string,
  entityId: string
): SpineEntity {
  const record =
    providerResult && typeof providerResult === "object"
      ? (providerResult as Record<string, unknown>)
      : {};

  // Map capability-specific results to canonical Spine entity
  switch (capabilityId) {
    case "salesforce.account.update":
      return {
        type: "account",
        sourceId: entityId,
        source: "salesforce",
        title: (record.Name as string) || (review.name as string) || "Updated Account",
        data: {
          name: record.Name || review.name,
          salesforceId: entityId,
          updatedAt: new Date().toISOString(),
          ...record,
        },
        status: "active",
        lastSyncedAt: new Date().toISOString(),
      };

    case "slack.message.send":
      return {
        type: "engagement",
        sourceId: (record.ts as string) || crypto.randomUUID(),
        source: "slack",
        title: `Slack message sent: ${(review.text as string)?.slice(0, 80) || "message"}`,
        data: {
          channel: review.channel,
          text: review.text,
          slackTs: record.ts,
          threadTs: record.thread_ts,
          sentAt: new Date().toISOString(),
        },
        status: "sent",
        lastSyncedAt: new Date().toISOString(),
      };

    case "gmail.message.send":
      return {
        type: "engagement",
        sourceId: (record.id as string) || crypto.randomUUID(),
        source: "gmail",
        title: `Gmail sent: ${(review.to as string) || "message"}`,
        data: {
          to: review.to,
          subject: review.subject,
          threadId: record.threadId,
          messageId: record.id,
          sentAt: new Date().toISOString(),
        },
        status: "sent",
        lastSyncedAt: new Date().toISOString(),
      };

    case "google-calendar.event.create":
      return {
        type: "event",
        sourceId: (record.id as string) || crypto.randomUUID(),
        source: "google-calendar",
        title: (review.summary as string) || "Calendar Event",
        data: {
          summary: review.summary,
          start: review.start,
          end: review.end,
          attendees: review.attendees,
          calendarLink: record.htmlLink,
          createdAt: new Date().toISOString(),
        },
        status: "confirmed",
        lastSyncedAt: new Date().toISOString(),
      };

    case "jira.issue.create":
      return {
        type: "task",
        sourceId: (record.key as string) || crypto.randomUUID(),
        source: "jira",
        title: (review.summary as string) || "Jira Issue",
        data: {
          summary: review.summary,
          description: review.description,
          issueKey: record.key,
          issueId: record.id,
          project: review.project,
          issueType: review.issueType,
          createdAt: new Date().toISOString(),
        },
        status: "open",
        lastSyncedAt: new Date().toISOString(),
      };

    default:
      // Generic fallback
      return {
        type: entityType || "document",
        sourceId: entityId || crypto.randomUUID(),
        source: provider,
        title: `Capability executed: ${capabilityId}`,
        data: {
          capabilityId,
          provider,
          review,
          providerResult: record,
          executedAt: new Date().toISOString(),
        },
        status: "completed",
        lastSyncedAt: new Date().toISOString(),
      };
  }
}

async function writeSpineEntity(
  db: D1Database,
  tenantId: string,
  entity: SpineEntity
): Promise<string> {
  const spineEntityId = entity.sourceId;

  // Determine which Spine partition table based on entity type
  const partitionTable = getSpinePartition(entity.type);

  await db
    .prepare(
      `INSERT INTO ${partitionTable}
         (tenant_id, id, source_id, source, title, data, status, last_synced_at, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(tenant_id, id) DO UPDATE SET
         source_id = excluded.source_id,
         source = excluded.source,
         title = excluded.title,
         data = excluded.data,
         status = excluded.status,
         last_synced_at = excluded.last_synced_at,
         updated_at = excluded.updated_at`
    )
    .bind(
      tenantId,
      spineEntityId,
      entity.sourceId,
      entity.source,
      entity.title,
      JSON.stringify(entity.data),
      entity.status,
      entity.lastSyncedAt,
      new Date().toISOString(),
      new Date().toISOString()
    )
    .run();

  return spineEntityId;
}

function getSpinePartition(entityType: string): string {
  const partitionMap: Record<string, string> = {
    account: "build_data",
    person: "build_data",
    deal: "grow_data",
    engagement: "run_data",
    task: "run_data",
    signal: "decide_data",
    event: "cross_data",
    document: "cross_data",
    vendor: "build_data",
    contract: "grow_data",
    ticket: "run_data",
    incident: "run_data",
    project: "grow_data",
    campaign: "grow_data",
    invoice: "run_data",
  };
  return partitionMap[entityType] || "cross_data";
}

async function emitTimelineEvent(
  db: D1Database,
  tenantId: string,
  event: {
    entityId: string;
    entityType: string;
    action: string;
    actorId: string;
    provider: string;
    metadata: Record<string, unknown>;
    createdAt: string;
  }
): Promise<void> {
  await db
    .prepare(
      `INSERT INTO timeline_events
         (tenant_id, entity_id, entity_type, action, actor_id, provider, metadata, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .bind(
      tenantId,
      event.entityId,
      event.entityType,
      event.action,
      event.actorId,
      event.provider,
      JSON.stringify(event.metadata),
      event.createdAt
    )
    .run();
}

async function emitRefreshSignal(
  env: Env,
  tenantId: string,
  signal: {
    type: string;
    entityId: string;
    entityType: string;
    capabilityId: string;
    provider: string;
  }
): Promise<void> {
  // In production: publish to Cloudflare Queue for async projection refresh
  // For now: fire-and-forget to Intelligence service (service binding)
  if (env.INTELLIGENCE) {
    try {
      await env.INTELLIGENCE.fetch("http://internal/v1/signals/emit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-tenant-id": tenantId,
          "x-correlation-id": crypto.randomUUID(),
        },
        body: JSON.stringify(signal),
      });
    } catch {
      // Best-effort; projection will refresh on next poll
    }
  }
}

export function resultReference(
  capabilityId: string,
  providerResult: unknown
): Record<string, unknown> {
  const record =
    providerResult && typeof providerResult === "object"
      ? (providerResult as Record<string, unknown>)
      : {};

  switch (capabilityId) {
    case "slack.message.send":
      return { channel: record.channel, timestamp: record.ts };
    case "gmail.message.send":
      return { messageId: record.id, threadId: record.threadId };
    case "google-calendar.event.create":
      return { eventId: record.id, htmlLink: record.htmlLink };
    case "jira.issue.create":
      return { issueId: record.id, issueKey: record.key };
    default:
      return {};
  }
}

/** Minimal secret reader for Nango key (avoids circular import) */
async function readSecret(
  secret: string | { get(): Promise<string> } | undefined
): Promise<string | null> {
  if (!secret) return null;
  if (typeof secret === "string") return secret;
  try {
    return await secret.get();
  } catch {
    return null;
  }
}
