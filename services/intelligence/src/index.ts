/**
 * Consolidated Intelligence Worker (v3.6 Architecture)
 * Merges: think + act + govern + agents + cognitive-brain
 *
 * Handles all intelligence-layer responsibilities:
 * - Signal analysis and situation detection (think)
 * - Action execution with governance enforcement (act)
 * - Policy engine and approval workflows (govern)
 * - Agent colony orchestration (agents)
 * - Flow C context-to-truth, brainstorm, cognitive routes (cognitive-brain)
 *
 * Queue consumers: intelligence.events, intelligence.act, ops.dlq
 */
import thinkWorker from "../../think/src/index";
import cognitiveBrain from "../../think/src/cognitive-brain";
import actApp from "../../act/src/index";
import governApp from "../../govern/src/index";
import agentsApp from "../../agents/src/index";

type SignalQueueMessage = {
  signal_id?: string;
  spine_id?: string;
  workspace_id?: string;
  priority?: string;
  payload?: {
    requires_approval?: boolean;
    auto_execute?: boolean;
    ai_analysis?: {
      recommended_action?: string;
      action_proposal_id?: string;
      target_tool?: string;
      [k: string]: unknown;
    };
    [k: string]: unknown;
  };
  [k: string]: unknown;
};

export interface Env {
  SUPABASE_URL: string;
  SUPABASE_SERVICE_ROLE_KEY: string;
  PIPELINE_QUEUE: Queue;
  CONNECTOR: Fetcher;
  WORKFLOW: Fetcher;
  KNOWLEDGE: Fetcher;
  D1: D1Database;
  ENABLE_SIGNALS?: string;
  SERVICE_SECRET?: string;
}

function truthy(value: unknown, fallback = true): boolean {
  if (value === undefined || value === null) return fallback;
  return String(value).toLowerCase() === "true";
}

function logSignalEvent(event: string, details: Record<string, unknown>): void {
  console.log(
    JSON.stringify({
      ts: new Date().toISOString(),
      service: "intelligence",
      event,
      ...details,
    })
  );
}

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);

    // Health check for consolidated worker
    if (url.pathname === "/health") {
      return new Response(
        JSON.stringify({
          status: "ok",
          service: "intelligence",
          components: ["think", "act", "govern", "agents"],
          ts: Date.now(),
        }),
        { headers: { "Content-Type": "application/json" } }
      );
    }

    // Route to sub-service based on URL path
    // Act routes: /act/*, /proposals/*
    if (
      url.pathname === "/act" ||
      url.pathname.startsWith("/act/") ||
      url.pathname === "/proposals" ||
      url.pathname.startsWith("/proposals/")
    ) {
      return actApp.fetch(request, env, ctx);
    }

    // Govern routes: /policies/*, /approve/*, /audit/*, /govern/*
    if (
      url.pathname === "/policies" ||
      url.pathname.startsWith("/policies/") ||
      url.pathname === "/approve" ||
      url.pathname.startsWith("/approve/") ||
      url.pathname === "/audit" ||
      url.pathname.startsWith("/audit/") ||
      url.pathname === "/govern" ||
      url.pathname.startsWith("/govern/")
    ) {
      return governApp.fetch(request, env, ctx);
    }

    // Agent routes: /colony/*, /agents/*
    if (
      url.pathname === "/colony" ||
      url.pathname.startsWith("/colony/") ||
      url.pathname === "/agents" ||
      url.pathname.startsWith("/agents/")
    ) {
      return agentsApp.fetch(request, env, ctx);
    }

    // Cognitive routes: Flow C context-to-truth, brainstorm, decisions, trust, simulation, drift
    if (
      url.pathname.startsWith("/v1/cognitive") ||
      url.pathname === "/v1/brainstorm" ||
      url.pathname.startsWith("/v1/decisions") ||
      url.pathname.startsWith("/v1/trust") ||
      url.pathname.startsWith("/v1/simulation") ||
      url.pathname.startsWith("/v1/drift") ||
      url.pathname.startsWith("/v1/twin") ||
      url.pathname === "/v1/insights" ||
      url.pathname.startsWith("/v1/insights/")
    ) {
      const cogEnv = {
        ...env,
        DB: env.D1,
        SUPABASE_SERVICE_KEY:
          (env as any).SUPABASE_SERVICE_KEY ?? (env as any).SUPABASE_SERVICE_ROLE_KEY,
        THINK: env as any,
        ACT: actApp as any,
        GOVERN: governApp as any,
        ENVIRONMENT: (env as any).ENVIRONMENT ?? "production",
      };
      return cognitiveBrain.fetch(request, cogEnv as any, ctx);
    }

    // Default: think handles signals, intelligence, accelerators
    return thinkWorker.fetch(request, env, ctx);
  },

  async queue(batch: MessageBatch<any>, env: Env): Promise<void> {
    const queueName = batch.queue;

    if (queueName === "signals") {
      if (!truthy(env.ENABLE_SIGNALS, true)) {
        for (const msg of batch.messages) msg.ack();
        return;
      }

      for (const msg of batch.messages) {
        try {
          const signal = msg.body as SignalQueueMessage;
          const correlationId = signal.signal_id || crypto.randomUUID();
          const tenantId = signal.workspace_id || "default";

          const cachedEntity =
            env.D1 && signal.spine_id
              ? await env.D1.prepare("SELECT * FROM entity360_cache WHERE spine_id = ?")
                  .bind(signal.spine_id)
                  .first()
              : null;

          let requiresApproval = Boolean(signal?.payload?.requires_approval);
          if (!requiresApproval && signal?.payload?.ai_analysis?.recommended_action) {
            const checkReq = new Request("http://internal/v1/check", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                "x-tenant-id": tenantId,
                "x-user-id": "system-signal-engine",
                "x-correlation-id": correlationId,
                "x-service-auth": env.SERVICE_SECRET || "internal-default",
              },
              body: JSON.stringify({
                action_type: signal.payload.ai_analysis.recommended_action,
                priority: signal.priority || "medium",
                parameters: signal.payload.ai_analysis,
              }),
            });
            const checkRes = await governApp.fetch(checkReq, env, {} as ExecutionContext);
            const check = checkRes.ok ? ((await checkRes.json()) as any) : null;
            if (!check?.data?.allowed) {
              requiresApproval = true;
            }
          }

          if (requiresApproval) {
            // Write to Supabase actions table (HITL queue source of truth)
            const actionId = crypto.randomUUID();
            try {
              await fetch(`${env.SUPABASE_URL}/rest/v1/actions`, {
                method: "POST",
                headers: {
                  apikey: env.SUPABASE_SERVICE_ROLE_KEY,
                  Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
                  "Content-Type": "application/json",
                  Prefer: "return=minimal",
                },
                body: JSON.stringify({
                  id: actionId,
                  tenant_id: tenantId,
                  action_type:
                    signal.payload?.ai_analysis?.recommended_action || "ai_recommendation",
                  target_tool: signal.payload?.ai_analysis?.target_tool || "spine",
                  status: "pending_approval",
                  payload: {
                    signal_id: signal.signal_id,
                    spine_id: signal.spine_id,
                    analysis: signal.payload?.ai_analysis,
                    entity360: cachedEntity ? { id: cachedEntity.spine_id } : null,
                  },
                }),
              });
            } catch (dbErr: any) {
              console.warn(
                "[Intelligence] Failed to write HITL action to Supabase:",
                dbErr.message
              );
            }

            // Also create in HITL Durable Object for real-time tracking
            await env.WORKFLOW.fetch(
              new Request("http://workflow/hitl/create", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  signal_id: signal.signal_id,
                  spine_id: signal.spine_id,
                  action_id: actionId,
                  analysis: signal.payload?.ai_analysis,
                  workspace_id: signal.workspace_id,
                  entity360: cachedEntity || null,
                }),
              })
            );
            logSignalEvent("hitl_created", {
              correlation_id: correlationId,
              signal_id: signal.signal_id,
              spine_id: signal.spine_id,
              workspace_id: signal.workspace_id,
              action_id: actionId,
            });
            msg.ack();
            continue;
          }

          if (signal?.payload?.auto_execute || signal?.payload?.ai_analysis?.recommended_action) {
            await actApp.fetch(
              new Request("http://act/execute", {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                  "x-tenant-id": tenantId,
                  "x-correlation-id": correlationId,
                },
                body: JSON.stringify({
                  action_proposal_id: signal.payload.ai_analysis?.action_proposal_id,
                  action: signal.payload.ai_analysis?.recommended_action,
                  spine_id: signal.spine_id,
                  params: signal.payload.ai_analysis,
                  entity360: cachedEntity || null,
                }),
              })
            );
            logSignalEvent("act_executed", {
              correlation_id: correlationId,
              signal_id: signal.signal_id,
              spine_id: signal.spine_id,
              workspace_id: signal.workspace_id,
              recommended_action: signal.payload.ai_analysis?.recommended_action,
            });
          }

          msg.ack();
        } catch (err) {
          console.error("[Intelligence:signals] Processing failed:", err);
          msg.retry();
        }
      }
      return;
    }

    if (queueName === "intelligence.events") {
      // Think: process intelligence events from pipeline
      const thinkEnv = {
        ...env,
        DB: env.D1,
        SUPABASE_SERVICE_KEY: (env as any).SUPABASE_SERVICE_KEY ?? env.SUPABASE_SERVICE_ROLE_KEY,
        ENVIRONMENT: (env as any).ENVIRONMENT ?? "production",
      };
      return thinkWorker.queue(batch, thinkEnv as any);
    }

    if (queueName === "intelligence-act" || queueName === "intelligence.act") {
      // Act: process approved actions (HITL path: action_id + approval_token; Think path: action_proposal_id)
      for (const message of batch.messages) {
        try {
          const body = message.body as Record<string, unknown>;
          const headers: Record<string, string> = { "Content-Type": "application/json" };
          if (body?.tenant_id) headers["x-tenant-id"] = String(body.tenant_id);
          const actionRequest = new Request("http://internal/act/execute", {
            method: "POST",
            headers,
            body: JSON.stringify(body),
          });
          await actApp.fetch(actionRequest, env);
          message.ack();
        } catch (err) {
          console.error(`[Intelligence:Act] Action execution failed:`, err);
          message.retry();
        }
      }
      return;
    }

    if (queueName === "ops.dlq") {
      // Govern: process dead letter queue for governance review
      for (const message of batch.messages) {
        try {
          const reviewRequest = new Request("http://internal/govern/dlq-review", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(message.body),
          });
          await governApp.fetch(reviewRequest, env);
          message.ack();
        } catch (err) {
          console.error(`[Intelligence:Govern] DLQ processing failed:`, err);
          message.retry();
        }
      }
      return;
    }

    console.warn(`[Intelligence] Unknown queue: ${queueName}`);
  },
};
