import { Agent, callable } from "agents";
import { requireAgentTenantId } from "../bound-identity";
import type { Env, SessionLogParams } from "../types";
import { emitTriageInput } from "../ecosystem";

interface TriageRule {
  id: string;
  pattern: string; // simple substring match for now
  priority: number;
  route: "memory" | "proposal" | "signal" | "governance";
}

interface TriageItem {
  id: string;
  kind: SessionLogParams["kind"];
  content: string;
  route: TriageRule["route"];
  status: "open" | "resolved" | "escalated";
  created_at: string;
  resolved_at?: string;
}

interface TriageState {
  tenant_id: string;
  rules: TriageRule[];
  items: TriageItem[];
  last_sweep_at?: string;
  updated_at: string;
}

/**
 * Triage Agent
 * Classifies inbound signals ( Twin outputs, connector events, user actions) and
 * routes them to the governed write path (memory pipeline), proposals, tenant
 * signals or governance approvals. Lightweight classifier; heavy governance stays
 * in Pipeline/TenantBrainDO.
 */
export class TriageAgent extends Agent<Env, TriageState> {
  initialState: TriageState = {
    tenant_id: "",
    rules: [
      { id: "approval", pattern: "approve", priority: 100, route: "governance" },
      { id: "decision", pattern: "decide", priority: 90, route: "proposal" },
      { id: "signal", pattern: "signal", priority: 50, route: "signal" },
    ],
    items: [],
    updated_at: new Date().toISOString(),
  };

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    this.sql`
      CREATE TABLE IF NOT EXISTS triage_items (
        id TEXT PRIMARY KEY,
        tenant_id TEXT,
        kind TEXT,
        content TEXT,
        route TEXT,
        status TEXT,
        created_at TEXT,
        resolved_at TEXT
      )
    `;
  }

  async onStart() {
    await this.scheduleEvery(60, "sweep", { kind: "scheduled" });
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
  async triage(input: {
    kind: SessionLogParams["kind"];
    content: string;
    source?: string;
    metadata?: Record<string, unknown>;
  }) {
    const tenantId = requireAgentTenantId(this.state.tenant_id, "triage-agent");
    const itemId = crypto.randomUUID();
    const now = new Date().toISOString();
    const kind = input.kind || "twin_session";

    const route = this.classify(input.content);

    this.sql`
      INSERT INTO triage_items (id, tenant_id, kind, content, route, status, created_at)
      VALUES (${itemId}, ${tenantId}, ${kind}, ${input.content}, ${route}, ${"open"}, ${now})
    `;

    const item: TriageItem = {
      id: itemId,
      kind,
      content: input.content,
      route,
      status: "open",
      created_at: now,
    };

    this.setState({
      ...this.state,
      items: [item, ...this.state.items].slice(0, 100),
      updated_at: now,
    });

    // Default path: emit to the memory pipeline. Proposals/governance are emitted
    // separately by callers with explicit intent.
    if (route === "memory" || route === "signal") {
      try {
        await emitTriageInput(this.env, tenantId, {
          session_id: crypto.randomUUID(),
          agent_id: input.source || `triage:${tenantId}`,
          content: input.content,
          kind,
        });
      } catch (err: any) {
        console.error("[TriageAgent] memory pipeline emit failed:", err.message);
      }
    }

    return { itemId, route, status: "open" };
  }

  @callable()
  async addRule(rule: Omit<TriageRule, "id">) {
    const id = crypto.randomUUID();
    const next = [...this.state.rules, { ...rule, id }].sort((a, b) => b.priority - a.priority);
    this.setState({ ...this.state, rules: next, updated_at: new Date().toISOString() });
    return { id, rules: next };
  }

  @callable()
  async resolveItem(params: { item_id: string; action: "resolve" | "escalate" }) {
    const now = new Date().toISOString();
    const status: TriageItem["status"] = params.action === "resolve" ? "resolved" : "escalated";
    this.sql`
      UPDATE triage_items
      SET status = ${status}, resolved_at = ${now}
      WHERE id = ${params.item_id}
    `;
    const updated = this.state.items.map((it) =>
      it.id === params.item_id ? ({ ...it, status, resolved_at: now } as TriageItem) : it
    );
    this.setState({ ...this.state, items: updated, updated_at: now });
    return { item_id: params.item_id, status };
  }

  @callable()
  async getOpenItems() {
    return {
      open: this.state.items.filter((it) => it.status === "open"),
      rules: this.state.rules,
    };
  }

  @callable()
  async sweep(_payload?: { kind?: string }) {
    const tenantId = requireAgentTenantId(this.state.tenant_id, "triage-agent");
    const now = new Date().toISOString();

    // Age out resolved items older than 24h from volatile state
    const cutoff = Date.now() - 24 * 60 * 60 * 1000;
    const fresh = this.state.items.filter(
      (it) =>
        it.status !== "resolved" || new Date(it.resolved_at || it.created_at).getTime() > cutoff
    );

    this.setState({
      ...this.state,
      items: fresh,
      last_sweep_at: now,
      updated_at: now,
    });

    return { tenantId, remaining: fresh.length, swept_at: now };
  }

  private classify(content: string): TriageRule["route"] {
    const lower = content.toLowerCase();
    for (const rule of this.state.rules) {
      if (lower.includes(rule.pattern.toLowerCase())) {
        return rule.route;
      }
    }
    return "memory";
  }
}
