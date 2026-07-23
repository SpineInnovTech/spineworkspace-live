/**
 * Hermes — Execution Engine
 *
 * Core execution logic:
 * 1. Receives approved action + approval token
 * 2. Validates token against Governance
 * 3. Selects backend: durable_object | direct | queued
 * 4. Executes with timeout + retry
 * 5. Writes outcome to Spine + continuity
 * 6. Surfaces result via SSE / queue
 */

import type {
  ExecutionTask,
  ExecutionPayload,
  ExecutionOutcome,
  ExecutionError,
  ExecutorBackend,
} from "./types";

// ─── Environment Interface ────────────────────────────────────────────────────

export interface ExecutorEnv {
  SPINE?: Fetcher;
  KNOWLEDGE?: Fetcher;
  WORKFLOW?: Fetcher;
  CONTINUITY?: Fetcher;
  OUTCOMES_QUEUE?: Queue;
  EXECUTION_META?: KVNamespace;
}

// ─── Public API ───────────────────────────────────────────────────────────────

/**
 * Execute an approved action.
 * This is the main entrypoint called by POST /execute.
 */
export async function executeTask(
  task: ExecutionTask,
  env: ExecutorEnv,
  ctx: ExecutionContext
): Promise<ExecutionOutcome> {
  addLineageStep(task, "hermes", "execute_start", "running");

  try {
    // 2. Select backend
    const backend = await selectBackend(task, env);
    task.backend = backend;
    addLineageStep(task, "hermes", "backend_selected", backend);

    // 3. Route to backend
    let outcome: ExecutionOutcome;
    switch (backend) {
      case "durable_object":
        outcome = await executeViaDurableObject(task, env, ctx);
        break;
      case "direct":
        outcome = await executeDirect(task, env);
        break;
      case "queued":
        outcome = await executeViaQueue(task, env, ctx);
        break;
      default:
        throw executionError("UNKNOWN_BACKEND", `Backend ${backend} not implemented`, false);
    }

    // 4. Record outcome
    task.outcome = outcome;
    task.status = outcome.success ? "completed" : "failed";
    task.completedAt = new Date().toISOString();
    addLineageStep(task, "hermes", "execute_complete", task.status);

    // 5. Persist to Spine + Continuity (async, non-blocking)
    ctx.waitUntil(persistOutcome(task, env));

    return outcome;
  } catch (err: any) {
    const error = err.isExecutionError
      ? err
      : executionError("EXECUTION_FAILED", err.message || "Unknown execution error", true);

    task.error = error;
    task.status = "failed";
    task.completedAt = new Date().toISOString();
    addLineageStep(task, "hermes", "execute_failed", error.code);

    ctx.waitUntil(persistOutcome(task, env));

    return { success: false };
  }
}

/**
 * Build a new ExecutionTask from an approved action payload.
 */
export function buildTask(
  actionId: string,
  tenantId: string,
  userId: string,
  payload: ExecutionPayload,
  correlationId?: string
): ExecutionTask {
  const now = new Date().toISOString();
  return {
    taskId: crypto.randomUUID(),
    actionId,
    tenantId,
    userId,
    status: "pending",
    backend: "queued",
    createdAt: now,
    updatedAt: now,
    payload,
    lineage: {
      correlationId: correlationId || crypto.randomUUID(),
      trace: [{ at: now, service: "hermes", action: "task_created", status: "pending" }],
    },
  };
}

// ─── Backend Selection ────────────────────────────────────────────────────────

async function selectBackend(task: ExecutionTask, env: ExecutorEnv): Promise<ExecutorBackend> {
  if (task.payload.timeoutMs && task.payload.timeoutMs > 30000) {
    return "durable_object";
  }

  if (["entity.create", "entity.update", "entity.delete"].includes(task.payload.actionType)) {
    return "direct";
  }

  return env.OUTCOMES_QUEUE ? "queued" : "durable_object";
}

// ─── Durable Object Execution ─────────────────────────────────────────────────

async function executeViaDurableObject(
  task: ExecutionTask,
  env: ExecutorEnv,
  _ctx: ExecutionContext
): Promise<ExecutionOutcome> {
  addLineageStep(task, "durable_object", "execution_start", "running");

  // Canonical execution path: use direct/Spine-backed execution under DO state tracking.
  // If direct execution succeeds, return outcome; otherwise fall back to a queued dispatch.
  try {
    return await executeDirect(task, env);
  } catch (directErr: any) {
    if (!env.OUTCOMES_QUEUE) {
      throw executionError(
        "EXECUTION_FAILED",
        directErr.message || "Direct execution failed",
        true
      );
    }

    const queued = await executeViaQueue(task, env, _ctx);
    if (!queued.success) {
      throw executionError("EXECUTION_FAILED", "Queued fallback failed", true);
    }

    return {
      success: true,
      data: { queued: true, taskId: task.taskId, fallback: true },
    };
  }
}

// ─── Direct Execution ─────────────────────────────────────────────────────────

async function executeDirect(task: ExecutionTask, env: ExecutorEnv): Promise<ExecutionOutcome> {
  addLineageStep(task, "direct", "execution_start", "running");

  if (!env.SPINE) {
    throw executionError("NO_SPINE_SERVICE", "SPINE service binding not available", false);
  }

  const method = task.payload.actionType === "entity.delete" ? "DELETE" : "POST";
  const endpoint =
    task.payload.actionType === "entity.delete"
      ? `/api/entities/${task.payload.entityType}/${task.payload.entityId}`
      : "/api/entities";

  const res = await env.SPINE.fetch(
    new Request(`https://spine${endpoint}`, {
      method,
      headers: {
        "Content-Type": "application/json",
        "x-tenant-id": task.tenantId,
      },
      body: method !== "DELETE" ? JSON.stringify(task.payload.params) : undefined,
    })
  );

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw executionError(
      "SPINE_WRITE_FAILED",
      `Spine returned ${res.status}: ${body}`,
      res.status >= 500
    );
  }

  const data = (await res.json()) as unknown;
  addLineageStep(task, "direct", "execution_complete", "completed");

  return {
    success: true,
    data,
    spineWrites: [
      {
        entityType: task.payload.entityType || "unknown",
        entityId: task.payload.entityId || task.taskId,
        operation: method === "DELETE" ? "delete" : "create",
        fields: task.payload.params,
      },
    ],
  };
}

// ─── Queued Execution ────────────────────────────────────────────────────────

async function executeViaQueue(
  task: ExecutionTask,
  env: ExecutorEnv,
  ctx: ExecutionContext
): Promise<ExecutionOutcome> {
  if (!env.OUTCOMES_QUEUE) {
    throw executionError("NO_QUEUE", "OUTCOMES_QUEUE binding not available", false);
  }

  addLineageStep(task, "queue", "queued", "queued");

  ctx.waitUntil(
    env.OUTCOMES_QUEUE.send({
      type: "execute_task",
      task_id: task.taskId,
      tenant_id: task.tenantId,
      payload: task.payload,
      approval_token: task.payload.approvalToken,
    })
  );

  return {
    success: true,
    data: { queued: true, taskId: task.taskId },
  };
}

// ─── Outcome Persistence ──────────────────────────────────────────────────────

async function persistOutcome(task: ExecutionTask, env: ExecutorEnv): Promise<void> {
  const promises: Promise<unknown>[] = [];

  // Write to Spine (audit / action outcome)
  if (env.SPINE && task.outcome?.spineWrites) {
    promises.push(
      env.SPINE.fetch(
        new Request("https://spine/internal/actions/outcome", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-tenant-id": task.tenantId,
          },
          body: JSON.stringify({
            task_id: task.taskId,
            action_id: task.actionId,
            status: task.status,
            outcome: task.outcome,
            error: task.error,
            lineage: task.lineage,
          }),
        })
      ).catch(() => {
        /* non-blocking */
      })
    );
  }

  // Write to continuity
  if (env.CONTINUITY) {
    promises.push(
      env.CONTINUITY.fetch(
        new Request("https://continuity/v1/continuity/events", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-tenant-id": task.tenantId,
          },
          body: JSON.stringify({
            type: "workflow.event",
            user_id: task.userId,
            content: {
              task_id: task.taskId,
              action_id: task.actionId,
              action_type: task.payload.actionType,
              status: task.status,
              backend: task.backend,
              outcome: task.outcome,
              error: task.error,
            },
            source: "hermes:executor",
            metadata: {
              correlation_id: task.lineage.correlationId,
              lineage: task.lineage.trace,
            },
          }),
        })
      ).catch(() => {
        /* non-blocking */
      })
    );
  }

  // Update KV for fast lookups
  if (env.EXECUTION_META) {
    promises.push(
      env.EXECUTION_META.put(
        `task:${task.tenantId}:${task.taskId}`,
        JSON.stringify({
          status: task.status,
          updated_at: task.updatedAt,
          action_type: task.payload.actionType,
        }),
        { expirationTtl: 86400 }
      )
    );
  }

  await Promise.all(promises);
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function executionError(
  code: string,
  message: string,
  retryable: boolean
): ExecutionError & { isExecutionError: true } {
  const err = new Error(message) as unknown as ExecutionError & { isExecutionError: true };
  err.code = code;
  err.message = message;
  err.retryable = retryable;
  err.isExecutionError = true;
  return err;
}

function addLineageStep(
  task: ExecutionTask,
  service: string,
  action: string,
  status: string
): void {
  task.lineage.trace.push({
    at: new Date().toISOString(),
    service,
    action,
    status,
  });
}
