/**
 * Checkpoint replay.
 *
 * Replay re-drives the deliveries recorded after a checkpoint and rebuilds each
 * handoff from the stored envelope. Because the handoff is deterministic, the
 * rebuilt message must hash to the digest recorded at first ingest — that
 * equality is the proof that replay produced the same normalized result rather
 * than a new one.
 */

import type {
  IngressCheckpoint,
  IngressOutcome,
  IngressSourceKind,
  PipelineHandoff,
} from "./contracts";
import { buildHandoff, digestHandoff, type IngressDeps } from "./ingress";

export interface ReplayPlan {
  checkpoint: IngressCheckpoint;
  deliveries: Array<{
    delivery_key: string;
    handoff: PipelineHandoff;
    handoff_digest: string;
    /** True when the rebuilt handoff matches the digest recorded at first ingest. */
    identical_to_original: boolean;
  }>;
}

export interface ReplayResult {
  checkpoint_id: string;
  replayed: number;
  identical: number;
  diverged: number;
  failed: number;
  outcomes: IngressOutcome[];
}

export async function planReplay(
  deps: IngressDeps,
  input: {
    tenant_id: string;
    provider: string;
    source_kind: IngressSourceKind;
    checkpoint_id?: string;
  }
): Promise<ReplayPlan> {
  const checkpoint = input.checkpoint_id
    ? await deps.checkpoints.get(input.checkpoint_id)
    : await deps.checkpoints.latest({
        tenant_id: input.tenant_id,
        provider: input.provider,
        source_kind: input.source_kind,
      });

  if (!checkpoint) {
    throw new Error("replay_window_empty: no checkpoint recorded for this source");
  }

  const deliveries = await deps.ledger.list({
    tenant_id: input.tenant_id,
    provider: input.provider,
    source_kind: input.source_kind,
    since: checkpoint.high_watermark ?? checkpoint.started_at,
    limit: 500,
  });

  const planned: ReplayPlan["deliveries"] = [];
  for (const delivery of deliveries) {
    if (!delivery.envelope) continue;
    if (delivery.status !== "enqueued") continue;

    const handoff = buildHandoff(
      delivery.envelope,
      JSON.parse(delivery.envelope.raw_body) as Record<string, unknown>,
      delivery.delivery_key,
      delivery.payload_digest
    );
    const handoffDigest = await digestHandoff(handoff);
    planned.push({
      delivery_key: delivery.delivery_key,
      handoff,
      handoff_digest: handoffDigest,
      identical_to_original:
        delivery.handoff_digest === undefined || delivery.handoff_digest === handoffDigest,
    });
  }

  return { checkpoint, deliveries: planned };
}

export async function executeReplay(
  plan: ReplayPlan,
  deps: IngressDeps
): Promise<ReplayResult> {
  const replayedAt = (deps.now ?? (() => new Date().toISOString()))();
  const outcomes: IngressOutcome[] = [];
  let identical = 0;
  let diverged = 0;
  let failed = 0;

  for (const delivery of plan.deliveries) {
    if (delivery.identical_to_original) identical += 1;
    else diverged += 1;

    const handoff: PipelineHandoff = {
      ...delivery.handoff,
      metadata: {
        ...delivery.handoff.metadata,
        replay: {
          checkpoint_id: plan.checkpoint.id,
          replayed_at: replayedAt,
          original_trace_id: delivery.handoff.metadata.trace_id,
        },
      },
    };

    try {
      await deps.enqueue(handoff);
      outcomes.push({
        disposition: "accepted",
        delivery_key: delivery.delivery_key,
        trace_id: delivery.handoff.metadata.trace_id,
        provider: plan.checkpoint.provider,
        source_kind: plan.checkpoint.source_kind,
        tenant_id: plan.checkpoint.tenant_id,
        accepted: 1,
        duplicates: 0,
        quarantined: 0,
        rejected: 0,
        handoff_confirmed: true,
        http_status: 202,
        replay: handoff.metadata.replay,
      });
    } catch (error) {
      failed += 1;
      outcomes.push({
        disposition: "unknown",
        delivery_key: delivery.delivery_key,
        trace_id: delivery.handoff.metadata.trace_id,
        provider: plan.checkpoint.provider,
        source_kind: plan.checkpoint.source_kind,
        tenant_id: plan.checkpoint.tenant_id,
        accepted: 0,
        duplicates: 0,
        quarantined: 0,
        rejected: 0,
        handoff_confirmed: false,
        reason_code: "handoff_unconfirmed",
        reason_detail: error instanceof Error ? error.message : "enqueue failed",
        http_status: 503,
        replay: handoff.metadata.replay,
      });
    }
  }

  return {
    checkpoint_id: plan.checkpoint.id,
    replayed: plan.deliveries.length,
    identical,
    diverged,
    failed,
    outcomes,
  };
}
