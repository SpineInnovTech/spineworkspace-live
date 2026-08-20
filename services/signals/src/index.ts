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
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  SIGNAL_QUEUE: Queue<SignalMessage>;
  // Analytics Engine binding — type varies by wrangler version
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  SIGNALS_ANALYTICS: any;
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
}

const router = Router<Request & { params: Record<string, string> }>();
const handler = new SignalHandler();

// POST /signals — Emit a new signal
router.post("/signals", async (request, env) => {
  try {
    const signal = (await request.json()) as SignalMessage;
    const store = new SignalStore(env.SIGNALS_DB);

    // Validate signal
    if (!signal.signal_type || !signal.tenant_id || !signal.event_name) {
      return new Response("Missing required signal fields", { status: 400 });
    }

    // Store signal
    const stored = await store.emit(signal);

    // Queue for subscribers
    await env.SIGNAL_QUEUE.send(signal);

    // Track in analytics
    env.SIGNALS_ANALYTICS.writeDataPoint({
      indexes: [signal.tenant_id, signal.signal_type],
      blobs: [signal.source_service || "unknown"],
      doubles: [1],
    });

    return new Response(JSON.stringify(stored), {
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
    const signalTypeRaw = url.searchParams.get("signal_type");
    const signalType = signalTypeRaw ?? undefined;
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
  async fetch(request: Request, env: Env, _ctx: ExecutionContext) {
    return router.handle(request, env);
  },

  async queue(batch: MessageBatch<SignalMessage>, env: Env, _ctx: ExecutionContext) {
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
