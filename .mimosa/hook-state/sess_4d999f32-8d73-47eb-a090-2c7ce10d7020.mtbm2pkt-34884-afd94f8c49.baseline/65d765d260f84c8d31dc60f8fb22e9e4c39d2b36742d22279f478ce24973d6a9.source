import { Agent, callable } from "agents";
import type { Env } from "../types";

interface TuningRun {
  id: string;
  tenant_id: string;
  user_id?: string;
  target: "profile" | "prompt" | "model";
  feedback?: string;
  outcome?: "better" | "same" | "worse";
  applied_at: string;
}

interface AutotunerState {
  tenant_id: string;
  runs: TuningRun[];
  patterns: string[];
  updated_at: string;
}

/**
 * Adaptive Autotuner Agent
 * Collects Twin feedback and outcome signals, then recommends or applies small
 * adjustments to the learned Twin profile, system prompt tone, or default model.
 * It never touches canonical truth directly; recommendations are emitted as
 * memory pipeline signals and surfaced to the user for approval.
 */
export class AdaptiveAutotunerAgent extends Agent<Env, AutotunerState> {
  initialState: AutotunerState = {
    tenant_id: "iw-customer-zero",
    runs: [],
    patterns: [],
    updated_at: new Date().toISOString(),
  };

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    this.sql`
      CREATE TABLE IF NOT EXISTS tuning_runs (
        id TEXT PRIMARY KEY,
        tenant_id TEXT,
        user_id TEXT,
        target TEXT,
        feedback TEXT,
        outcome TEXT,
        applied_at TEXT
      )
    `;
  }

  @callable()
  async init(tenantId: string) {
    this.setState({
      ...this.state,
      tenant_id: tenantId,
      updated_at: new Date().toISOString(),
    });
  }

  @callable()
  async recordFeedback(params: {
    user_id?: string;
    target: "profile" | "prompt" | "model";
    feedback: string;
    outcome?: "better" | "same" | "worse";
  }) {
    const tenantId = this.state.tenant_id || this.env.DEFAULT_TENANT_ID;
    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    this.sql`
      INSERT INTO tuning_runs (id, tenant_id, user_id, target, feedback, outcome, applied_at)
      VALUES (
        ${id},
        ${tenantId},
        ${params.user_id || null},
        ${params.target},
        ${params.feedback},
        ${params.outcome || null},
        ${now}
      )
    `;

    const run: TuningRun = {
      id,
      tenant_id: tenantId,
      user_id: params.user_id,
      target: params.target,
      feedback: params.feedback,
      outcome: params.outcome,
      applied_at: now,
    };

    const patterns = this.updatePatterns(this.state.patterns, params.feedback, params.outcome);
    this.setState({
      ...this.state,
      runs: [run, ...this.state.runs].slice(0, 50),
      patterns,
      updated_at: now,
    });

    return { recorded: true, id, recommendation: this.recommend(params.target) };
  }

  @callable()
  async recommend(target: "profile" | "prompt" | "model") {
    const tenantId = this.state.tenant_id || this.env.DEFAULT_TENANT_ID;
    const runs = this.state.runs.filter((r) => r.target === target);
    const better = runs.filter((r) => r.outcome === "better").length;
    const worse = runs.filter((r) => r.outcome === "worse").length;

    if (target === "model") {
      return {
        tenantId,
        target,
        current_model: this.env.DEFAULT_CHAT_MODEL,
        suggestion:
          worse > better
            ? "Consider switching to a higher-capacity model for complex reasoning."
            : "Current model is performing adequately.",
      };
    }

    return {
      tenantId,
      target,
      recent_runs: runs.length,
      better,
      worse,
      patterns: this.state.patterns.slice(0, 5),
      suggestion: "See detailed recommendation in Twin learned profile after approval.",
    };
  }

  @callable()
  async getState() {
    return this.state;
  }

  private updatePatterns(
    existing: string[],
    feedback: string,
    outcome?: "better" | "same" | "worse"
  ): string[] {
    const hint = outcome === "better" ? "keep" : outcome === "worse" ? "avoid" : "note";
    const phrase = feedback.length > 80 ? feedback.slice(0, 80) + "..." : feedback;
    return [`[${hint}] ${phrase}`, ...existing].slice(0, 10);
  }
}
