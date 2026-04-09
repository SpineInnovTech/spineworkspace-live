/**
 * Loader Service - Creamy Layer Implementation
 *
 * Handles:
 * - Creamy layer sync (Phase 1 - bounded extract for onboarding)
 * - Stage 2 sync (Needed/Delta phases - background)
 * - Real-time progress events
 */

import { Hono } from "hono";
import { z } from "zod";
import type { Env as LoaderEnv } from "./types";
import { getValidAccessToken, TokenExpiredError } from "../../connector/src/token-refresh";

// Types
interface CreamyJob {
  jobId: string;
  tenantId: string;
  connector: string;
  entityTypes: string[];
  status: "pending" | "running" | "completed" | "failed";
  progress: {
    total: number;
    processed: number;
    percentage: number;
  };
  extractedCount: number;
  createdAt: string;
  completedAt?: string;
}

// Schema validation
const CreamyRequestSchema = z.object({
  connector: z.string(),
  entityTypes: z.array(z.string()),
  options: z
    .object({
      limit: z.number().default(100),
      since: z.string().optional(),
    })
    .optional(),
});

const BackgroundSyncSchema = z.object({
  jobId: z.string(),
  tenantId: z.string(),
  connector: z.string(),
  phase: z.enum(["needed", "delta"]),
});

// In-memory job store (replace with Redis/D1 in production)
const jobStore = new Map<string, CreamyJob>();

const app = new Hono<{ Bindings: LoaderEnv }>();

/**
 * POST /internal/creamy
 *
 * Start Creamy layer sync - bounded initial extract for onboarding.
 * This is Phase 1 - user-facing, blocking.
 */
app.post("/internal/creamy", async (c) => {
  const tenantId = c.req.header("x-tenant-id");
  const correlationId = c.req.header("x-correlation-id") || crypto.randomUUID();

  if (!tenantId) {
    return c.json({ error: "Missing tenant ID" }, 400);
  }

  try {
    const body = await c.req.json();
    const data = CreamyRequestSchema.parse(body);
    const limit = data.options?.limit || 100;

    // Create job record
    const jobId = crypto.randomUUID();
    const job: CreamyJob = {
      jobId,
      tenantId,
      connector: data.connector,
      entityTypes: data.entityTypes,
      status: "running",
      progress: {
        total: limit,
        processed: 0,
        percentage: 0,
      },
      extractedCount: 0,
      createdAt: new Date().toISOString(),
    };

    // Store job
    jobStore.set(jobId, job);

    // Update onboarding state with job ID
    const { neon } = await import("@neondatabase/serverless");
    const sql = neon(c.env.DATABASE_URL);

    await sql`
      UPDATE tenant_onboarding_state
      SET creamy_job_id = ${jobId}
      WHERE tenant_id = ${tenantId}
    `;

    // Start async processing
    const creamyTask = processCreamyLayer(c.env, job, data).catch((err) => {
      console.error(`[Loader] Creamy job ${jobId} failed:`, err);
      job.status = "failed";
      jobStore.set(jobId, job);
    });
    // Cloudflare Workers require waitUntil for background work; when embedded in another worker,
    // the ExecutionContext is forwarded by the parent.
    c.executionCtx?.waitUntil?.(creamyTask);

    return c.json({
      jobId,
      status: job.status,
      progress: job.progress,
      correlation_id: correlationId,
    });
  } catch (error) {
    console.error("[Loader] Creamy layer error:", error);
    return c.json(
      {
        error: error instanceof Error ? error.message : "Failed to start creamy layer",
        correlation_id: correlationId,
      },
      500
    );
  }
});

/**
 * GET /internal/creamy/:jobId
 *
 * Get Creamy job status and progress.
 */
app.get("/internal/creamy/:jobId", async (c) => {
  const jobId = c.req.param("jobId");
  const correlationId = c.req.header("x-correlation-id") || crypto.randomUUID();

  const job = jobStore.get(jobId);

  if (!job) {
    return c.json({ error: "Job not found" }, 404);
  }

  return c.json({
    jobId: job.jobId,
    status: job.status,
    progress: job.progress,
    extractedCount: job.extractedCount,
    createdAt: job.createdAt,
    completedAt: job.completedAt,
    correlation_id: correlationId,
  });
});

/**
 * POST /internal/background-sync
 *
 * Start Stage 2 background sync (Needed/Delta phases).
 * Called after onboarding completes.
 */
app.post("/internal/background-sync", async (c) => {
  const correlationId = c.req.header("x-correlation-id") || crypto.randomUUID();

  try {
    const body = await c.req.json();
    const data = BackgroundSyncSchema.parse(body);

    // Update job status in database
    const { neon } = await import("@neondatabase/serverless");
    const sql = neon(c.env.DATABASE_URL);

    await sql`
      UPDATE sync_jobs
      SET status = 'running',
          started_at = NOW()
      WHERE id = ${data.jobId}
    `;

    // Start async processing
    const bgTask = processBackgroundSync(c.env, data).catch(async (err) => {
      console.error(`[Loader] Background sync ${data.jobId} failed:`, err);
      try {
        await sql`UPDATE sync_jobs SET status = 'failed' WHERE id = ${data.jobId}`;
      } catch {
        /* ignore */
      }
    });
    c.executionCtx?.waitUntil?.(bgTask);

    return c.json({
      jobId: data.jobId,
      status: "running",
      correlation_id: correlationId,
    });
  } catch (error) {
    console.error("[Loader] Background sync error:", error);
    return c.json(
      {
        error: error instanceof Error ? error.message : "Failed to start background sync",
        correlation_id: correlationId,
      },
      500
    );
  }
});

/**
 * Process Creamy layer - Phase 1 extraction
 */
async function processCreamyLayer(
  env: LoaderEnv,
  job: CreamyJob,
  request: z.infer<typeof CreamyRequestSchema>
): Promise<void> {
  const { connector, entityTypes } = request;
  const limit = request.options?.limit || 100;

  console.log(`[Loader] Starting Creamy layer for ${connector}, job ${job.jobId}`);

  // --- Token Refresh (FIX-001) ---
  // Obtain a valid (non-expired) access token before making any provider API calls.
  // If the token is expired, this will use the stored refresh_token to get a new one.
  let accessToken: string | null = null;
  try {
    accessToken = await getValidAccessToken(
      {
        SUPABASE_URL: env.SUPABASE_URL ?? (env as any).SUPABASE_URL,
        SUPABASE_SERVICE_ROLE_KEY:
          env.SUPABASE_SERVICE_ROLE_KEY ?? (env as any).SUPABASE_SERVICE_ROLE_KEY,
        TOKEN_ENCRYPTION_KEY: (env as any).TOKEN_ENCRYPTION_KEY,
      },
      job.tenantId,
      connector
    );
    console.log(`[Loader] Obtained valid access token for ${connector} (tenant ${job.tenantId})`);
  } catch (err) {
    if (err instanceof TokenExpiredError) {
      console.error(
        `[Loader] Token refresh failed for ${connector} — user must re-authenticate:`,
        err.message
      );
      job.status = "failed";
      jobStore.set(job.jobId, job);
      return;
    }
    // Non-token errors (e.g., no connector row for apikey providers) are non-fatal
    console.warn(`[Loader] Token resolution skipped for ${connector}:`, (err as Error).message);
  }

  // Simulate extraction with progress updates
  // In production, this would call the actual connector adapter with `accessToken`
  const batchSize = 10;
  let processed = 0;
  const extracted: Array<Record<string, any>> = [];

  while (processed < limit) {
    const currentBatch = Math.min(batchSize, limit - processed);

    // Simulate API call delay
    await new Promise((r) => setTimeout(r, 500));

    // Extract batch
    for (let i = 0; i < currentBatch; i++) {
      extracted.push({
        id: `mock-${connector}-${processed + i}`,
        type: entityTypes[processed % entityTypes.length],
        data: {
          /* mock data */
        },
      });
    }

    processed += currentBatch;

    // Update progress
    job.progress.processed = processed;
    job.progress.percentage = Math.round((processed / limit) * 100);
    jobStore.set(job.jobId, job);

    // Broadcast progress (in production, use WebSocket/SSE)
    console.log(`[Loader] Creamy job ${job.jobId}: ${job.progress.percentage}%`);
  }

  // Send extracted data to Pipeline queue
  // CRITICAL: Messages must conform to PipelineMessage schema for 8-stage processing
  if (env.PIPELINE_QUEUE) {
    for (const record of extracted) {
      const pipelineMsg = {
        stage: "analyze", // Start at Stage 1 (S1)
        source: connector,
        source_type: "loader_creamy",
        tenant_id: job.tenantId,
        payload: {
          ...record,
          _entity_type: record.entity_type || entityTypes[0] || "unknown",
          _source_id: record.id || record.source_id || crypto.randomUUID(),
          _tenant_id: job.tenantId,
        },
        metadata: {
          trace_id: `loader-${job.jobId}-${crypto.randomUUID()}`,
          attempt: 0,
          received_at: new Date().toISOString(),
          extracted_at: new Date().toISOString(),
          loader_job_id: job.jobId,
        },
      };

      await env.PIPELINE_QUEUE.send(pipelineMsg as any);
    }

    console.log(`[Loader] Sent ${extracted.length} records to pipeline for processing`);
  }

  // Mark job complete
  job.status = "completed";
  job.extractedCount = extracted.length;
  job.completedAt = new Date().toISOString();
  jobStore.set(job.jobId, job);

  console.log(`[Loader] Creamy layer complete for job ${job.jobId}: ${extracted.length} records`);
}

/**
 * Process background sync - Stage 2 (Needed/Delta)
 */
async function processBackgroundSync(
  env: LoaderEnv,
  data: z.infer<typeof BackgroundSyncSchema>
): Promise<void> {
  const { jobId, tenantId, connector, phase } = data;

  console.log(`[Loader] Starting background sync ${phase} for ${connector}, job ${jobId}`);

  // --- Token Refresh (FIX-001) ---
  try {
    const accessToken = await getValidAccessToken(
      {
        SUPABASE_URL: env.SUPABASE_URL ?? (env as any).SUPABASE_URL,
        SUPABASE_SERVICE_ROLE_KEY:
          env.SUPABASE_SERVICE_ROLE_KEY ?? (env as any).SUPABASE_SERVICE_ROLE_KEY,
        TOKEN_ENCRYPTION_KEY: (env as any).TOKEN_ENCRYPTION_KEY,
      },
      tenantId,
      connector
    );
    console.log(
      `[Loader] Background sync: valid token obtained for ${connector} (tenant ${tenantId})`
    );
    // `accessToken` would be passed to the actual connector adapter below
  } catch (err) {
    if (err instanceof TokenExpiredError) {
      console.error(
        `[Loader] Background sync aborted — token expired for ${connector}:`,
        err.message
      );
      const { neon: neonImport } = await import("@neondatabase/serverless");
      const sqlErr = neonImport(env.DATABASE_URL);
      await sqlErr`UPDATE sync_jobs SET status = 'failed' WHERE id = ${jobId}`;
      return;
    }
    console.warn(`[Loader] Token resolution skipped for ${connector}:`, (err as Error).message);
  }

  // Get connector adapter
  // In production, this would use the actual adapter
  const { neon } = await import("@neondatabase/serverless");
  const sql = neon(env.DATABASE_URL);

  // Update progress
  await sql`
    UPDATE sync_jobs
    SET progress = ${JSON.stringify({ phase, percentage: 0 })}
    WHERE id = ${jobId}
  `;

  // Simulate extraction
  // In production, this would be a real incremental/delta sync
  await new Promise((r) => setTimeout(r, 5000));

  // Send to pipeline
  if (env.PIPELINE_QUEUE) {
    await env.PIPELINE_QUEUE.send({
      job_id: jobId,
      tenant_id: tenantId,
      connector,
      entity_types: [],
      phase,
      records: [], // Would contain actual data
      metadata: {
        phase,
        synced_at: new Date().toISOString(),
      },
    });
  }

  // Mark complete
  await sql`
    UPDATE sync_jobs
    SET status = 'completed',
        completed_at = NOW(),
        progress = ${JSON.stringify({ phase, percentage: 100 })}
    WHERE id = ${jobId}
  `;

  console.log(`[Loader] Background sync ${phase} complete for job ${jobId}`);
}

const worker = {
  async fetch(request: Request, env: LoaderEnv, ctx?: ExecutionContext): Promise<Response> {
    return await app.fetch(request, env, ctx);
  },
  async scheduled(_event: ScheduledEvent, _env: LoaderEnv, _ctx: ExecutionContext): Promise<void> {
    // Cron wiring for the embedded loader is not implemented in this slice yet.
  },
};

export default worker;
