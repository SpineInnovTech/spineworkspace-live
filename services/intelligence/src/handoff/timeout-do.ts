/**
 * HandoffTimeoutDO — Independent AWAITING_OUTCOME Timeout Guard
 *
 * Separate from TenantBrainDO (which handles 15-min HITL approval timeouts).
 * This DO is per-package, created on EXECUTING → AWAITING_OUTCOME transition.
 * Default timeout: 1h (tenant-configurable via tenant_config.awaiting_outcome_timeout_seconds).
 *
 * On alarm fire:
 * - External tenant: transition to FAILED (outcome_timeout)
 * - Customer Zero: may escalate per CZ policy, still logs/audits
 *
 * Phase 6 Task 25
 * Requirements: 7.5, 7.6, 7.7
 */

import { DurableObject } from "cloudflare:workers";
import { transitionTo } from "./state-machine";
import { getTenantClass } from "../tenant";

interface TimeoutState {
  package_id: string;
  tenant_id: string;
  timeout_seconds: number;
}

export class HandoffTimeoutDO extends DurableObject {
  /**
   * Schedule a timeout alarm for a handoff package.
   * Called when package transitions to AWAITING_OUTCOME.
   */
  async scheduleTimeout(state: TimeoutState): Promise<void> {
    await this.ctx.storage.put("package_state", state);
    const alarmTime = Date.now() + state.timeout_seconds * 1000;
    await this.ctx.storage.setAlarm(alarmTime);

    console.log(JSON.stringify({
      event: "handoff_timeout_scheduled",
      package_id: state.package_id,
      tenant_id: state.tenant_id,
      timeout_seconds: state.timeout_seconds,
      fires_at: new Date(alarmTime).toISOString(),
      timestamp: new Date().toISOString(),
    }));
  }

  /**
   * Cancel a pending timeout (called when outcome arrives before alarm).
   */
  async cancelTimeout(): Promise<void> {
    const state = await this.ctx.storage.get<TimeoutState>("package_state");
    await this.ctx.storage.deleteAlarm();
    await this.ctx.storage.deleteAll();

<<<<<<< HEAD
    if (state) {
      console.log(JSON.stringify({
        event: "handoff_timeout_cancelled",
        package_id: state.package_id,
        tenant_id: state.tenant_id,
        reason: "outcome_received",
        timestamp: new Date().toISOString(),
      }));
    }
  }

  /**
   * Alarm handler — fires when outcome timeout expires.
   */
  async alarm(): Promise<void> {
    const state = await this.ctx.storage.get<TimeoutState>("package_state");
    if (!state) return; // Already cancelled or cleaned up

    const { package_id, tenant_id } = state;
    const now = new Date().toISOString();

    // Check tenant class
    const tenantClass = await getTenantClass(tenant_id, this.env as any);

    if (tenantClass === "customer_zero") {
      // CZ: log escalation but don't auto-fail (CZ policy may differ)
      console.warn(JSON.stringify({
        event: "handoff_timeout_cz_escalation",
        package_id,
        tenant_id,
        tenant_class: "customer_zero",
        action: "escalate_per_policy",
        timestamp: now,
      }));
      // CZ escalation logic can be extended here
=======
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
>>>>>>> origin/docs/continuity-bridge-standards
      return;
    }

    // External tenant: hard fail with outcome_timeout
    const result = await transitionTo(
      (this.env as any).D1,
      package_id,
      "FAILED",
      "timeout_do",
      "outcome_timeout"
    );

<<<<<<< HEAD
    console.log(JSON.stringify({
      event: "handoff_timeout_fired",
      package_id,
      tenant_id,
      tenant_class: tenantClass,
      transition_success: result.success,
      reason: "outcome_timeout",
      timestamp: now,
    }));
=======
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
>>>>>>> origin/docs/continuity-bridge-standards

    // Cleanup
    await this.ctx.storage.deleteAll();
  }

  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);
    const action = url.pathname.split("/").pop();

    if (action === "schedule" && request.method === "POST") {
      const body = await request.json() as TimeoutState;
      await this.scheduleTimeout(body);
      return new Response(JSON.stringify({ scheduled: true }), { status: 200 });
    }

    if (action === "cancel" && request.method === "POST") {
      await this.cancelTimeout();
      return new Response(JSON.stringify({ cancelled: true }), { status: 200 });
    }

    return new Response("Not Found", { status: 404 });
  }
}
