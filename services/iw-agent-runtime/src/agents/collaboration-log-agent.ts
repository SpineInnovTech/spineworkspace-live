import { Agent, callable } from "agents";
import type { Env } from "../types";
import { redactTriageText } from "./triage-agent";

export interface CollaborationMessage {
  from: string;
  to: string;
  message: string;
  sent_at: string;
}

export interface CollaborationBrief {
  topic: string;
  participants: string[];
  decisions: string[];
  commitments: string[];
  risks: string[];
  open_questions: string[];
  evidence_refs: string[];
  confidence_state: "high_confidence" | "medium_confidence" | "low_confidence";
  review_required: boolean;
  redactions_applied: number;
}

interface Collaboration {
  id: string;
  topic: string;
  status: "open" | "paused" | "complete";
  messages: CollaborationMessage[];
  created_at: string;
  updated_at: string;
}

interface CollaborationLogState {
  collaborations: Collaboration[];
  updated_at: string;
}

export function synthesizeCollaborationBrief(
  topic: string,
  messages: CollaborationMessage[]
): CollaborationBrief {
  let redactionsApplied = 0;
  const participants = new Set<string>();
  const decisions: string[] = [];
  const commitments: string[] = [];
  const risks: string[] = [];
  const openQuestions: string[] = [];
  const evidenceRefs = new Set<string>();

  for (const m of messages) {
    participants.add(m.from);
    if (m.to) participants.add(m.to);
    const { sanitized, redactionsApplied: count } = redactTriageText(m.message);
    redactionsApplied += count;

    // Extract inline evidence/entity refs (e.g. account:acc-1, deal:d-2, sig:s-3, kpi:nrr)
    const refMatches = sanitized.match(/\b(?:account|deal|ticket|sig|signal|kpi|work|goal|doc|kb):[A-Za-z0-9_.-]+\b/gi);
    if (refMatches) {
      for (const ref of refMatches) evidenceRefs.add(ref);
    }

    const sentences = sanitized
      .split(/(?<=[.!?])\s+|\n+/)
      .map((s) => s.trim())
      .filter(Boolean);

    for (const sentence of sentences) {
      if (/\b(decided|agreed|approved|confirmed|selected|resolved to)\b/i.test(sentence)) {
        decisions.push(`[${m.from}] ${sentence}`);
      } else if (/\b(will|commit|action item|owner:|assigned to|by friday|by tomorrow|next step)\b/i.test(sentence)) {
        commitments.push(`[${m.from}] ${sentence}`);
      } else if (/\b(risk|blocker|blocked|warning|at-risk|churn|delay|concern|vulnerability)\b/i.test(sentence)) {
        risks.push(`[${m.from}] ${sentence}`);
      } else if (sentence.endsWith("?") || /\b(open question|unclear|tbd|need to verify)\b/i.test(sentence)) {
        openQuestions.push(`[${m.from}] ${sentence}`);
      }
    }
  }

  const structuredSignalCount =
    decisions.length + commitments.length + risks.length + openQuestions.length;
  const confidence_state: CollaborationBrief["confidence_state"] =
    messages.length > 0 && structuredSignalCount >= 2 && evidenceRefs.size > 0
      ? "high_confidence"
      : messages.length > 0 && structuredSignalCount >= 1
        ? "medium_confidence"
        : "low_confidence";

  return {
    topic,
    participants: [...participants],
    decisions,
    commitments,
    risks,
    open_questions: openQuestions,
    evidence_refs: [...evidenceRefs],
    confidence_state,
    review_required: confidence_state === "low_confidence" || risks.length > 0 || redactionsApplied > 0,
    redactions_applied: redactionsApplied,
  };
}

/**
 * Collaboration Log Agent
 * Lightweight multi-agent collaboration surface. Records threads between runtime
 * agents and summarizes outcomes into structured CollaborationBriefs.
 */
export class CollaborationLogAgent extends Agent<Env, CollaborationLogState> {
  initialState: CollaborationLogState = {
    collaborations: [],
    updated_at: new Date().toISOString(),
  };

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    this.sql`
      CREATE TABLE IF NOT EXISTS collaborations (
        id TEXT PRIMARY KEY,
        topic TEXT,
        status TEXT,
        messages_json TEXT,
        created_at TEXT,
        updated_at TEXT
      )
    `;
  }

  @callable()
  async startCollaboration(params: { topic: string; with_agents?: string[] }) {
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    const collaboration: Collaboration = {
      id,
      topic: params.topic,
      status: "open",
      messages: [],
      created_at: now,
      updated_at: now,
    };

    this.sql`
      INSERT INTO collaborations (id, topic, status, messages_json, created_at, updated_at)
      VALUES (${id}, ${params.topic}, ${"open"}, ${JSON.stringify([])}, ${now}, ${now})
    `;

    this.setState({
      ...this.state,
      collaborations: [collaboration, ...this.state.collaborations].slice(0, 20),
      updated_at: now,
    });

    return { collaboration_id: id, status: "open" };
  }

  @callable()
  async sendMessage(params: {
    collaboration_id: string;
    from: string;
    to: string;
    message: string;
  }) {
    const now = new Date().toISOString();
    const { sanitized } = redactTriageText(params.message);
    const message: CollaborationMessage = {
      from: params.from,
      to: params.to,
      message: sanitized,
      sent_at: now,
    };

    const collab = this.state.collaborations.find((c) => c.id === params.collaboration_id);
    if (!collab) {
      return { error: "collaboration not found" };
    }

    const updated: Collaboration = {
      ...collab,
      messages: [...collab.messages, message],
      updated_at: now,
    };

    this.sql`
      UPDATE collaborations
      SET messages_json = ${JSON.stringify(updated.messages)}, updated_at = ${now}
      WHERE id = ${params.collaboration_id}
    `;

    const collaborations = this.state.collaborations.map((c) =>
      c.id === params.collaboration_id ? updated : c
    );
    this.setState({ ...this.state, collaborations, updated_at: now });

    return { sent: true, collaboration: updated };
  }

  @callable()
  async summarize(collaboration_id: string) {
    const collab = this.state.collaborations.find((c) => c.id === collaboration_id);
    if (!collab) {
      return { error: "collaboration not found" };
    }

    const messages = collab.messages.slice(-20);
    const brief = synthesizeCollaborationBrief(collab.topic, messages);
    const summary =
      messages.length === 0
        ? "No messages yet."
        : `Thread "${collab.topic}" (${messages.length} messages across ${brief.participants.join(", ")}): ${brief.decisions.length} decisions, ${brief.commitments.length} commitments, ${brief.risks.length} risks, ${brief.open_questions.length} open questions.`;

    return {
      collaboration_id,
      summary,
      message_count: messages.length,
      brief,
    };
  }

  @callable()
  async listCollaborations() {
    return { collaborations: this.state.collaborations.slice(0, 10) };
  }
}
