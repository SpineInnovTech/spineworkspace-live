/**
 * Consolidated Pipeline Worker (v3.6 Architecture)
 * Merges: normalizer + spine-v2
 *
 * SECURITY: This is the ONLY service with Spine write credentials.
 * No other worker may write to the Spine SSOT.
 *
 * Handles:
 * - 8-stage pipeline processing (normalizer)
 * - Spine SSOT reads/writes (spine-v2)
 *
 * Queue consumers: pipeline.process, accelerator.trigger
 */
import normalizerWorker from "../../normalizer/src/index";
import spineWorker from "../../spine-v2/src/index";

export interface Env {
  SUPABASE_URL: string;
  SUPABASE_SERVICE_ROLE_KEY: string;
  SPINE: Fetcher;
  PIPELINE_QUEUE: Queue;
  KNOWLEDGE_QUEUE: Queue;
  ACCELERATOR_QUEUE: Queue;
  INTELLIGENCE_QUEUE: Queue;
  DLQ_QUEUE: Queue;
  SIGNAL_QUEUE: Queue;
  CACHE_DB: D1Database;
  /**
   * Normalizer historically expects `env.D1`.
   * In the consolidated pipeline we bind it as `CACHE_DB`, so we alias it at runtime.
   */
  D1?: D1Database;
  CACHE: KVNamespace;
  SIGNAL_CACHE: KVNamespace;
  METRICS: KVNamespace;
  PYTHON_INTELLIGENCE_URL?: string;
  ENABLE_SIGNALS?: string;
  ENABLE_PYTHON_ANALYSIS?: string;
}

export default {
  async fetch(request: Request, env: Env, _ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);

    // Health check for consolidated worker
    if (url.pathname === "/health") {
      return new Response(
        JSON.stringify({
          status: "ok",
          service: "pipeline",
          components: ["normalizer", "spine-v2"],
          ts: Date.now(),
        }),
        { headers: { "Content-Type": "application/json" } }
      );
    }

    // Spine routes: entity reads, dashboard, signals
    if (
      url.pathname === "/api/write" ||
      url.pathname.startsWith("/api/write/") ||
      url.pathname === "/api/entity" ||
      url.pathname.startsWith("/api/entity/") ||
      url.pathname === "/api/signals" ||
      url.pathname.startsWith("/api/signals/") ||
      url.pathname === "/api/dashboard" ||
      url.pathname.startsWith("/api/dashboard/") ||
      url.pathname === "/spine" ||
      url.pathname.startsWith("/spine/")
    ) {
      return spineWorker.fetch(request, env);
    }

    // Default: normalizer handles pipeline status/monitoring
    return normalizerWorker.fetch(request, env);
  },

  async queue(batch: MessageBatch<any>, env: Env): Promise<void> {
    const queueName = (batch as any).queue;

    // Accelerator triggers: compute domain metrics from spine data
    if (queueName === "accelerator-trigger") {
      for (const msg of batch.messages) {
        const body = msg.body as any;
        try {
          // Fetch recent spine data for this tenant
          const spineRes = await spineWorker.fetch(
            new Request(`http://spine/api/entities?limit=100`, {
              headers: { "x-tenant-id": body.tenant_id || "" },
            }),
            env
          );
          const spineData = spineRes.ok ? ((await spineRes.json()) as any) : { entities: [] };
          const entities = spineData.entities || spineData.data || [];

          // Compute accelerator metrics and emit as intelligence signals
          if (entities.length > 0 && env.INTELLIGENCE_QUEUE) {
            await env.INTELLIGENCE_QUEUE.send({
              type: "accelerator_result",
              tenant_id: body.tenant_id,
              entity_count: entities.length,
              computed_at: new Date().toISOString(),
              metrics: {
                total_entities: entities.length,
                by_type: entities.reduce((acc: Record<string, number>, e: any) => {
                  const t = e.entity_type || e.object_type || "unknown";
                  acc[t] = (acc[t] || 0) + 1;
                  return acc;
                }, {}),
              },
              trace_id: body.trace_id,
            });
          }
          msg.ack();
        } catch (err: any) {
          console.error(`[Pipeline:Accelerator] Failed: ${err.message}`);
          msg.retry();
        }
      }
      return;
    }

    // Standard pipeline processing (normalizer)
    const normalizerEnv: Env = {
      ...env,
      D1: env.CACHE_DB,
    };
    return normalizerWorker.queue(batch, normalizerEnv as any);
  },
};
