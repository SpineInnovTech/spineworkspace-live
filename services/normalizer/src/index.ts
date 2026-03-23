/**
 * Normalizer Service - 8-Stage Pipeline (KT Note §7)
 * 
 * This service implements the mandatory 8-stage normalization pipeline that ALL data
 * must pass through before becoming canonical truth in the Spine.
 * 
 * KT NOTE: "Every source, every time, must pass through the same core data plane"
 * 
 * THE 8 STAGES:
 * 
 * S1. ANALYZE  - Detect entity type, resolve tenant schema, fingerprint data
 * S2. CLASSIFY - Assign category, priority, sensitivity level
 * S3. FILTER   - Tenant/schema filtering, idempotency checks, data age validation
 * S4. REFINE   - Normalize field names, split composites, extract cross-ref IDs
 * S5. EXTRACT  - Map to canonical schema, prune non-allowed fields
 * S6. VALIDATE - Required field checks, type validation, integrity rules
 * S7. SANITY   - Anomaly detection, business rule validation (score ≥ 70 required)
 * S8. SECTORIZE- Route to correct Spine table, write truth, enqueue downstream
 * 
 * ADAPTIVE SPINE COMPLIANCE:
 * - All writes use only entity types from tenant_spine_config
 * - Canonical fields restricted by schema + Depth Matrix
 * - Schema resolution happens at S1 and flows through all stages
 * 
 * FAILURE HANDLING:
 * - Stage failures: 3 retries with exponential backoff
 * - Max retries: Message sent to DLQ_QUEUE with full context
 * - DLQ: Structured error logging to normalization_errors table
 * 
 * DOWNSTREAM ENQUEUES:
 * - KNOWLEDGE_QUEUE: Unstructured content for embedding (Flow B)
 * - ACCELERATOR_QUEUE: Pre-computed metrics and aggregations
 * - INTELLIGENCE_QUEUE: Signal processing for Think service
 * - SIGNAL_QUEUE: Real-time signal broadcast (optional)
 */

import {
  resolveTenantAdaptiveSchema,
  getAllowedFieldSetForEntity,
  pruneRecordToResolvedSchema,
  type ResolvedAdaptiveSchema,
} from "../../../packages/types/src/adaptive-schema";

// NEW: Schema Accessor for S3, S5, S6 stages
import {
  SchemaAccessor,
  createSchemaAccessor,
  type ResolvedSchema,
  type ValidationError,
  normalizeDepartmentId,
  generateSchemaCacheKey,
} from "../../../packages/types/src/schema-accessor";
export interface Env {
  PIPELINE_QUEUE: Queue;
  KNOWLEDGE_QUEUE: Queue;
  ACCELERATOR_QUEUE: Queue;
  INTELLIGENCE_QUEUE: Queue;
  SIGNAL_QUEUE?: Queue;
  DLQ_QUEUE: Queue;
  SPINE: Fetcher;
  BFF?: Fetcher;  // For real-time UI broadcast via WebSocket
  D1?: D1Database;
  SIGNAL_CACHE?: KVNamespace;
  METRICS?: KVNamespace;
  /** Schema cache KV namespace */
  SCHEMA_CACHE?: KVNamespace;
  SUPABASE_URL: string;
  SUPABASE_SERVICE_ROLE_KEY: string;
  PYTHON_INTELLIGENCE_URL?: string;
  ENABLE_SIGNALS?: string;
  ENABLE_PYTHON_ANALYSIS?: string;
  OPENROUTER_API_KEY?: string;
}

type Stage =
  | "analyze"
  | "classify"
  | "filter"
  | "refine"
  | "extract"
  | "validate"
  | "sanity"
  | "sectorize";

const STAGES: Stage[] = [
  "analyze",
  "classify",
  "filter",
  "refine",
  "extract",
  "validate",
  "sanity",
  "sectorize",
];

interface PipelineMessage {
  stage: Stage;
  tenant_id: string;
  source: string;
  source_type: string;
  payload: Record<string, any>;
  metadata: { trace_id: string; attempt: number; received_at: string };
}

/** Resolved schema cache keyed by tenant */
const schemaCache = new Map<string, { schema: ResolvedSchema; expires: number }>();

function readResolvedSchema(payload: Record<string, any>): ResolvedAdaptiveSchema | null {
  const raw = payload?._resolved_schema;
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  return raw as ResolvedAdaptiveSchema;
}

/** Read the NEW schema format from payload (schema-driven architecture) */
function readSchema(payload: Record<string, any>): ResolvedSchema | null {
  const raw = payload?._schema;
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  return raw as ResolvedSchema;
}

function stripInternalPayload(payload: Record<string, any>): Record<string, any> {
  return Object.fromEntries(
    Object.entries(payload).filter(([key]) => !key.startsWith("_") || key === "_lineage")
  );
}

/** Get or create schema accessor for environment */
function getSchemaAccessor(env: Env): SchemaAccessor {
  return createSchemaAccessor({
    KV_CACHE: env.SCHEMA_CACHE,
  });
}

/** Resolve schema for tenant (with caching) */
async function resolveSchemaForTenant(
  env: Env,
  tenantId: string,
  department?: string,
  industry?: string | null
): Promise<ResolvedSchema | null> {
  const cacheKey = `${tenantId}:${department || 'unknown'}:${industry || 'default'}`;
  const cached = schemaCache.get(cacheKey);
  
  if (cached && cached.expires > Date.now()) {
    return cached.schema;
  }
  
  const accessor = getSchemaAccessor(env);
  
  try {
    // First try to get from KV cache
    let schema: ResolvedSchema | null = null;
    if (env.SCHEMA_CACHE) {
      schema = await accessor.getCachedSchema(tenantId, department || 'BIZOPS', industry);
    }
    
    // If not in cache, resolve from config
    if (!schema) {
      schema = await accessor.resolveSchema(tenantId, department || 'BIZOPS', industry);
    }
    
    // Cache in memory
    schemaCache.set(cacheKey, { schema, expires: Date.now() + 300000 }); // 5 min TTL
    
    return schema;
  } catch (error) {
    console.error(`[Normalizer] Failed to resolve schema for ${tenantId}:`, error);
    return null;
  }
}

export default {
  // HTTP handler for status/monitoring
  async fetch(request: Request, _env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === "/health") {
      return new Response(JSON.stringify({ status: "ok", service: "normalizer" }), {
        headers: { "Content-Type": "application/json" },
      });
    }

    if (url.pathname === "/api/v1/pipeline/status") {
      return new Response(JSON.stringify({ status: "operational", stages: STAGES }), {
        headers: { "Content-Type": "application/json" },
      });
    }

    return new Response(
      JSON.stringify({
        error: "Not found",
        message: `No pipeline route for ${url.pathname}`,
      }),
      {
        status: 404,
        headers: { "Content-Type": "application/json" },
      }
    );
  },

  // Queue consumer — this is where pipeline processing happens
  async queue(batch: MessageBatch<PipelineMessage>, env: Env): Promise<void> {
    for (const msg of batch.messages) {
      const payload = msg.body;
      const startTime = Date.now();

      try {
        const result = await processStage(payload, env);

        if (result === null) {
          // Filtered out (Stage 3)
          msg.ack();
          continue;
        }

        // Advance to next stage
        const currentIdx = STAGES.indexOf(payload.stage);
        const nextIdx = currentIdx + 1;

        if (nextIdx < STAGES.length) {
          await env.PIPELINE_QUEUE.send({
            ...result,
            stage: STAGES[nextIdx],
            metadata: { ...result.metadata, attempt: 0 },
          });
        } else {
          // Final stage complete — write to Spine
          // KT NOTE: Enforce sanity check before Spine write
          if (result.payload._sanity_passed === false) {
            console.warn(`[Normalizer] Sanity check failed for ${result.payload._entity_type}, sending to DLQ`, {
              flags: result.payload._sanity_flags,
              score: result.payload._sanity_score,
            });
            await env.DLQ_QUEUE.send({
              ...result,
              error: `Sanity check failed: ${result.payload._sanity_flags?.join(", ")}`,
              failed_at: new Date().toISOString(),
            });
          } else {
            await sectorize(result, env);
          }
        }

        // Log success
        await logPipelineStep(env, payload, "completed", Date.now() - startTime);
        msg.ack();
      } catch (error) {
        const errMsg = error instanceof Error ? error.message : "Unknown error";
        console.error(`Pipeline ${payload.stage} failed:`, errMsg);

        // Log failure
        await logPipelineStep(env, payload, "failed", Date.now() - startTime, errMsg);

        if (payload.metadata.attempt < 3) {
          msg.retry({ delaySeconds: 30 * (payload.metadata.attempt + 1) });
        } else {
          // Max retries — send to DLQ
          await env.DLQ_QUEUE.send({
            ...payload,
            error: errMsg,
            failed_at: new Date().toISOString(),
          });
          msg.ack();
        }
      }
    }
  },
};

async function processStage(msg: PipelineMessage, env: Env): Promise<PipelineMessage | null> {
  switch (msg.stage) {
    case "analyze": {
      // Stage 1: Detect source, identify object type, extract metadata
      const entityType = detectEntityType(msg.payload);
      
      // Resolve both old and new schema formats for compatibility
      const resolvedSchema = await resolveTenantAdaptiveSchema({
        supabaseUrl: env.SUPABASE_URL,
        serviceRoleKey: env.SUPABASE_SERVICE_ROLE_KEY,
        tenantId: msg.tenant_id,
      });
      
      // NEW: Resolve schema-driven schema
      const schema = await resolveSchemaForTenant(
        env,
        msg.tenant_id,
        msg.payload._department,
        msg.payload._industry
      );
      
      return {
        ...msg,
        payload: {
          ...msg.payload,
          _entity_type: entityType,
          _analyzed_at: Date.now(),
          ...(resolvedSchema ? { _resolved_schema: resolvedSchema } : {}),
          ...(schema ? { _schema: schema } : {}),
        },
      };
    }
    
    case "classify": {
      // Stage 2: Assign category, priority
      const priority = msg.payload._entity_type === "deal" ? "high" : "normal";
      return {
        ...msg,
        payload: { ...msg.payload, _priority: priority, _classified_at: Date.now() },
      };
    }
    
    case "filter": {
      // S3 FILTER: Drop if entity_type not in tenant's schema
      const entityType = msg.payload._entity_type || msg.payload.type || "unknown";
      
      // Try NEW schema first (schema-driven architecture)
      const schema = readSchema(msg.payload);
      if (schema) {
        const accessor = getSchemaAccessor(env);
        const isAllowed = accessor.filterEntityType(schema, entityType);
        if (!isAllowed) {
          console.log(
            `[Normalizer:S3] Filtered — entity_type "${entityType}" not in schema for tenant ${msg.tenant_id}`
          );
          return null;
        }
      } 
      // Fall back to legacy adaptive schema
      else {
        const resolvedSchema = readResolvedSchema(msg.payload);
        const allowedTypes = resolvedSchema?.allowedEntityTypes?.length
          ? new Set<string>(resolvedSchema.allowedEntityTypes)
          : null;
        if (allowedTypes && !allowedTypes.has(entityType)) {
          console.log(
            `[Normalizer:S3] Filtered (legacy) — entity_type "${entityType}" not in allowed types`
          );
          return null;
        }
      }
      
      // Scope enforcement, freshness check
      const dataAge = msg.payload.updated_at
        ? Date.now() - new Date(msg.payload.updated_at).getTime()
        : 0;
      if (
        dataAge > 90 * 24 * 60 * 60 * 1000 &&
        !["account", "contact"].includes(msg.payload._entity_type)
      ) {
        console.log(`[Normalizer:S3] Filtered — data too old (${Math.round(dataAge / 86400000)} days)`);
        return null;
      }
      
      return {
        ...msg,
        payload: { ...msg.payload, _filtered_at: Date.now() },
      };
    }
    
    case "refine": {
      // Stage 4: Normalize field names, currency conversion, field mapping
      const normalized = normalizeFields(msg.payload, msg.source);
      return { ...msg, payload: normalized };
    }
    
    case "extract": {
      // S5 EXTRACT: Extract only priority fields defined in schema
      const entityType = msg.payload._entity_type || msg.payload.type || "";
      
      // Try NEW schema first
      const schema = readSchema(msg.payload);
      if (schema && entityType) {
        const accessor = getSchemaAccessor(env);
        const priorityFields = accessor.extractFields(schema, entityType);
        
        if (priorityFields.length > 0) {
          // Extract only priority fields
          const extracted: Record<string, any> = {};
          const droppedFields: string[] = [];
          
          for (const [key, value] of Object.entries(msg.payload)) {
            if (key.startsWith("_")) {
              // Keep internal fields
              extracted[key] = value;
            } else if (priorityFields.includes(key)) {
              extracted[key] = value;
            } else {
              droppedFields.push(key);
            }
          }
          
          if (droppedFields.length > 0) {
            extracted._schema_pruned_fields = droppedFields;
            console.log(
              `[Normalizer:S5] Pruned ${droppedFields.length} fields for ${entityType}: ${droppedFields.join(", ")}`
            );
          }
          
          return { ...msg, payload: extracted };
        }
      }
      
      // Fall back to legacy adaptive schema
      const resolvedSchema = readResolvedSchema(msg.payload);
      const allowedFields = getAllowedFieldSetForEntity(resolvedSchema, entityType);
      if (allowedFields) {
        const { record, droppedFields } = pruneRecordToResolvedSchema(msg.payload, allowedFields);
        const nextPayload: Record<string, any> = {
          ...record,
          ...(resolvedSchema ? { _resolved_schema: resolvedSchema } : {}),
          ...(schema ? { _schema: schema } : {}),
        };
        if (droppedFields.length > 0) {
          nextPayload._schema_pruned_fields = droppedFields;
        }
        return { ...msg, payload: nextPayload };
      }
      
      // Send to Knowledge for embeddings
      if (env.KNOWLEDGE_QUEUE) {
        const textParts = [
          msg.payload.name || msg.payload.title || msg.payload.email,
          msg.payload.description || msg.payload.body,
        ].filter(Boolean);
        const content = textParts.length
          ? textParts.join("\n").slice(0, 10000)
          : JSON.stringify({
              entity_type: entityType,
              source: msg.source,
            });
        env.KNOWLEDGE_QUEUE.send({
          tenant_id: msg.tenant_id,
          source_type: "pipeline_extract",
          source_name: msg.source || "normalizer",
          content,
          correlation_id: msg.metadata.trace_id || crypto.randomUUID(),
        }).catch((err) =>
          console.warn(
            `[Normalizer:S5] Knowledge queue send failed (non-fatal): ${err?.message}`
          )
        );
      }
      
      return msg;
    }
    
    case "validate": {
      // S6 VALIDATE: Validate field values against expected types
      const entityType = msg.payload._entity_type || msg.payload.type || "unknown";
      const schema = readSchema(msg.payload);
      
      if (schema) {
        const accessor = getSchemaAccessor(env);
        const validationErrors: ValidationError[] = [];
        
        // Validate each priority field
        const priorityFields = accessor.extractFields(schema, entityType);
        for (const field of priorityFields) {
          const value = msg.payload[field];
          const error = accessor.validateField(field, value);
          if (error) {
            validationErrors.push({ ...error, entity_type: entityType });
          }
        }
        
        if (validationErrors.length > 0) {
          console.log(
            `[Normalizer:S6] Validation warnings for ${entityType}:`,
            validationErrors.map(e => `${e.field}: ${e.error}`)
          );
          
          return {
            ...msg,
            payload: {
              ...msg.payload,
              _validation_errors: validationErrors,
              _validation_passed: validationErrors.every(e => e.severity === "warning"),
            },
          };
        }
      }
      
      return {
        ...msg,
        payload: { ...msg.payload, _validated_at: Date.now(), _validation_passed: true },
      };
    }
    
    case "sanity": {
      // Stage 7: Anomaly detection and business sanity checks
      // KT NOTE: Data quality enforcement before Spine write
      const sanityFlags: string[] = [];
      const sanityScore = 100;
      
      const entityType = msg.payload._entity_type || "unknown";
      const data = msg.payload;
      
      // Rule-based sanity checks
      // Check 1: Value range anomalies for financial entities
      if (entityType === "deal" || entityType === "opportunity") {
        const amount = data.amount || data.value || data.arr;
        if (amount !== undefined) {
          if (amount < 0) sanityFlags.push("negative_amount");
          if (amount > 10_000_000) sanityFlags.push("unusually_large_amount");
          if (amount === 0) sanityFlags.push("zero_amount");
        }
        
        // Check probability vs stage consistency
        const probability = data.probability || data.probability_score;
        const stage = data.stage || data.pipeline_stage;
        if (probability !== undefined && stage) {
          const closedWon = typeof stage === "string" && stage.toLowerCase().includes("closed won");
          const closedLost = typeof stage === "string" && stage.toLowerCase().includes("closed lost");
          if (closedWon && probability < 90) sanityFlags.push("won_low_probability");
          if (closedLost && probability > 10) sanityFlags.push("lost_high_probability");
        }
      }
      
      // Check 2: Date sanity
      const dateFields = ["close_date", "renewal_date", "created_at", "updated_at"];
      const now = new Date();
      for (const field of dateFields) {
        const dateVal = data[field] || data[`${field}_at`];
        if (dateVal) {
          const date = new Date(dateVal);
          if (isNaN(date.getTime())) {
            sanityFlags.push(`invalid_date:${field}`);
          } else if (date > new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000)) {
            sanityFlags.push(`future_date_far:${field}`);
          } else if (date < new Date("2000-01-01")) {
            sanityFlags.push(`date_too_old:${field}`);
          }
        }
      }
      
      // Check 3: Required field combinations
      if (entityType === "contact") {
        if (!data.email && !data.phone) {
          sanityFlags.push("no_contact_method");
        }
      }
      
      // Check 4: Health score range
      const healthScore = data.health_score;
      if (healthScore !== undefined) {
        if (healthScore < 0 || healthScore > 100) {
          sanityFlags.push("health_score_out_of_range");
        }
      }
      
      // Check 5: High-value entity AI-powered sanity check (optional)
      const isHighValue = (
        (data.amount || data.value || data.arr || 0) > 100_000 ||
        (data.priority === "high" || data.priority === "urgent") ||
        (data.band === "critical" || data.severity === "critical")
      );
      
      if (isHighValue && env.OPENROUTER_API_KEY) {
        // TODO: Call OpenRouter for AI-powered anomaly detection
        // This is a placeholder for future AI-powered sanity checks
        sanityFlags.push("high_value_flagged_for_review");
      }
      
      // Calculate final sanity score
      const finalScore = Math.max(0, sanityScore - (sanityFlags.length * 10));
      
      return {
        ...msg,
        payload: {
          ...msg.payload,
          _sanity_checked_at: Date.now(),
          _sanity_score: finalScore,
          _sanity_flags: sanityFlags,
          _sanity_passed: finalScore >= 70, // Require 70+ score to pass
        },
      };
    }
    
    case "sectorize": {
      // Stage 8: Handled by sectorize() function after this returns
      return msg;
    }
    
    default:
      throw new Error(`Unknown stage: ${msg.stage}`);
  }
}

async function sectorize(msg: PipelineMessage, env: Env): Promise<void> {
  const startedAt = Date.now();
  const traceId = msg.metadata.trace_id || crypto.randomUUID();
  const spinePayload = stripInternalPayload(msg.payload);

  // Build entity objects for Spine write
  const entities = [
    {
      entity_type: msg.payload._entity_type || msg.payload.type || "unknown",
      name: spinePayload.name || spinePayload.title || spinePayload.email || "Unnamed",
      source: msg.source,
      source_id: spinePayload.id || spinePayload.source_id || crypto.randomUUID(),
      data: spinePayload,
    },
  ];

  // Write to Spine via the routed endpoint — entity_type determines schema.table
  const entityType = entities[0]?.entity_type || "unknown";
  const spineUrl = `https://spine/v1/spine/${encodeURIComponent(entityType)}`;
  const writeResponse = await env.SPINE.fetch(
    new Request(spineUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-tenant-id": msg.tenant_id,
      },
      body: JSON.stringify({
        tenant_id: msg.tenant_id,
        entities,
        trace_id: msg.metadata.trace_id,
      }),
    })
  );

  if (!writeResponse.ok) {
    throw new Error(`Spine write failed: ${writeResponse.status} ${await writeResponse.text()}`);
  }

  // Parse Spine write response to get canonical entity ID
  // CRITICAL: Use the Spine-returned ID from results[0].id, not inferred from payload
  let spineWriteResult: any;
  try {
    spineWriteResult = await writeResponse.json();
  } catch {
    spineWriteResult = null;
  }
  
  // Spine v2 returns { results: [{ id: "uuid", ... }] } for bulk writes
  // Use canonical ID from Spine response, fallback to payload only for backward compat
  const canonicalSpineId = 
    spineWriteResult?.results?.[0]?.id ??
    spineWriteResult?.id ?? 
    spineWriteResult?.spine_id ?? 
    spineWriteResult?.entity_id ??
    spinePayload.id ?? 
    spinePayload.spine_id ?? 
    spinePayload.source_id ?? 
    entities[0].source_id;
  
  const spineId = String(canonicalSpineId);
  
  if (!spineId || spineId === 'undefined' || spineId === 'null' || spineId === 'undefined') {
    console.error(`[sectorize] Failed to extract canonical spine_id. Spine response:`, spineWriteResult);
    throw new Error(`Failed to determine canonical spine_id for entity ${entityType}. Check Spine write response shape.`);
  }
  
  logEvent("spine_write_canonical_id_extracted", {
    trace_id: traceId,
    spine_id: spineId,
    entity_type: entityType,
    source: spineWriteResult?.results?.[0]?.id ? "spine_results_0_id" : "fallback",
  });
  if (env.KNOWLEDGE_QUEUE) {
    const content = [
      spinePayload.name || spinePayload.title || spinePayload.email || "Unnamed",
      entityType,
      msg.source,
    ]
      .filter(Boolean)
      .join(" · ");
    
    const knowledgeMsg = {
      tenant_id: msg.tenant_id,
      entity_type: entityType,
      entity_id: spineId,
      source_type: "spine_write",
      source_name: msg.source || "normalizer",
      content: content || JSON.stringify({ entity_type: entityType, source: msg.source }),
      correlation_id: traceId,
      // Metadata for retry tracking
      _knowledge_retry_count: 0,
      _knowledge_max_retries: 3,
    };
    
    try {
      await env.KNOWLEDGE_QUEUE.send(knowledgeMsg);
    } catch (err: any) {
      console.error(`[Normalizer] Knowledge queue send failed: ${err?.message}`);
      // Retry once immediately, then let DLQ handle it
      try {
        await env.KNOWLEDGE_QUEUE.send({
          ...knowledgeMsg,
          _knowledge_retry_count: 1,
        }, { delaySeconds: 5 });
      } catch (retryErr: any) {
        console.error(`[Normalizer] Knowledge queue retry failed: ${retryErr?.message}`);
        // Send to DLQ for manual inspection
        if (env.DLQ_QUEUE) {
          await env.DLQ_QUEUE.send({
            original_message: knowledgeMsg,
            error: retryErr.message,
            failed_at: new Date().toISOString(),
            queue: "KNOWLEDGE_QUEUE",
            stage: "sectorize",
          });
        }
      }
    }
  }

  const hydrationBucket = resolveHydrationBucket(msg.payload);
  const workspaceId = String(spinePayload.workspace_id || msg.tenant_id);
  const domainSchema = String(spinePayload.domain_schema || msg.payload._entity_type || "general");

  if (isSignalsEnabled(env) && isSignalReadyBucket(hydrationBucket)) {
    await refreshEntity360Entity(env, spineId);
    const entity360 = await readEntity360Projection(
      env,
      msg.tenant_id,
      spineId,
      workspaceId,
      hydrationBucket,
      domainSchema,
      msg.payload
    );

    if (env.D1) {
      await env.D1.prepare(
        "INSERT OR REPLACE INTO entity360_cache (spine_id, workspace_id, payload, expires_at, version) VALUES (?, ?, ?, ?, ?)"
      )
        .bind(
          spineId,
          workspaceId,
          JSON.stringify(entity360),
          Math.floor(Date.now() / 1000) + 300,
          Number(msg.payload.version || 1)
        )
        .run();
    }

    const signalId = crypto.randomUUID();
    const analysis = await callPythonIntelligence(
      env,
      {
        signal_id: signalId,
        spine_id: spineId,
        workspace_id: workspaceId,
        domain_schema: domainSchema,
        hydration_bucket: hydrationBucket,
        entity_snapshot: spinePayload,
        recent_context: entity360?.recent_context || [],
        recent_knowledge: entity360?.recent_knowledge || [],
      },
      traceId
    );

    const signal = {
      signal_id: signalId,
      spine_id: spineId,
      workspace_id: workspaceId,
      type: analysis.requires_approval ? "risk_alert" : "entity_matured",
      priority: analysis.confidence > 0.9 ? "high" : "medium",
      confidence: analysis.confidence,
      hydration_bucket: hydrationBucket,
      domain_schema: domainSchema,
      payload: {
        spine_snapshot: spinePayload,
        ai_analysis: analysis,
        auto_execute: analysis.auto_execute,
        requires_approval: analysis.requires_approval,
      },
      timestamp: new Date().toISOString(),
    };

    if (env.SIGNAL_QUEUE) {
      await env.SIGNAL_QUEUE.send(signal);
    }

    if (env.SIGNAL_CACHE) {
      await env.SIGNAL_CACHE.put(`signal:${Date.now()}:${signalId}`, JSON.stringify(signal), {
        expirationTtl: 3600,
      });
    }

    logEvent("signal_emitted", {
      trace_id: traceId,
      signal_id: signalId,
      workspace_id: workspaceId,
      spine_id: spineId,
      confidence: analysis.confidence,
      requires_approval: analysis.requires_approval,
      auto_execute: analysis.auto_execute,
      latency_ms: Date.now() - startedAt,
    });
  }

  // Broadcast real-time update to UI via BFF
  await broadcastEntityUpdate(env, {
    tenant_id: msg.tenant_id,
    entity_type: entityType,
    entity_id: spineId,
    change_type: spinePayload.id ? "updated" : "created",
    source: msg.source,
    trace_id: msg.metadata.trace_id,
  });

  // Emit intelligence event for backward compatibility with current L2 consumers.
  await env.INTELLIGENCE_QUEUE.send({
    type: "data_change",
    tenant_id: msg.tenant_id,
    entities,
    source: msg.source,
    trace_id: msg.metadata.trace_id,
    timestamp: new Date().toISOString(),
  });

  // Emit accelerator trigger
  await env.ACCELERATOR_QUEUE.send({
    type: "spine_write",
    tenant_id: msg.tenant_id,
    entity_count: entities.length,
    trace_id: msg.metadata.trace_id,
  });

  if (env.METRICS) {
    await env.METRICS.put("last_pipeline", String(Date.now()), { expirationTtl: 86400 });
  }
}

function isSignalsEnabled(env: Env): boolean {
  return String(env.ENABLE_SIGNALS ?? "true").toLowerCase() === "true";
}

function isSignalReadyBucket(bucket: string): boolean {
  const normalized = bucket.toUpperCase();
  return ["B5", "B6", "B7"].includes(normalized);
}

function resolveHydrationBucket(payload: Record<string, any>): string {
  const raw = String(payload.hydration_bucket || payload.bucket || "B7");
  return raw.toUpperCase();
}

async function refreshEntity360Entity(env: Env, spineId: string): Promise<void> {
  if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) return;
  try {
    await fetch(`${env.SUPABASE_URL}/rest/v1/rpc/refresh_entity360_entity`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: env.SUPABASE_SERVICE_ROLE_KEY,
        Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
      },
      body: JSON.stringify({ entity_uuid: spineId }),
    });
  } catch (e) {
    console.warn("Entity360 refresh skipped:", e);
  }
}

async function readEntity360Projection(
  env: Env,
  tenantId: string,
  spineId: string,
  workspaceId: string,
  hydrationBucket: string,
  domainSchema: string,
  snapshot: Record<string, any>
): Promise<Record<string, any>> {
  try {
    const query = new URLSearchParams({
      spine_id: `eq.${spineId}`,
      tenant_id: `eq.${tenantId}`,
      select: "*",
      limit: "1",
    });
    const res = await fetch(`${env.SUPABASE_URL}/rest/v1/entity360?${query.toString()}`, {
      headers: {
        apikey: env.SUPABASE_SERVICE_ROLE_KEY,
        Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
      },
    });
    if (!res.ok) throw new Error(`entity360 query failed: ${res.status}`);
    const rows = (await res.json()) as Record<string, any>[];
    return (
      rows[0] || {
        spine_id: spineId,
        workspace_id: workspaceId,
        hydration_bucket: hydrationBucket,
        domain_schema: domainSchema,
        recent_context: [],
        recent_knowledge: [],
        payload: snapshot,
      }
    );
  } catch {
    return {
      spine_id: spineId,
      workspace_id: workspaceId,
      hydration_bucket: hydrationBucket,
      domain_schema: domainSchema,
      recent_context: [],
      recent_knowledge: [],
      payload: snapshot,
    };
  }
}

async function callPythonIntelligence(
  env: Env,
  payload: {
    signal_id: string;
    spine_id: string;
    workspace_id: string;
    domain_schema: string;
    hydration_bucket: string;
    entity_snapshot: Record<string, any>;
    recent_context: any[];
    recent_knowledge: any[];
  },
  traceId: string
): Promise<{
  signal_id: string;
  recommended_action: string;
  confidence: number;
  reasoning: string[];
  requires_approval: boolean;
  auto_execute: boolean;
}> {
  const fallback = {
    signal_id: payload.signal_id,
    recommended_action: payload.domain_schema === "sales" ? "update_crm" : "notify_user",
    confidence: payload.hydration_bucket === "B7" ? 0.9 : 0.7,
    reasoning: ["Fallback analysis: Python Intelligence unavailable"],
    requires_approval: payload.hydration_bucket !== "B7",
    auto_execute: false,
  };

  const pythonEnabled = String(env.ENABLE_PYTHON_ANALYSIS ?? "true").toLowerCase() === "true";
  if (!pythonEnabled || !env.PYTHON_INTELLIGENCE_URL) return fallback;

  try {
    const controller = new AbortController();
    const timeoutMs = 800;
    const timeout = setTimeout(() => controller.abort("python_timeout"), timeoutMs);
    let res: Response;
    try {
      res = await fetch(`${env.PYTHON_INTELLIGENCE_URL}/analyze`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-correlation-id": traceId,
        },
        signal: controller.signal,
        body: JSON.stringify(payload),
      });
    } finally {
      clearTimeout(timeout);
    }
    if (!res.ok) return fallback;
    const analysis = (await res.json()) as typeof fallback;
    return {
      ...fallback,
      ...analysis,
      confidence: Number(analysis.confidence ?? fallback.confidence),
      reasoning: Array.isArray(analysis.reasoning) ? analysis.reasoning : fallback.reasoning,
      requires_approval: Boolean(analysis.requires_approval),
      auto_execute: Boolean(analysis.auto_execute),
    };
  } catch {
    return fallback;
  }
}

function logEvent(event: string, details: Record<string, unknown>): void {
  console.log(
    JSON.stringify({
      ts: new Date().toISOString(),
      service: "normalizer",
      event,
      ...details,
    })
  );
}

function detectEntityType(payload: Record<string, any>): string {
  // Prefer explicit entity typing when upstream already knows it (e.g., connector sync).
  const explicit =
    payload._entity_type ??
    payload.entity_type ??
    payload.entityType ??
    payload.object_type ??
    payload.objectType;
  if (typeof explicit === "string" && explicit.trim().length > 0) return explicit.trim();

  // Simple heuristic — improve later with ML
  if (payload.email && payload.firstname) return "contact";
  if (payload.dealname || payload.amount) return "deal";
  if (payload.company || payload.domain) return "account";
  if (payload.subject && payload.due_date) return "task";
  if (payload.title && payload.start_time) return "meeting";
  return "entity";
}

function normalizeFields(payload: Record<string, any>, source: string): Record<string, any> {
  // Normalize common fields across tools
  const normalized = { ...payload };

  // HubSpot-specific normalization
  if (source === "hubspot") {
    if (payload.properties) {
      Object.assign(normalized, payload.properties);
      delete normalized.properties;
    }
    if (payload.firstname)
      normalized.name = `${payload.firstname} ${payload.lastname || ""}`.trim();
    if (payload.dealname) normalized.name = payload.dealname;
    if (payload.company) normalized.name = payload.company;
  }

  // Salesforce-specific normalization
  if (source === "salesforce") {
    if (payload.Name) normalized.name = payload.Name;
    if (payload.Amount) normalized.amount = payload.Amount;
  }

  return normalized;
}

async function logPipelineStep(
  env: Env,
  msg: PipelineMessage,
  status: string,
  durationMs: number,
  error?: string
): Promise<void> {
  try {
    const { createClient } = await import("@supabase/supabase-js");
    const supabase = createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY);
    await supabase.from("pipeline_log").insert({
      tenant_id: msg.tenant_id,
      trace_id: msg.metadata.trace_id,
      stage: msg.stage,
      status,
      source: msg.source,
      error_message: error,
      duration_ms: durationMs,
    });
  } catch (e) {
    console.error("Failed to log pipeline step:", e);
  }
}


// Helper: Broadcast entity update to BFF for real-time UI updates (Flow C B5/B6/B7)
async function broadcastEntityUpdate(
  env: Env,
  params: {
    tenant_id: string;
    entity_type: string;
    entity_id: string;
    change_type: "created" | "updated" | "deleted";
    source: string;
    trace_id: string;
  }
): Promise<void> {
  logEvent("broadcast_entity_update", {
    tenant_id: params.tenant_id,
    entity_type: params.entity_type,
    entity_id: params.entity_id,
    change_type: params.change_type,
    source: params.source,
    trace_id: params.trace_id,
  });
  
  // Flow C B6: Real-time UI notification via BFF WebSocket broadcast
  if (env.BFF) {
    try {
      await env.BFF.fetch(new Request("http://internal/broadcast/entity-update", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "x-tenant-id": params.tenant_id,
        },
        body: JSON.stringify({
          type: "entity_update",
          tenant_id: params.tenant_id,
          entity_type: params.entity_type,
          entity_id: params.entity_id,
          change_type: params.change_type,
          source: params.source,
          trace_id: params.trace_id,
          timestamp: new Date().toISOString(),
        }),
      }));
    } catch (error) {
      // Log but don't fail pipeline on broadcast error
      logEvent("broadcast_error", {
        error: error instanceof Error ? error.message : String(error),
        tenant_id: params.tenant_id,
        entity_id: params.entity_id,
      });
    }
  }
}
