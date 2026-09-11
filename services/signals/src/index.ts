/**
 * @integratewise/signals — Signal Event Bus with Event Sourcing
 *
 * Standalone, replayable service that implements observe() + replay() pattern.
 * All platform events flow through signals for:
 * - Real-time subscriptions (observe)
 * - Historical replay (replay)
 * - Pattern matching (rules engine)
 * - Event sourcing (auditability)
 */

import { Router } from "itty-router";
import { SignalHandler } from "./handlers";
import { SignalStore } from "./store";
import { ReplayEngine } from "./replay";

export interface Env {
  SIGNALS_DB: D1Database;
  SIGNAL_QUEUE: Queue<SignalMessage>;
  SIGNALS_ANALYTICS: AnalyticsEngine;
  PIPELINE: Fetcher; // MANDATORY: All canonical signal writes go through Pipeline (Spine Fabric contract)
}

export interface SignalMessage {
  id: string;
  signal_type: string;
  tenant_id: string;
  source_service: string;
  source_id?: string;
  event_name: string;
  event_data: Record<string, any>;
  user_id?: string;
  request_id?: string;
  correlation_id?: string;
  timestamp: number;
  /**
   * G-19: when true (or when `canonical_signal` is supplied), this signal
   * represents a first-class business Signal object and must be persisted as a
   * spine.signal_records row via the Pipeline's SignalCanonicalWriter — not the
   * generic entity_type:"signal" write. Backward compatible: absent → generic.
   */
  canonical?: boolean;
  /**
   * Optional pre-shaped canonical Signal payload (CanonicalSignalRecord). When
   * present it is forwarded to the Pipeline's first-class canonical route.
   */
  canonical_signal?: CanonicalSignalRecordInput;
}

/**
 * Minimal shape of a first-class canonical Signal accepted by the Pipeline's
 * /v1/spine/signal/canonical route. Mirrors the pipeline's CanonicalSignalRecord
 * (only the fields the signals worker forwards). All additive/optional.
 */
export interface CanonicalSignalRecordInput {
  signal_id: string;
  tenant_id?: string;
  workspace_id?: string;
  signal_type: string;
  domain: string;
  entity_type?: string;
  entity_id?: string;
  severity: string;
  priority?: string;
  direction?: string;
  status?: string;
  baseline_value?: number;
  current_value?: number;
  delta?: number;
  delta_percent?: number;
  impact?: Record<string, unknown>;
  affected_entities?: string[];
  evidence?: Array<{ source: string; record_id: string; observed_at: string }>;
  source_kpi_id?: string;
  recommended_work?: Record<string, unknown>;
  source_system?: string;
  source_service?: string;
  source_record_id?: string;
  correlation_id?: string;
  metadata?: Record<string, unknown>;
}

const router = Router<{ Bindings: Env }>();
const handler = new SignalHandler();

// POST /signals — Emit a new signal
// MANDATORY: All canonical signal writes go through Pipeline (Spine Fabric contract)
router.post("/signals", async (request, env) => {
  try {
    const signal = (await request.json()) as SignalMessage;

    // Validate signal
    if (!signal.signal_type || !signal.tenant_id || !signal.event_name) {
      return new Response("Missing required signal fields", { status: 400 });
    }

    // ── FIRST-CLASS CANONICAL SIGNAL PATH (G-19) ──
    // When the caller flags this as a canonical business Signal (or supplies a
    // shaped canonical_signal), persist it as a first-class spine.signal_records
    // row through the Pipeline's SignalCanonicalWriter. Still routes through
    // PIPELINE — the "all canonical writes go through Pipeline" contract holds.
    const isCanonical = signal.canonical === true || !!signal.canonical_signal;
    if (isCanonical) {
      const canonicalSignal: CanonicalSignalRecordInput = signal.canonical_signal ?? {
        signal_id: signal.id,
        tenant_id: signal.tenant_id,
        signal_type: signal.signal_type,
        // event_data may carry canonical fields; fall back to sensible defaults.
        domain: String(signal.event_data?.domain ?? signal.source_service ?? "unknown"),
        entity_type: signal.event_data?.entity_type,
        entity_id: signal.event_data?.entity_id,
        severity: String(signal.event_data?.severity ?? "medium"),
        priority: signal.event_data?.priority,
        direction: signal.event_data?.direction,
        baseline_value: signal.event_data?.baseline_value,
        current_value: signal.event_data?.current_value,
        delta: signal.event_data?.delta,
        delta_percent: signal.event_data?.delta_percent,
        impact: signal.event_data?.impact,
        source_kpi_id: signal.event_data?.source_kpi_id,
        recommended_work: signal.event_data?.recommended_work,
        source_service: signal.source_service,
        source_record_id: signal.source_id,
        correlation_id: signal.correlation_id,
      };
      // Enforce tenant on the payload from the authoritative message field.
      canonicalSignal.tenant_id = signal.tenant_id;

      const canonicalRes = await env.PIPELINE.fetch(
        new Request("http://pipeline/v1/spine/signal/canonical", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-tenant-id": signal.tenant_id,
          },
          body: JSON.stringify({ signal: canonicalSignal }),
        })
      );

      if (!canonicalRes.ok) {
        const err = await canonicalRes.text();
        console.error("[signals] Canonical Pipeline write failed:", err);
        return new Response("Failed to write canonical signal to Spine", { status: 500 });
      }

      await env.SIGNAL_QUEUE.send(signal);

      env.SIGNALS_ANALYTICS.writeDataPoint({
        indexes: [signal.tenant_id, signal.signal_type],
        blobs: [signal.source_service || "unknown"],
        doubles: [1],
      });

      return new Response(JSON.stringify({ success: true, id: signal.id, canonical: true }), {
        status: 201,
        headers: { "Content-Type": "application/json" },
      });
    }

    // MANDATORY: Route through Pipeline for canonical Spine write
    const pipelineRes = await env.PIPELINE.fetch(
      new Request("http://pipeline/v1/spine/signal", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-tenant-id": signal.tenant_id,
        },
        body: JSON.stringify({
          tenant_id: signal.tenant_id,
          entities: [
            {
              entity_type: "signal",
              name: `${signal.signal_type}:${signal.event_name}`,
              source: signal.source_service,
              source_id: signal.source_id,
              data: {
                signal_id: signal.id,
                signal_type: signal.signal_type,
                event_name: signal.event_name,
                event_data: signal.event_data,
                user_id: signal.user_id,
                request_id: signal.request_id,
                correlation_id: signal.correlation_id,
              },
            },
          ],
        }),
      })
    );

    if (!pipelineRes.ok) {
      const err = await pipelineRes.text();
      console.error("[signals] Pipeline write failed:", err);
      return new Response("Failed to write signal to Spine", { status: 500 });
    }

    // Queue for subscriber delivery (operational transport, not canonical truth)
    await env.SIGNAL_QUEUE.send(signal);

    // Track in analytics
    env.SIGNALS_ANALYTICS.writeDataPoint({
      indexes: [signal.tenant_id, signal.signal_type],
      blobs: [signal.source_service || "unknown"],
      doubles: [1],
    });

    return new Response(JSON.stringify({ success: true, id: signal.id }), {
      status: 201,
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("[signals] Emit error:", err);
    return new Response("Failed to emit signal", { status: 500 });
  }
});

// GET /signals/:id — Get signal by ID
router.get("/signals/:id", async (request, env) => {
  try {
    const { id } = request.params;
    const store = new SignalStore(env.SIGNALS_DB);
    const signal = await store.get(id);

    if (!signal) {
      return new Response("Signal not found", { status: 404 });
    }

    return new Response(JSON.stringify(signal), {
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("[signals] Get error:", err);
    return new Response("Failed to get signal", { status: 500 });
  }
});

// POST /signals/subscribe — Subscribe to signals
router.post("/signals/subscribe", async (request, env) => {
  try {
    const subscription = (await request.json()) as {
      tenant_id: string;
      service: string;
      signal_type: string;
      handler_url: string;
      filter?: Record<string, any>;
    };

    const store = new SignalStore(env.SIGNALS_DB);
    const sub = await store.subscribe(subscription);

    return new Response(JSON.stringify(sub), {
      status: 201,
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("[signals] Subscribe error:", err);
    return new Response("Failed to subscribe", { status: 500 });
  }
});

// POST /signals/replay — Replay historical signals
router.post("/signals/replay", async (request, env) => {
  try {
    const params = (await request.json()) as {
      tenant_id: string;
      signal_type?: string;
      start_time?: number;
      end_time?: number;
      filter?: Record<string, any>;
    };

    const replay = new ReplayEngine(env.SIGNALS_DB, env.SIGNAL_QUEUE);
    const batch = await replay.createBatch(params);

    return new Response(JSON.stringify(batch), {
      status: 201,
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("[signals] Replay error:", err);
    return new Response("Failed to create replay batch", { status: 500 });
  }
});

// GET /signals/replay/:id — Get replay batch status
router.get("/signals/replay/:id", async (request, env) => {
  try {
    const { id } = request.params;
    const replay = new ReplayEngine(env.SIGNALS_DB, env.SIGNAL_QUEUE);
    const batch = await replay.getStatus(id);

    if (!batch) {
      return new Response("Replay batch not found", { status: 404 });
    }

    return new Response(JSON.stringify(batch), {
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("[signals] Get replay error:", err);
    return new Response("Failed to get replay status", { status: 500 });
  }
});

// GET /signals/list — List signals with filters
router.get("/signals/list", async (request, env) => {
  try {
    const url = new URL(request.url);
    const tenantId = url.searchParams.get("tenant_id");
    const signalType = url.searchParams.get("signal_type");
    const limit = parseInt(url.searchParams.get("limit") || "100");
    const offset = parseInt(url.searchParams.get("offset") || "0");

    if (!tenantId) {
      return new Response("tenant_id required", { status: 400 });
    }

    const store = new SignalStore(env.SIGNALS_DB);
    const signals = await store.list({
      tenantId,
      signalType,
      limit,
      offset,
    });

    return new Response(JSON.stringify(signals), {
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("[signals] List error:", err);
    return new Response("Failed to list signals", { status: 500 });
  }
});

// Health check
router.get("/health", () => {
  return new Response(JSON.stringify({ status: "ok" }), {
    headers: { "Content-Type": "application/json" },
  });
});

// Queue handler for processing subscriptions
export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext) {
    return router.handle(request, env);
  },

  async queue(batch: MessageBatch<SignalMessage>, env: Env, ctx: ExecutionContext) {
    const store = new SignalStore(env.SIGNALS_DB);

    for (const message of batch.messages) {
      try {
        await handler.processSignal(message.body, env);
        message.ack();
      } catch (err) {
        console.error("[signals] Queue handler error:", err);
        message.retry();
      }
    }
  },
};
