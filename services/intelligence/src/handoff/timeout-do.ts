/**
 * HandoffTimeoutDO — Independent AWAITING_OUTCOME Timeout Guard.
 *
 * A per-package Durable Object instance created on EXECUTING → AWAITING_OUTCOME transition.
 * Schedules a CF DO alarm at now + configurable_timeout (default 1h, tenant-policy overridable).
 *
 * On alarm:
 * - If package still in AWAITING_OUTCOME: transition to FAILED (external) or escalate (CZ)
 * - If package already moved: no-op (outcome arrived before timeout)
 *
 * Timeout is INDEPENDENT of governance token expiry (Requirement 7.5).
 */

import { DurableObject } from "cloudflare:workers";

interface TimeoutEnv {
  D1: D1Database;
}

interface TimeoutState {
  package_id: string;
  tenant_id: string;
  tenant_class: "customer_zero" | "external";
  timeout_seconds: number;
}

export class HandoffTimeoutDO extends DurableObject<TimeoutEnv> {
  constructor(state: DurableObjectState, env: TimeoutEnv) {
    super(state, env);
  }

  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === "/schedule" && request.method === "POST") {
      const body = (await request.json()) as TimeoutState;

      // Store package metadata for alarm handler
      await this.ctx.storage.put("timeout_state", body);

      // Schedule alarm
      const alarmTime = Date.now() + body.timeout_seconds * 1000;
      await this.ctx.storage.setAlarm(alarmTime);

      return new Response(
        JSON.stringify({
          scheduled: true,
          package_id: body.package_id,
          alarm_at: new Date(alarmTime).toISOString(),
        }),
        { headers: { "Content-Type": "application/json" } }
      );
    }

    if (url.pathname === "/cancel" && request.method === "POST") {
      // Cancel alarm (outcome arrived before timeout)
      await this.ctx.storage.deleteAlarm();
      await this.ctx.storage.delete("timeout_state");

      return new Response(JSON.stringify({ cancelled: true }), {
        headers: { "Content-Type": "application/json" },
      });
    }

    return new Response("Not Found", { status: 404 });
  }

  async alarm(): Promise<void> {
    const state = await this.ctx.storage.get<TimeoutState>("timeout_state");
    if (!state) return; // Already cancelled or processed

    const { package_id, tenant_id, tenant_class } = state;

    // Check if package is still in AWAITING_OUTCOME
    const pkg = await this.env.D1.prepare(`SELECT state FROM handoff_packages WHERE package_id = ?`)
      .bind(package_id)
      .first<{ state: string }>();

    if (!pkg || pkg.state !== "AWAITING_OUTCOME") {
      // Already moved on — outcome arrived before alarm
      await this.ctx.storage.delete("timeout_state");
      return;
    }

    if (tenant_class === "customer_zero") {
      // Customer Zero: notify escalation per policy (no hard fail)
      console.warn(
        JSON.stringify({
          event: "handoff_timeout",
          action: "cz_escalation",
          package_id,
          tenant_id,
          timestamp: new Date().toISOString(),
        })
      );
      // Future: emit signal via INTELLIGENCE binding for CZ escalation queue
      return;
    }

    // External tenant: hard fail with outcome_timeout reason
    const now = new Date().toISOString();
    const logId = `stl-timeout-${Date.now()}`;

    await this.env.D1.prepare(
      `INSERT INTO handoff_state_log (id, package_id, from_state, to_state, actor, reason, occurred_at)
       VALUES (?, ?, 'AWAITING_OUTCOME', 'FAILED', 'timeout_do', 'outcome_timeout', ?)`
    )
      .bind(logId, package_id, now)
      .run();

    await this.env.D1.prepare(
      `UPDATE handoff_packages SET state = 'FAILED', updated_at = ? WHERE package_id = ?`
    )
      .bind(now, package_id)
      .run();

    console.error(
      JSON.stringify({
        event: "handoff_timeout",
        action: "failed_external",
        package_id,
        tenant_id,
        reason: "outcome_timeout",
        timestamp: now,
      })
    );

    // Cleanup
    await this.ctx.storage.delete("timeout_state");
  }
}
