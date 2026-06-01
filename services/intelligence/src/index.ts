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
import { createSignalAnalyzer, SignalAnalyzeRequest } from "@integratewise/types";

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
  GOVERN?: Fetcher; // Self-reference for Think → Govern routing
  PIPELINE?: Fetcher; // Act service: re-ingestion to pipeline (KT Note §11)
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
    // Act routes: /act/*
    if (
      url.pathname === "/act" ||
      url.pathname.startsWith("/act/")
    ) {
      return actApp.fetch(request, env, ctx);
    }

    // Govern routes: /policies/*, /approve/*, /audit/*, /govern/*, /v1/proposals/*
    if (
      url.pathname === "/policies" ||
      url.pathname.startsWith("/policies/") ||
      url.pathname === "/approve" ||
      url.pathname.startsWith("/approve/") ||
      url.pathname === "/audit" ||
      url.pathname.startsWith("/audit/") ||
      url.pathname === "/govern" ||
      url.pathname.startsWith("/govern/") ||
      url.pathname === "/v1/proposals" ||
      url.pathname.startsWith("/v1/proposals/")
    ) {
      return governApp.fetch(request, env, ctx);
    }

    // Memory routes: /v1/memory/* — edge-fast reads from D1 (personal, conversational, org)
    if (
      url.pathname === "/v1/memory" ||
      url.pathname.startsWith("/v1/memory/")
    ) {
      return handleMemory(request, env);
    }

    // Knowledge routes: /v1/knowledge/* — edge-fast reads from D1 org_memory
    if (
      url.pathname === "/v1/knowledge" ||
      url.pathname.startsWith("/v1/knowledge/")
    ) {
      return handleKnowledge(request, env);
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

          // Run TypeScript-native SignalAnalyzer for B5-B7 signal-ready buckets
          let aiAnalysis = signal?.payload?.ai_analysis;
          if (
            !aiAnalysis &&
            signal.hydration_bucket &&
            ["B5", "B6", "B7"].includes(signal.hydration_bucket)
          ) {
            const signalAnalyzer = createSignalAnalyzer();
            const analyzeRequest: SignalAnalyzeRequest = {
              signal_id: correlationId,
              tenant_id: tenantId,
              entity_type: signal.entity_type || "unknown",
              entity_id: signal.spine_id || signal.entity_id || "",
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
                target_tool: analysisResult.recommended_action ? "spine" : undefined,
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
                generated_by: "typescript_intelligence",
              });
            }
          }

          let requiresApproval =
            Boolean(aiAnalysis?.requires_approval) || Boolean(signal?.payload?.requires_approval);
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
            // Create a governed proposal — the canonical cognition → ops bridge
            // Twin proposes. Triage governs. Human approves. Operator executes. Spine records.
            try {
              const proposalReq = new Request("http://internal/v1/proposals", {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                  "x-tenant-id": tenantId,
                  "x-user-id": "system-twin",
                  "x-correlation-id": correlationId,
                  "x-service-auth": env.SERVICE_SECRET || "internal-default",
                },
                body: JSON.stringify({
                  tenant_id: tenantId,
                  originating_entity_id: signal.spine_id || signal.entity_id || correlationId,
                  originating_entity_type: signal.entity_type || "unknown",
                  originating_signal: {
                    signal_id: signal.signal_id || correlationId,
                    signal_category: aiAnalysis?.category || "other",
                    signal_confidence: aiAnalysis?.confidence || 0,
                    signal_severity: aiAnalysis?.severity || "medium",
                    key_indicators: aiAnalysis?.key_indicators || [],
                    reasoning: aiAnalysis?.reasoning || "",
                  },
                  action_type: aiAnalysis?.recommended_action || "notify",
                  action_target: {
                    entity_id: signal.spine_id || signal.entity_id,
                    entity_type: signal.entity_type,
                    tool: signal.payload?.ai_analysis?.target_tool || "spine",
                  },
                  action_parameters: {
                    signal_id: signal.signal_id,
                    spine_id: signal.spine_id,
                    analysis: aiAnalysis,
                    entity360: cachedEntity ? { id: cachedEntity.spine_id } : null,
                  },
                  action_description:
                    aiAnalysis?.reasoning || "AI-generated recommendation requires review",
                  confidence: aiAnalysis?.confidence || 0,
                  reasoning_summary: aiAnalysis?.reasoning || "",
                  evidence_count: (aiAnalysis?.key_indicators || []).length,
                }),
              });

              const proposalRes = await governApp.fetch(proposalReq, env, {} as ExecutionContext);
              const proposalData = proposalRes.ok ? ((await proposalRes.json()) as any) : null;
              const proposalId = proposalData?.data?.id;

              logSignalEvent("proposal_created", {
                correlation_id: correlationId,
                proposal_id: proposalId,
                signal_id: signal.signal_id,
                spine_id: signal.spine_id,
                workspace_id: signal.workspace_id,
                action_type: aiAnalysis?.recommended_action,
                governance_level: proposalData?.data?.governance_level,
              });

              // Also register in HITL Durable Object for real-time tracking
              await env.WORKFLOW.fetch(
                new Request("http://workflow/hitl/create", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    signal_id: signal.signal_id,
                    spine_id: signal.spine_id,
                    proposal_id: proposalId,
                    analysis: aiAnalysis,
                    workspace_id: signal.workspace_id,
                    entity360: cachedEntity || null,
                  }),
                })
              );
            } catch (proposalErr: any) {
              console.warn(
                "[Intelligence] Failed to create governed proposal:",
                proposalErr.message
              );
            }

            logSignalEvent("hitl_created", {
              correlation_id: correlationId,
              signal_id: signal.signal_id,
              spine_id: signal.spine_id,
              workspace_id: signal.workspace_id,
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
      method: "POST",
      headers: {
        apikey: env.SUPABASE_SERVICE_ROLE_KEY,
        Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
        "Content-Type": "application/json",
        Prefer: "return=minimal",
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
    console.warn("[Intelligence] Failed to store signal:", err);
  }
}

// ============================================================================
// Knowledge Handler — Edge-fast reads from D1 org_memory
// ============================================================================

async function handleKnowledge(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url);
  const tenantId = request.headers.get("x-tenant-id");

  if (!tenantId) {
    return new Response(JSON.stringify({ error: "x-tenant-id required" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  // GET /v1/knowledge/org-memory — list org memory items
  if (url.pathname === "/v1/knowledge/org-memory" && request.method === "GET") {
    const category = url.searchParams.get("category");
    const governanceState = url.searchParams.get("governance_state");
    const limit = Math.min(parseInt(url.searchParams.get("limit") || "50"), 200);
    const offset = parseInt(url.searchParams.get("offset") || "0");

    let query = "SELECT * FROM org_memory WHERE tenant_id = ?";
    const params: string[] = [tenantId];

    if (category) {
      query += " AND category = ?";
      params.push(category);
    }
    if (governanceState) {
      query += " AND governance_state = ?";
      params.push(governanceState);
    }

    query += " ORDER BY updated_at DESC LIMIT ? OFFSET ?";
    params.push(String(limit), String(offset));

    try {
      const result = await env.D1.prepare(query).bind(...params).all();
      return new Response(JSON.stringify({ success: true, data: result.results, count: result.results.length }), {
        headers: { "Content-Type": "application/json" },
      });
    } catch (err: any) {
      return new Response(JSON.stringify({ error: "Query failed", message: err.message }), {
        status: 500,
        headers: { "Content-Type": "application/json" },
      });
    }
  }

  // GET /v1/knowledge/org-memory/stats — board stats
  if (url.pathname === "/v1/knowledge/org-memory/stats" && request.method === "GET") {
    try {
      const result = await env.D1.prepare(
        `SELECT
           category,
           governance_state,
           COUNT(*) as count
         FROM org_memory
         WHERE tenant_id = ?
         GROUP BY category, governance_state`
      ).bind(tenantId).all();

      return new Response(JSON.stringify({ success: true, data: result.results }), {
        headers: { "Content-Type": "application/json" },
      });
    } catch (err: any) {
      return new Response(JSON.stringify({ error: "Stats query failed", message: err.message }), {
        status: 500,
        headers: { "Content-Type": "application/json" },
      });
    }
  }

  // GET /v1/knowledge/signals — active signals
  if (url.pathname === "/v1/knowledge/signals" && request.method === "GET") {
    const severity = url.searchParams.get("severity");
    const limit = Math.min(parseInt(url.searchParams.get("limit") || "50"), 200);

    let query = "SELECT * FROM signals WHERE tenant_id = ?";
    const params: string[] = [tenantId];

    if (severity) {
      query += " AND severity = ?";
      params.push(severity);
    }

    query += " AND processed = 0 ORDER BY created_at DESC LIMIT ?";
    params.push(String(limit));

    try {
      const result = await env.D1.prepare(query).bind(...params).all();
      return new Response(JSON.stringify({ success: true, data: result.results, count: result.results.length }), {
        headers: { "Content-Type": "application/json" },
      });
    } catch (err: any) {
      return new Response(JSON.stringify({ error: "Signals query failed", message: err.message }), {
        status: 500,
        headers: { "Content-Type": "application/json" },
      });
    }
  }

  return new Response(JSON.stringify({ error: "Not found" }), {
    status: 404,
    headers: { "Content-Type": "application/json" },
  });
}

// ============================================================================
// Memory Handler — Edge-fast reads/writes from D1 (personal, conversational, org)
// ============================================================================

async function handleMemory(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url);
  const tenantId = request.headers.get("x-tenant-id");
  const userId = request.headers.get("x-user-id");

  if (!tenantId) {
    return new Response(JSON.stringify({ error: "x-tenant-id required" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  // GET /v1/memory/personal — list personal memory items
  if (url.pathname === "/v1/memory/personal" && request.method === "GET") {
    if (!userId) {
      return new Response(JSON.stringify({ error: "x-user-id required for personal memory" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    const category = url.searchParams.get("category");
    const limit = Math.min(parseInt(url.searchParams.get("limit") || "50"), 200);
    const offset = parseInt(url.searchParams.get("offset") || "0");

    let query = "SELECT * FROM personal_memory WHERE tenant_id = ? AND user_id = ?";
    const params: string[] = [tenantId, userId];

    if (category) {
      query += " AND category = ?";
      params.push(category);
    }

    query += " ORDER BY updated_at DESC LIMIT ? OFFSET ?";
    params.push(String(limit), String(offset));

    try {
      const result = await env.D1.prepare(query).bind(...params).all();
      return new Response(JSON.stringify({ success: true, data: result.results, count: result.results.length }), {
        headers: { "Content-Type": "application/json" },
      });
    } catch (err: any) {
      return new Response(JSON.stringify({ error: "Query failed", message: err.message }), {
        status: 500,
        headers: { "Content-Type": "application/json" },
      });
    }
  }

  // POST /v1/memory/personal — write personal memory item
  if (url.pathname === "/v1/memory/personal" && request.method === "POST") {
    if (!userId) {
      return new Response(JSON.stringify({ error: "x-user-id required for personal memory" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    const body = await request.json().catch(() => ({}));
    const { category, title, content, linked_entity_type, linked_entity_id, tags } = body as any;

    if (!category || !title || !content) {
      return new Response(JSON.stringify({ error: "category, title, content required" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    const id = `pm:${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 8)}`;
    const now = new Date().toISOString();

    try {
      await env.D1.prepare(
        `INSERT INTO personal_memory (id, tenant_id, user_id, category, title, content,
         linked_entity_type, linked_entity_id, tags, governance_state, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'approved', ?, ?)`
      ).bind(id, tenantId, userId, category, title, content,
        linked_entity_type || null, linked_entity_id || null,
        JSON.stringify(tags || []), now, now).run();

      return new Response(JSON.stringify({ success: true, data: { id, created_at: now } }), {
        status: 201,
        headers: { "Content-Type": "application/json" },
      });
    } catch (err: any) {
      return new Response(JSON.stringify({ error: "Write failed", message: err.message }), {
        status: 500,
        headers: { "Content-Type": "application/json" },
      });
    }
  }

  // GET /v1/memory/conversational — list conversational memory items
  if (url.pathname === "/v1/memory/conversational" && request.method === "GET") {
    const sessionId = url.searchParams.get("session_id");
    const model = url.searchParams.get("model");
    const limit = Math.min(parseInt(url.searchParams.get("limit") || "50"), 200);
    const offset = parseInt(url.searchParams.get("offset") || "0");

    let query = "SELECT * FROM conversational_memory WHERE tenant_id = ?";
    const params: string[] = [tenantId];

    if (sessionId) {
      query += " AND session_id = ?";
      params.push(sessionId);
    }
    if (model) {
      query += " AND model = ?";
      params.push(model);
    }

    query += " ORDER BY created_at DESC LIMIT ? OFFSET ?";
    params.push(String(limit), String(offset));

    try {
      const result = await env.D1.prepare(query).bind(...params).all();
      return new Response(JSON.stringify({ success: true, data: result.results, count: result.results.length }), {
        headers: { "Content-Type": "application/json" },
      });
    } catch (err: any) {
      return new Response(JSON.stringify({ error: "Query failed", message: err.message }), {
        status: 500,
        headers: { "Content-Type": "application/json" },
      });
    }
  }

  // POST /v1/memory/conversational — write conversational memory item
  if (url.pathname === "/v1/memory/conversational" && request.method === "POST") {
    const body = await request.json().catch(() => ({}));
    const { session_id, model, role, content, metadata } = body as any;

    if (!session_id || !model || !role || !content) {
      return new Response(JSON.stringify({ error: "session_id, model, role, content required" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    const id = `cm:${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 8)}`;
    const now = new Date().toISOString();

    try {
      await env.D1.prepare(
        `INSERT INTO conversational_memory (id, tenant_id, session_id, model, role, content, metadata, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      ).bind(id, tenantId, session_id, model, role, content,
        JSON.stringify(metadata || {}), now).run();

      return new Response(JSON.stringify({ success: true, data: { id, created_at: now } }), {
        status: 201,
        headers: { "Content-Type": "application/json" },
      });
    } catch (err: any) {
      return new Response(JSON.stringify({ error: "Write failed", message: err.message }), {
        status: 500,
        headers: { "Content-Type": "application/json" },
      });
    }
  }

  // POST /v1/memory/propose — submit proposal to Triage Bot queue (D1 proposals)
  if (url.pathname === "/v1/memory/propose" && request.method === "POST") {
    const body = await request.json().catch(() => ({}));
    const { content_type, title, body: proposalBody, target_entity_type, target_entity_id, confidence, source_context } = body as any;

    if (!content_type || !title || !proposalBody) {
      return new Response(JSON.stringify({ error: "content_type, title, body required" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    const id = `prop:${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 8)}`;
    const now = new Date().toISOString();

    try {
      await env.D1.prepare(
        `INSERT INTO proposals (id, tenant_id, status, governance_level,
         originating_entity_id, originating_entity_type, originating_signal,
         lineage_id, action_type, action_target, action_parameters, action_description,
         confidence, reasoning_summary, evidence_count,
         ops_priority, ops_surface, created_at, updated_at)
         VALUES (?, ?, 'pending_review', 'manual', ?, ?, ?, ?, 'custom', '{}', '{}', ?, ?, ?, 0, 'medium', 'queue', ?, ?)`
      ).bind(
        id, tenantId,
        target_entity_id || 'manual',
        target_entity_type || 'memory',
        JSON.stringify({ source: 'memory.propose', source_context }),
        id,
        title,
        confidence || 0.5,
        proposalBody,
        0,
        now, now
      ).run();

      return new Response(JSON.stringify({ success: true, data: { id, status: 'pending_review', created_at: now } }), {
        status: 201,
        headers: { "Content-Type": "application/json" },
      });
    } catch (err: any) {
      return new Response(JSON.stringify({ error: "Propose failed", message: err.message }), {
        status: 500,
        headers: { "Content-Type": "application/json" },
      });
    }
  }

  // GET /v1/memory/stats — memory stats across all layers
  if (url.pathname === "/v1/memory/stats" && request.method === "GET") {
    try {
      const [personal, conversational, org, proposals] = await Promise.all([
        env.D1.prepare("SELECT COUNT(*) as count FROM personal_memory WHERE tenant_id = ?").bind(tenantId).first(),
        env.D1.prepare("SELECT COUNT(*) as count FROM conversational_memory WHERE tenant_id = ?").bind(tenantId).first(),
        env.D1.prepare("SELECT COUNT(*) as count FROM org_memory WHERE tenant_id = ?").bind(tenantId).first(),
        env.D1.prepare("SELECT COUNT(*) as count FROM proposals WHERE tenant_id = ? AND status = 'pending_review'").bind(tenantId).first(),
      ]);

      return new Response(JSON.stringify({
        success: true,
        data: {
          personal: (personal as any)?.count ?? 0,
          conversational: (conversational as any)?.count ?? 0,
          organisational: (org as any)?.count ?? 0,
          pending_proposals: (proposals as any)?.count ?? 0,
        }
      }), {
        headers: { "Content-Type": "application/json" },
      });
    } catch (err: any) {
      return new Response(JSON.stringify({ error: "Stats failed", message: err.message }), {
        status: 500,
        headers: { "Content-Type": "application/json" },
      });
    }
  }

  return new Response(JSON.stringify({ error: "Not found" }), {
    status: 404,
    headers: { "Content-Type": "application/json" },
  });
}
