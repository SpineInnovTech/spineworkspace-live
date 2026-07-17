/**
 * Task Management — Scheduler Durable Object.
 *
 * Responsibilities:
 *   1. Time-based: listens to alarm() for next_run_at ticks, marks tasks Running.
 *   2. Event-based: receives signals from Signal Engine via fetch("/enqueue").
 *   3. Retry: exponential/linear/fixed backoff on failure, delegates to MCP Pool.
 *   4. Dead Letter Queue: after maxRetries, routes failed tasks to DLQ.
 *
 * The Scheduler DO does NOT execute task capabilities itself — it forwards
 * through the MCP Pool (`/invoke`) to the Task Management MCP and the
 * actually-meaningful capability worker.
 */

import { DurableObject } from "cloudflare:workers";
import type { ScheduledTask, AlarmPayload } from "./types";

// =============================================================================
// ENV
// =============================================================================

interface Bindings {
  TASK_DB: D1Database;
  TASK_QUEUE: Queue;
  DLQ: Queue;
  MCP_POOL: Fetcher;
  TASK_MANAGEMENT: Fetcher;
  ENVIRONMENT: string;
}

interface Env extends Bindings {
  SCHEDULER: DurableObjectNamespace<SchedulerDO>;
}

// =============================================================================
// SCHEDULER DO
// =============================================================================

export class SchedulerDO extends DurableObject<Env, {}> {

  constructor(ctx: DurableObjectState<{}>, env: Env) {
    super(ctx, env);
  }

  // ── Lifecycle ────────────────────────────────────────────────────────────

  /**
   * Alarm fires when a previously scheduled task is due.
   * Payload is stored in DO storage because Cloudflare alarms pass
   * only retry metadata, not custom JSON.
   */
  async alarm({ retryCount = 0 }: { retryCount?: number } = {}): Promise<void> {
    const payload = await this.ctx.storage.get<AlarmPayload>("alarm:payload");
    if (!payload) {
      console.warn("[SchedulerDO] Alarm fired without payload — clearing alarm");
      return;
    }

    console.log(`[SchedulerDO] Alarm fired task=${payload.taskId} retry=${retryCount}`);

    const task = await this.getTask(payload.taskId);
    if (!task) {
      console.warn(`[SchedulerDO] Task not found: ${payload.taskId}`);
      await this.ctx.storage.delete("alarm:payload");
      return;
    }

    if (!task.enabled || task.status === "paused") {
      console.log(`[SchedulerDO] Task ${task.id} disabled/paused, skipping`);
      await this.ctx.storage.delete("alarm:payload");
      return;
    }

    // Clear consumed payload so next alarm is independent
    await this.ctx.storage.delete("alarm:payload");

    await this.dispatchTask(task, retryCount);
  }

  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);

    switch (url.pathname) {
      case "/enqueue":
        return this.handleEnqueue(request);
      case "/health":
        return new Response(JSON.stringify({ status: "ok", doId: this.ctx.id }), {
          headers: { "Content-Type": "application/json" },
        });
      default:
        return new Response("Not Found", { status: 404 });
    }
  }

  // ── Event-based / manual enqueue ─────────────────────────────────────────

  private async handleEnqueue(request: Request): Promise<Response> {
    try {
      const body = await request.json<{ taskId: string; trigger?: string; payload?: unknown }>();
      const { taskId, trigger = "event", payload } = body;

      if (!taskId) {
        return new Response(JSON.stringify({ error: "Missing taskId" }), { status: 400 });
      }

      const task = await this.getTask(taskId);
      if (!task) {
        return new Response(JSON.stringify({ error: "Task not found" }), { status: 404 });
      }

      if (!task.enabled) {
        return new Response(JSON.stringify({ error: "Task disabled" }), { status: 409 });
      }

      const correlationId = crypto.randomUUID();
      await this.markTaskRunning(task.id);
      await this.logExecution(task, trigger, 0, correlationId, payload);

      // Fire-and-forget dispatch
      this.dispatchTask(task, 0).catch((e) =>
        console.error(`[SchedulerDO] Enqueue dispatch error (${taskId}):`, e)
      );

      return new Response(JSON.stringify({ queued: true, taskId, correlationId }), {
        headers: { "Content-Type": "application/json" },
      });
    } catch (error: any) {
      return new Response(JSON.stringify({ error: error.message }), { status: 500 });
    }
  }

  // ── Core dispatch ────────────────────────────────────────────────────────

  private async dispatchTask(task: ScheduledTask, retryCount: number): Promise<void> {
    const correlationId = crypto.randomUUID();

    await this.markTaskRunning(task.id);
    await this.logExecution(task, "scheduled", retryCount, correlationId);

    try {
      const result = await this.invokeCapability(task, correlationId);

      await this.markTaskCompleted(task.id);
      await this.logExecution(task, "completed", retryCount, correlationId, result);
      await this.scheduleNext(task);
      console.log(`[SchedulerDO] Task ${task.id} completed successfully`);
    } catch (error: any) {
      const errorMsg = error?.message || "Unknown execution error";
      const maxRetries = task.retryPolicy?.maxRetries ?? 3;

      if (retryCount < maxRetries) {
        const delayMs = this.calculateBackoff(retryCount, task.retryPolicy);
        console.warn(
          `[SchedulerDO] Task ${task.id} failed, retry ${retryCount + 1}/${maxRetries} in ${delayMs}ms: ${errorMsg}`
        );

        await this.ctx.storage.put("alarm:payload", {
          taskId: task.id,
          scheduledAt: new Date().toISOString(),
          retryCount: retryCount + 1,
        });

        await this.markTaskFailed(task.id, `Retry ${retryCount + 1} scheduled: ${errorMsg}`);
        this.stateAlarm(Date.now() + delayMs, { retryCount: retryCount + 1 });

        await this.logExecution(task, "failed", retryCount, correlationId, null, errorMsg);
      } else {
        console.error(`[SchedulerDO] Task ${task.id} exhausted retries: ${errorMsg}`);
        await this.markTaskFailed(task.id, `Max retries exceeded: ${errorMsg}`);
        await this.logExecution(task, "failed", retryCount, correlationId, null, errorMsg);
        await this.routeToDLQ(task, errorMsg);
      }
    }
  }

  // ── Capability invocation ────────────────────────────────────────────────

  private async invokeCapability(task: ScheduledTask, correlationId: string): Promise<unknown> {
    const baseUrl = (service: Fetcher) =>
      service ? "http://task-management" : "http://task-management";

    const invoke = async (url: string) => {
      const resp = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          capability: task.capability,
          args: {
            ...task.input,
            taskId: task.id,
            correlationId,
          },
          context: {
            tenantId: task.tenantId,
            userId: task.ownerId,
            correlationId,
          },
        }),
        signal: AbortSignal.timeout(task.timeoutSeconds * 1000),
      });

      if (!resp.ok) {
        throw new Error(`Capability invocation HTTP ${resp.status}: ${await resp.text()}`);
      }

      const result = (await resp.json()) as { result?: unknown; error?: string };
      if (result.error) throw new Error(result.error);
      return result.result;
    };

    // Try task-management directly, then MCP pool
    try {
      return await invoke(`${baseUrl(this.env.TASK_MANAGEMENT)}/invoke`);
    } catch (e) {
      if (this.env.MCP_POOL) {
        try {
          return await invoke(`${baseUrl(this.env.MCP_POOL)}/invoke`);
        } catch (e2) {
          throw e2;
        }
      }
      throw e;
    }
  }

  // ── Scheduling ───────────────────────────────────────────────────────────

  private async scheduleNext(task: ScheduledTask): Promise<void> {
    if (!task.enabled) return;

    let nextRunAt: string | null = null;

    if (task.triggerType === "cron" && task.schedule) {
      nextRunAt = this.nextCronRun(task.schedule);
    } else if (task.triggerType === "continuous" && task.pollIntervalSeconds) {
      nextRunAt = new Date(Date.now() + task.pollIntervalSeconds * 1000).toISOString();
    } else if (task.triggerType === "interval" && task.schedule?.startsWith("every ")) {
      const match = task.schedule.match(/every\s+(\d+)(m|h)/);
      if (match) {
        const ms = match[2] === "h" ? parseInt(match[1]) * 60 * 60 * 1000 : parseInt(match[1]) * 60 * 1000;
        nextRunAt = new Date(Date.now() + ms).toISOString();
      }
    }

    if (nextRunAt) {
      const delayMs = new Date(nextRunAt).getTime() - Date.now();
      await this.updateNextRun(task.id, nextRunAt);

      if (delayMs > 0) {
        await this.ctx.storage.put("alarm:payload", {
          taskId: task.id,
          scheduledAt: nextRunAt,
          retryCount: 0,
        });
        await this.ctx.waitUntil(
          (async () => {
            await new Promise((r) => setTimeout(r, delayMs));
            await this.alarm({ retryCount: 0 });
          })()
        );
      } else {
        this.stateAlarm(Date.now() + 1, { retryCount: 0 });
      }

      console.log(`[SchedulerDO] Task ${task.id} next run at ${nextRunAt}`);
    }
  }

  private stateAlarm(ms: number, _opts?: { retryCount?: number }): void {
    // retryCount is stored in DO storage (alarm:payload), not in setAlarm options
    const setPromise = this.ctx.storage.setAlarm(ms);
    this.ctx.waitUntil(setPromise);
  }

  // ── DLQ ──────────────────────────────────────────────────────────────────

  private async routeToDLQ(task: ScheduledTask, error: string): Promise<void> {
    console.error(`[SchedulerDO] Task ${task.id} sent to DLQ: ${error}`);
    try {
      await this.env.DLQ.send({
        taskId: task.id,
        tenantId: task.tenantId,
        capability: task.capability,
        input: task.input,
        error,
        timestamp: new Date().toISOString(),
      });
      await this.markTaskCancelled(task.id);
    } catch (err) {
      console.error(`[SchedulerDO] DLQ send failed for ${task.id}:`, err);
    }
  }

  // ── Data access ──────────────────────────────────────────────────────────

  private async getTask(id: string): Promise<ScheduledTask | null> {
    const row = await this.env.TASK_DB
      .prepare("SELECT * FROM scheduled_tasks WHERE id = ?")
      .bind(id)
      .first<any>();
    if (!row) return null;
    return this.rowToTask(row);
  }

  private async markTaskRunning(id: string): Promise<void> {
    const now = new Date().toISOString();
    await this.env.TASK_DB
      .prepare(
        `UPDATE scheduled_tasks SET status = 'running', last_run_at = ?, total_runs = total_runs + 1, updated_at = ? WHERE id = ?`
      )
      .bind(now, now, id)
      .run();
  }

  private async markTaskCompleted(id: string): Promise<void> {
    await this.env.TASK_DB
      .prepare(`UPDATE scheduled_tasks SET status = 'idle', last_run_status = 'success', updated_at = ? WHERE id = ?`)
      .bind(new Date().toISOString(), id)
      .run();
  }

  private async markTaskFailed(id: string, error: string): Promise<void> {
    const now = new Date().toISOString();
    await this.env.TASK_DB
      .prepare(
        `UPDATE scheduled_tasks SET status = 'failed', last_run_status = 'failed', total_errors = total_errors + 1, last_error = ?, updated_at = ? WHERE id = ?`
      )
      .bind(error, now, id)
      .run();
  }

  private async markTaskCancelled(id: string): Promise<void> {
    const now = new Date().toISOString();
    await this.env.TASK_DB
      .prepare(`UPDATE scheduled_tasks SET status = 'paused', enabled = 0, updated_at = ? WHERE id = ?`)
      .bind(now, id)
      .run();
  }

  private async updateNextRun(id: string, nextRunAt: string): Promise<void> {
    await this.env.TASK_DB
      .prepare("UPDATE scheduled_tasks SET next_run_at = ?, updated_at = ? WHERE id = ?")
      .bind(nextRunAt, new Date().toISOString(), id)
      .run();
  }

  private async logExecution(
    task: ScheduledTask,
    status: string,
    retryAttempt: number,
    correlationId: string,
    resultSnapshot?: unknown,
    errorMessage?: string,
  ): Promise<void> {
    const id = crypto.randomUUID();
    await this.env.TASK_DB
      .prepare(
        `INSERT INTO task_execution_log (id, task_id, tenant_id, status, trigger, input_snapshot, result_snapshot, started_at, completed_at, duration_ms, error_message, retry_attempt, correlation_id, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .bind(
        id,
        task.id,
        task.tenantId,
        status,
        retryAttempt === 0 && status === "scheduled" ? "scheduled" : "manual",
        JSON.stringify(task.input),
        resultSnapshot !== undefined ? JSON.stringify(resultSnapshot) : null,
        new Date().toISOString(),
        status === "scheduled" ? null : new Date().toISOString(),
        status === "scheduled" ? null : 0,
        errorMessage || null,
        retryAttempt,
        correlationId,
        new Date().toISOString(),
      )
      .run();
  }

  // ── Utilities ────────────────────────────────────────────────────────────

  private calculateBackoff(retryCount: number, retryPolicy?: { backoff?: string; initialDelayMs?: number; maxDelayMs?: number }): number {
    const backoff = retryPolicy?.backoff || "exponential";
    const initialDelayMs = retryPolicy?.initialDelayMs || 5000;
    const maxDelayMs = retryPolicy?.maxDelayMs || 60000;

    let delay: number;
    if (backoff === "exponential") {
      delay = initialDelayMs * Math.pow(2, retryCount);
    } else if (backoff === "linear") {
      delay = initialDelayMs * (retryCount + 1);
    } else {
      delay = initialDelayMs;
    }

    return Math.min(delay, maxDelayMs);
  }

  private nextCronRun(cronExpr: string): string {
    try {
      const parts = cronExpr.split(" ").map((p) => parseInt(p, 10));
      const now = new Date();
      let next = new Date(now);

      if (parts.length === 5) {
        next.setMinutes(parts[0] ?? next.getMinutes(), 0, 0);
        next.setHours(parts[1] ?? next.getHours());
        if (next <= now) {
          next.setDate(next.getDate() + 1);
          next.setHours(parts[1] ?? 0, parts[0] ?? 0, 0, 0);
        }
      } else {
        next = new Date(now.getTime() + 60 * 60 * 1000);
      }

      return next.toISOString();
    } catch {
      const next = new Date(Date.now() + 60 * 60 * 1000);
      return next.toISOString();
    }
  }

  private rowToTask(row: any): ScheduledTask {
    return {
      id: row.id as string,
      name: row.name as string,
      tenantId: row.tenant_id as string,
      workspaceId: row.workspace_id as string | null,
      ownerId: row.owner_id as string,
      triggerType: row.trigger_type as ScheduledTask["triggerType"],
      schedule: row.schedule as string | null,
      eventPattern: row.event_pattern as string | null,
      eventFilter: row.event_filter ? JSON.parse(row.event_filter) : null,
      conditionJson: row.condition_json ? JSON.parse(row.condition_json) : null,
      pollIntervalSeconds: row.poll_interval_seconds as number | null,
      templateId: row.template_id as string | null,
      capability: row.capability as string,
      input: JSON.parse(row.input_json as string),
      governancePolicy: row.governance_policy as string,
      retryPolicy: JSON.parse(row.retry_policy_json as string),
      timeoutSeconds: row.timeout_seconds as number,
      enabled: row.enabled === 1,
      status: row.status as ScheduledTask["status"],
      lastRunAt: row.last_run_at as string | null,
      nextRunAt: row.next_run_at as string | null,
      lastRunStatus: row.last_run_status as ScheduledTask["lastRunStatus"],
      totalRuns: row.total_runs as number,
      totalErrors: row.total_errors as number,
      lastError: row.last_error as string | null,
      createdAt: row.created_at as string,
      updatedAt: row.updated_at as string,
    };
  }
}
