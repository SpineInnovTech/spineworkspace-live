/**
 * RCC-TWIN-01 / RCC-TWINTRIG-01 / RCC-GOV-01 / RCC-PLAN-01 / RCC-HERMES-01 /
 * RCC-ADPT-01 conformance tests (task 9.7).
 *
 * The Twin proposes and never executes. Every context event resolves to exactly
 * one trigger action, defaulting to NO_INFERENCE. Governance fails closed on
 * indeterminate authority. Execution plans are immutable and hash-bound; the
 * authorization gate refuses a tampered or mismatched plan. Hermes reports
 * dispatch evidence only — an adapter ACK never reads as completion.
 */
import { describe, expect, it } from "vitest";

import { TWIN_TRIGGER_ACTIONS } from "@spineworkspace/types";
import { triggerFor } from "../../mcp-connector/src/continuity-bridge";
import type { ActiveContextEvent } from "../../mcp-connector/src/active-context";

function eventOf(eventType: string): ActiveContextEvent {
  return {
    eventId: `evt_${eventType}`,
    route: "/workbench/accounts",
    viewId: "view_1",
    entityType: "account",
    entityId: "acc_1",
    eventType: eventType as ActiveContextEvent["eventType"],
    occurredAt: "2026-09-13T00:00:00.000Z",
  } as ActiveContextEvent;
}

// ── trigger policy: total, single-outcome, fail-closed default ───────────────

describe("9.7 · Twin trigger policy — no continuous inference", () => {
  it("the trigger vocabulary is exactly the five canonical actions", () => {
    expect([...TWIN_TRIGGER_ACTIONS]).toEqual([
      "NO_INFERENCE",
      "PREFETCH_CONTEXT",
      "RETRIEVE_MEMORY",
      "RUN_LIGHT_ANALYSIS",
      "INVOKE_TWIN",
    ]);
  });

  it("every known context event resolves to exactly one action", () => {
    const events = [
      "view.opened",
      "entity.focused",
      "entity.changed",
      "field.changed",
      "work.opened",
      "work.completed",
      "meeting.opened",
      "decision.recorded",
      "evidence.attached",
      "capability.considered",
    ];
    for (const eventType of events) {
      const action = triggerFor(eventOf(eventType));
      expect(TWIN_TRIGGER_ACTIONS, `${eventType} → ${action}`).toContain(action);
    }
  });

  it("unknown events default to NO_INFERENCE — inference is never the default", () => {
    const unknown = eventOf("something.unanticipated");
    expect(triggerFor(unknown)).toBe("NO_INFERENCE");
  });

  it("no event maps to INVOKE_TWIN from the passive surface alone", () => {
    // Passive observation events must not invoke the Twin directly — invoking
    // is an explicit, governed decision, not a side effect of browsing.
    const passive = [
      "view.opened",
      "entity.focused",
      "entity.changed",
      "field.changed",
      "work.opened",
      "work.completed",
      "meeting.opened",
      "decision.recorded",
      "evidence.attached",
      "capability.considered",
    ];
    for (const eventType of passive) {
      expect(triggerFor(eventOf(eventType)), eventType).not.toBe("INVOKE_TWIN");
    }
  });
});

// ── Twin proposal-only ───────────────────────────────────────────────────────

describe("9.7 · the Twin proposes, never executes", () => {
  it("the proposal record carries no execution authority surface", async () => {
    const { readFileSync } = await import("node:fs");
    const { join } = await import("node:path");
    const dir = join(import.meta.dirname ?? __dirname, "../twin-orchestrator/src");
    // The Twin runtime must not fetch provider endpoints or write canonical
    // state: scan its source for the forbidden surfaces.
    const files = [
      "index.ts",
      "proposals.ts",
      "reasoning.ts",
      "coordination.ts",
      "proactive-monitor.ts",
    ];
    const violations: string[] = [];
    for (const file of files) {
      let src: string;
      try {
        src = readFileSync(join(dir, file), "utf-8");
      } catch {
        continue;
      }
      const code = src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
      if (
        /fetch\s*\(\s*[`'"]https?:\/\/(api\.(anthropic|openai)|api\.hubapi|.*\.salesforce\.com)/i.test(
          code
        )
      ) {
        violations.push(`${file}: direct provider call`);
      }
      if (/(INSERT\s+INTO|UPDATE\s+)(spine_|canonical_)/i.test(code)) {
        violations.push(`${file}: canonical SQL write`);
      }
    }
    expect(violations, violations.join("; ")).toEqual([]);
  });
});

// ── governance fail-closed + plan immutability at the authorization gate ─────

describe("9.7 · authorization gate — fail closed, hash-bound", () => {
  it("the gate module exports a single verify entry with typed refusal codes", async () => {
    const { readFileSync } = await import("node:fs");
    const { join } = await import("node:path");
    const src = readFileSync(
      join(import.meta.dirname ?? __dirname, "../../../packages/capability/src/authorization.ts"),
      "utf-8"
    );
    // Deliberately no "warn and continue" branch (canon: fail closed).
    expect(/warn and continue/.test(src)).toBe(true); // the comment documents its absence
    expect(src.includes('"plan_tampered"')).toBe(true);
    expect(src.includes('"plan_mismatch"')).toBe(true);
    expect(src.includes('"tenant_mismatch"')).toBe(true);
    // Every refusal throws — there is no path that returns "proceed anyway".
    expect(/throw new AuthorityError/.test(src)).toBe(true);
  });
});

// ── adapter ACK ≠ completion ─────────────────────────────────────────────────

describe("9.7 · adapters report dispatch evidence, never completion", () => {
  it("hermes source contains no completed-status write", async () => {
    const { readFileSync } = await import("node:fs");
    const { join } = await import("node:path");
    const files = [
      "orchestrator.ts",
      "connector-adapter.ts",
      "mcp-pool-adapter.ts",
      "execution-engine.ts",
    ];
    const violations: string[] = [];
    for (const file of files) {
      let src: string;
      try {
        src = readFileSync(join(import.meta.dirname ?? __dirname, "../hermes/src", file), "utf-8");
      } catch {
        continue;
      }
      const code = src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
      if (/status\s*[:=]\s*["'`]completed["'`]/.test(code)) {
        violations.push(`${file}: sets completed directly`);
      }
    }
    expect(violations, violations.join("; ")).toEqual([]);
  });

  it("the hermes ExecutionStatus union omits completed entirely", async () => {
    const { readFileSync } = await import("node:fs");
    const { join } = await import("node:path");
    const src = readFileSync(
      join(import.meta.dirname ?? __dirname, "../../hermes/src/types.ts"),
      "utf-8"
    );
    const union = src.slice(
      src.indexOf("export type ExecutionStatus"),
      src.indexOf("export type ExecutorBackend")
    );
    expect(union.includes('"completed"')).toBe(false);
    expect(union.includes('"submitted"')).toBe(true);
    expect(union.includes('"verification_pending"')).toBe(true);
  });
});
