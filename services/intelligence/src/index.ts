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
import { createSignalAnalyzer, SignalAnalyzeRequest } from "./signal-analyzer";

type SignalQueueMessage = {
  signal_id?: string;
  spine_id?: string;
  entity_id?: string;
  entity_type?: string;
  workspace_id?: string;
  hydration_bucket?: string;
  priority?: string;
  context?: {
    signals?: unknown[];
    activities?: unknown[];
  };
  payload?: {
    requires_approval?: boolean;
    auto_execute?: boolean;
    ai_analysis?: {
      recommended_action?: string;
      action_proposal_id?: string;
      target_tool?: string;
      confidence?: number;
      reasoning?: string;
      severity?: string;
      category?: string;
      key_indicators?: unknown[];
      requires_approval?: boolean;
      auto_execute?: boolean;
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
  GOVERN?: Fetcher;  // Self-reference for Think → Govern routing
  PIPELINE?: Fetcher; // Act service: re-ingestion to pipeline (KT Note §11)
  D1: D1Database;
  ENABLE_SIGNALS?: string;
  SERVICE_SECRET?: string;
  PYTHON_INTELLIGENCE_URL?: string;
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

          // Call Python Intelligence for B5-B7 signal-ready buckets
          let aiAnalysis = signal?.payload?.ai_analysis;
          if (!aiAnalysis && signal.hydration_bucket && ['B5', 'B6', 'B7'].includes(signal.hydration_bucket)) {
            const signalAnalyzer = createSignalAnalyzer();
            const analyzeRequest: SignalAnalyzeRequest = {
              signal_id: correlationId,
              tenant_id: tenantId,
              entity_type: signal.entity_type || 'unknown',
              entity_id: signal.spine_id || signal.entity_id || '',
              hydration_bucket: signal.hydration_bucket,
              entity_data: cachedEntity || {},
              context: {
                signals: signal.context?.signals || [],
                activities: signal.context?.activities || [],
              },
            };
            
            const analysisResult = signalAnalyzer.analyze(analyzeRequest);
            if (analysisResult) {
              aiAnalysis = {
                recommended_action: analysisResult.recommended_action?.type,
                action_proposal_id: correlationId,
                target_tool: analysisResult.recommended_action ? 'spine' : undefined,
                confidence: analysisResult.analysis.confidence,
                reasoning: analysisResult.analysis.reasoning,
                severity: analysisResult.analysis.severity,
                category: analysisResult.analysis.category,
                key_indicators: analysisResult.analysis.key_indicators,
                requires_approval: analysisResult.requires_approval,
                auto_execute: analysisResult.auto_execute,
              };

              // Store signal in Supabase for dashboard
              await storeSignal(env, {
                id: correlationId,
                tenant_id: tenantId,
                signal_type: analysisResult.analysis.category,
                severity: analysisResult.analysis.severity,
                title: `${analysisResult.analysis.category}: ${signal.entity_type}`,
                description: analysisResult.analysis.reasoning,
                entity_type: signal.entity_type,
                entity_id: signal.spine_id || signal.entity_id,
                confidence: analysisResult.analysis.confidence,
                key_indicators: analysisResult.analysis.key_indicators,
                generated_by: 'typescript_intelligence',
              });
            }
          }

          let requiresApproval = Boolean(aiAnalysis?.requires_approval) || Boolean(signal?.payload?.requires_approval);
          if (!requiresApproval && aiAnalysis?.recommended_action) {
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
                action_type: aiAnalysis.recommended_action,
                priority: signal.priority || "medium",
                parameters: aiAnalysis,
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
                    aiAnalysis?.recommended_action || "ai_recommendation",
                  target_tool: signal.payload?.ai_analysis?.target_tool || "spine",
                  status: "pending_approval",
                  payload: {
                    signal_id: signal.signal_id,
                    spine_id: signal.spine_id,
                    analysis: aiAnalysis,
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
                  analysis: aiAnalysis,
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

          // KT NOTE: auto_execute removed - "No action executes without approval" (Rule 5)
          // Signals must go through Govern → HITL approval before execution
          if (signal?.payload?.ai_analysis?.recommended_action) {
            // Queue to Govern for approval instead of auto-executing
            await env.GOVERN?.fetch("http://internal/v1/propose", {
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
                source: "intelligence_signal",
                requires_approval: true, // KT Note: Always require approval
              }),
            });
            logSignalEvent("act_queued_for_approval", {
              correlation_id: correlationId,
              signal_id: signal.signal_id,
              spine_id: signal.spine_id,
              workspace_id: signal.workspace_id,
              recommended_action: signal.payload.ai_analysis?.recommended_action,
              kt_note: "Auto-execute disabled - requires HITL approval",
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

    if (queueName === "intelligence-events" || queueName === "intelligence.events") {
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

    if (queueName === "ops-dlq" || queueName === "ops.dlq") {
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

// Helper: Store signal in Supabase for dashboard display
async function storeSignal(
  env: Env,
  signal: {
    id: string;
    tenant_id: string;
    signal_type: string;
    severity: string;
    title: string;
    description: string;
    entity_type?: string;
    entity_id?: string;
    confidence?: number;
    key_indicators?: unknown[];
    generated_by: string;
  }
): Promise<void> {
  try {
    await fetch(`${env.SUPABASE_URL}/rest/v1/signals`, {
      method: 'POST',
      headers: {
        apikey: env.SUPABASE_SERVICE_ROLE_KEY,
        Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
        'Content-Type': 'application/json',
        Prefer: 'return=minimal',
      },
      body: JSON.stringify({
        id: signal.id,
        tenant_id: signal.tenant_id,
        signal_type: signal.signal_type,
        severity: signal.severity,
        title: signal.title,
        description: signal.description,
        entity_type: signal.entity_type,
        entity_id: signal.entity_id,
        confidence: signal.confidence,
        key_indicators: signal.key_indicators || [],
        generated_by: signal.generated_by,
        created_at: new Date().toISOString(),
      }),
    });
  } catch (err) {
    // Non-fatal: signal storage failure shouldn't block processing
    console.warn('[Intelligence] Failed to store signal:', err);
  }
}
