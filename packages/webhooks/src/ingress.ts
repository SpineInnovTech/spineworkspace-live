/**
 * The ingress orchestrator.
 *
 * One function, one order of operations, for every inbound path:
 *
 *   authorize → claim → parse → hand off → record outcome
 *
 * Each step is deliberately fail-closed. A source that cannot prove itself is
 * rejected before anything is persisted. A payload that cannot be parsed is
 * quarantined with provenance rather than dropped. A handoff that cannot be
 * confirmed is reported as `unknown`, never as success.
 */

import type {
  DeliveryRecord,
  IngressEnvelope,
  IngressOutcome,
  IngressQuarantineEntry,
  IngressRequest,
  IngressSourceDescriptor,
  IngressSourceKind,
  PipelineHandoff,
  SourceAuthorizationDecision,
} from "./contracts";
import { deriveDeliveryKey, digestPayload, sha256Hex } from "./delivery-key";
import type { DeliveryLedger } from "./idempotency-ledger";
import type { QuarantineSink } from "./quarantine";
import type { CheckpointStore } from "./checkpoint";
import { authorizeSource } from "./source-authorization";

export interface IngressDeps {
  ledger: DeliveryLedger;
  quarantine: QuarantineSink;
  checkpoints: CheckpointStore;
  /** Resolve the configured descriptor for a source. Absent means "not registered". */
  resolveSource: (
    provider: string,
    sourceKind: IngressSourceKind
  ) => IngressSourceDescriptor | undefined;
  /** Resolve a secret by configuration reference. Never a literal. */
  resolveSecret: (ref: string) => Promise<string | undefined>;
  /** Hand the normalized record to the canonical writer's queue. Throws on failure. */
  enqueue: (handoff: PipelineHandoff) => Promise<void>;
  environment: string;
  now?: () => string;
  newId?: () => string;
}

const SOURCE_TYPE_BY_KIND: Record<IngressSourceKind, PipelineHandoff["source_type"]> = {
  webhook: "webhook",
  connector_sync: "connector_sync",
  host_push: "host_push",
  loader: "loader_delta",
};

/**
 * Build the canonical handoff.
 *
 * Deterministic by construction: it reads only the envelope and the parsed body,
 * so re-driving the same envelope reproduces the same message byte for byte.
 * That is the property a checkpoint replay relies on.
 */
export function buildHandoff(
  envelope: IngressEnvelope,
  parsed: Record<string, unknown>,
  deliveryKey: string,
  payloadDigest: string
): PipelineHandoff {
  return {
    message_version: 1,
    stage: "analyze",
    source: envelope.provider,
    source_type: SOURCE_TYPE_BY_KIND[envelope.source_kind],
    tenant_id: String(envelope.tenant_id ?? ""),
    payload: {
      ...parsed,
      _webhook_event_type: envelope.event_type,
    },
    metadata: {
      trace_id: envelope.trace_id,
      attempt: 0,
      received_at: envelope.received_at,
      delivery_key: deliveryKey,
      payload_digest: payloadDigest,
      ...(envelope.replay ? { replay: envelope.replay } : {}),
    },
  };
}

export async function digestHandoff(handoff: PipelineHandoff): Promise<string> {
  return sha256Hex(JSON.stringify(handoff));
}

function baseOutcome(
  envelope: IngressEnvelope,
  deliveryKey: string
): Omit<IngressOutcome, "disposition" | "http_status"> {
  return {
    delivery_key: deliveryKey,
    trace_id: envelope.trace_id,
    provider: envelope.provider,
    source_kind: envelope.source_kind,
    tenant_id: envelope.tenant_id ?? undefined,
    accepted: 0,
    duplicates: 0,
    quarantined: 0,
    rejected: 0,
    handoff_confirmed: false,
    ...(envelope.replay ? { replay: envelope.replay } : {}),
  };
}

/**
 * Authorize an HTTP request once, before it is split into per-event envelopes.
 * A provider signs the whole body, so this is the only place the signature can
 * be checked for a batched delivery.
 */
export async function authorizeRequest(
  request: { envelope: IngressEnvelope; method: string; url: string },
  deps: IngressDeps
): Promise<SourceAuthorizationDecision> {
  return authorizeSource({
    descriptor: deps.resolveSource(request.envelope.provider, request.envelope.source_kind),
    raw_body: request.envelope.raw_body,
    headers: request.envelope.headers,
    method: request.method,
    url: request.url,
    environment: deps.environment,
    resolveSecret: deps.resolveSecret,
  });
}

export async function ingest(
  request: IngressRequest,
  deps: IngressDeps
): Promise<IngressOutcome> {
  const { envelope } = request;
  const now = deps.now ?? (() => new Date().toISOString());
  const newId = deps.newId ?? (() => crypto.randomUUID());

  const payloadDigest = await digestPayload(envelope.raw_body);
  const deliveryKey = deriveDeliveryKey({
    source_kind: envelope.source_kind,
    provider: envelope.provider,
    delivery_id: envelope.delivery_id,
    payload_digest: payloadDigest,
  });
  const base = baseOutcome(envelope, deliveryKey);

  const provenance = {
    source_kind: envelope.source_kind,
    provider: envelope.provider,
    delivery_id: envelope.delivery_id ?? undefined,
    payload_digest: payloadDigest,
    trace_id: envelope.trace_id,
    received_at: envelope.received_at,
    remote_ip: request.remote_ip,
    user_agent: envelope.headers["user-agent"],
    content_type: envelope.headers["content-type"],
    ...(envelope.replay ? { replay: envelope.replay } : {}),
  };

  const quarantine = async (
    reasonCode: IngressQuarantineEntry["reason_code"],
    reasonDetail: string
  ): Promise<void> => {
    try {
      await deps.quarantine.record({
        id: newId(),
        delivery_key: deliveryKey,
        tenant_id: envelope.tenant_id ?? undefined,
        provider: envelope.provider,
        source_kind: envelope.source_kind,
        reason_code: reasonCode,
        reason_detail: reasonDetail,
        raw_body: envelope.raw_body,
        headers: envelope.headers,
        provenance,
        created_at: now(),
      });
    } catch (error) {
      console.error("[ingress] quarantine write failed", {
        delivery_key: deliveryKey,
        reason_code: reasonCode,
        error: error instanceof Error ? error.message : String(error),
      });
    }
  };

  // 1. Authorize. Nothing is persisted for an unauthorized source except the
  //    audit row — the payload itself is never stored.
  const decision = request.authorization ?? (await authorizeRequest(request, deps));

  if (!decision.authorized) {
    try {
      await deps.ledger.claim({
        delivery_key: deliveryKey,
        tenant_id: envelope.tenant_id ?? undefined,
        provider: envelope.provider,
        source_kind: envelope.source_kind,
        delivery_id: envelope.delivery_id ?? undefined,
        payload_digest: payloadDigest,
        trace_id: envelope.trace_id,
        received_at: envelope.received_at,
        status: "rejected",
        attempt: 0,
        outcome: "rejected",
        outcome_detail: decision.reason_code,
        updated_at: now(),
      });
    } catch (error) {
      console.error("[ingress] rejection audit write failed", {
        delivery_key: deliveryKey,
        error: error instanceof Error ? error.message : String(error),
      });
    }
    return {
      ...base,
      disposition: "rejected",
      rejected: 1,
      reason_code: decision.reason_code,
      reason_detail: decision.reason_detail,
      http_status: 401,
    };
  }

  // 2. Claim. A single atomic insert decides who owns this delivery.
  const record: DeliveryRecord = {
    delivery_key: deliveryKey,
    tenant_id: envelope.tenant_id ?? undefined,
    provider: envelope.provider,
    source_kind: envelope.source_kind,
    delivery_id: envelope.delivery_id ?? undefined,
    payload_digest: payloadDigest,
    trace_id: envelope.trace_id,
    received_at: envelope.received_at,
    status: "claimed",
    attempt: 0,
    envelope,
    updated_at: now(),
  };

  const claim = await deps.ledger.claim(record);
  if (!claim.claimed) {
    const existing = claim.existing;
    const wasQuarantined = existing?.outcome === "quarantined";
    return {
      ...base,
      disposition: wasQuarantined ? "quarantined" : "duplicate",
      duplicates: wasQuarantined ? 0 : 1,
      quarantined: wasQuarantined ? 1 : 0,
      handoff_confirmed: existing?.status === "enqueued",
      reason_code: wasQuarantined ? "malformed_payload" : "duplicate_delivery",
      reason_detail: wasQuarantined
        ? existing?.outcome_detail
        : "This delivery was already ingested; no second record was created.",
      http_status: 200,
    };
  }

  // 3. Parse. A body we cannot read is retained, not discarded.
  let parsed: unknown;
  try {
    parsed = JSON.parse(envelope.raw_body);
  } catch (error) {
    const detail = error instanceof Error ? error.message : "unparseable body";
    await quarantine("malformed_payload", detail);
    await deps.ledger.complete(deliveryKey, {
      status: "quarantined",
      outcome: "quarantined",
      outcome_detail: detail,
      updated_at: now(),
    });
    return {
      ...base,
      disposition: "quarantined",
      quarantined: 1,
      reason_code: "malformed_payload",
      reason_detail: detail,
      http_status: 400,
    };
  }

  if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) {
    const detail = "Payload must be a JSON object.";
    await quarantine("payload_not_object", detail);
    await deps.ledger.complete(deliveryKey, {
      status: "quarantined",
      outcome: "quarantined",
      outcome_detail: detail,
      updated_at: now(),
    });
    return {
      ...base,
      disposition: "quarantined",
      quarantined: 1,
      reason_code: "payload_not_object",
      reason_detail: detail,
      http_status: 400,
    };
  }

  // 4. Tenant scope. An unattributable record cannot be written to anyone's Spine.
  if (!envelope.tenant_id) {
    const detail = "No tenant could be resolved for this delivery.";
    await quarantine("tenant_unresolved", detail);
    await deps.ledger.complete(deliveryKey, {
      status: "quarantined",
      outcome: "quarantined",
      outcome_detail: detail,
      updated_at: now(),
    });
    return {
      ...base,
      disposition: "quarantined",
      quarantined: 1,
      reason_code: "tenant_unresolved",
      reason_detail: detail,
      http_status: 422,
    };
  }

  // 5. Hand off. If the queue does not confirm, the claim is released so the
  //    provider's retry can re-claim, and the caller is told the truth.
  const handoff = buildHandoff(
    envelope,
    parsed as Record<string, unknown>,
    deliveryKey,
    payloadDigest
  );
  const handoffDigest = await digestHandoff(handoff);

  try {
    await deps.enqueue(handoff);
  } catch (error) {
    const detail = error instanceof Error ? error.message : "enqueue failed";
    await deps.ledger.release(deliveryKey);
    console.error("[ingress] handoff unconfirmed", {
      delivery_key: deliveryKey,
      provider: envelope.provider,
      error: detail,
    });
    return {
      ...base,
      disposition: "unknown",
      reason_code: "handoff_unconfirmed",
      reason_detail: detail,
      http_status: 503,
    };
  }

  await deps.ledger.complete(deliveryKey, {
    status: "enqueued",
    outcome: "accepted",
    handoff_digest: handoffDigest,
    updated_at: now(),
  });

  return {
    ...base,
    disposition: "accepted",
    accepted: 1,
    handoff_confirmed: true,
    http_status: 202,
  };
}

/**
 * Fold per-event outcomes into one response for a batched provider delivery.
 * A batch where some events were quarantined is `partial`, not `accepted`.
 */
export function summarizeOutcomes(outcomes: IngressOutcome[]): IngressOutcome {
  if (outcomes.length === 0) {
    throw new Error("summarizeOutcomes requires at least one outcome");
  }
  if (outcomes.length === 1) return outcomes[0];

  const first = outcomes[0];
  const accepted = outcomes.filter((o) => o.disposition === "accepted").length;
  const duplicates = outcomes.filter((o) => o.disposition === "duplicate").length;
  const quarantined = outcomes.filter((o) => o.disposition === "quarantined").length;
  const rejected = outcomes.filter((o) => o.disposition === "rejected").length;
  const unknown = outcomes.filter((o) => o.disposition === "unknown").length;

  let disposition: IngressOutcome["disposition"];
  if (rejected === outcomes.length) disposition = "rejected";
  else if (unknown > 0) disposition = "unknown";
  else if (accepted === outcomes.length) disposition = "accepted";
  else if (duplicates === outcomes.length) disposition = "duplicate";
  else if (accepted === 0 && quarantined === outcomes.length) disposition = "quarantined";
  else disposition = "partial";

  const httpStatus =
    disposition === "rejected"
      ? 401
      : disposition === "unknown"
        ? 503
        : disposition === "quarantined"
          ? 400
          : 202;

  return {
    ...first,
    disposition,
    accepted,
    duplicates,
    quarantined,
    rejected,
    handoff_confirmed: outcomes.every((o) => o.handoff_confirmed),
    reason_code: outcomes.find((o) => o.reason_code)?.reason_code,
    reason_detail: outcomes.find((o) => o.reason_detail)?.reason_detail,
    http_status: httpStatus,
  };
}
