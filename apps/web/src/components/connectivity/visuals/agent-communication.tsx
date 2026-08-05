/**
 * AgentCommunication — Agent-to-agent communication visualizer.
 *
 * Flow: Tools → Triage → Twin → Co-worker → Human → Spine
 * Shows message passing, inbox/outbox, correlation IDs, D1 Log + KV Cache dual-write.
 * Design system: Forest · Paper · Combo tokens.
 */
"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  MessageSquare, Inbox, Send, ArrowRight, ArrowUpRight,
  RotateCcw, CheckCircle2, Zap, Database, HardDrive,
  Cpu, Bot, Shield, Eye, ChevronDown, ChevronUp,
  Hash, Activity, Layers, GitBranch, Package,
} from "lucide-react";
import { cn } from "@/lib/utils";

// ─── Types ─────────────────────────────────────────────────────────────────

type AgentRole = "triage" | "twin" | "coworker";
type MessageType = "request" | "response" | "event" | "heartbeat";
type FlowState = "idle" | "triage-processing" | "twin-contextualizing"
  | "coworker-executing" | "spine-persisting" | "complete";

interface AgentMessage {
  id: string;
  correlationId: string;
  type: MessageType;
  from: AgentRole | "tools" | "user" | "human" | "spine";
  to: AgentRole | "user" | "human" | "spine";
  payload: string;
  timestamp: number;
}

interface InboxEntry { agent: AgentRole; messages: AgentMessage[]; pending: number; processed: number; }
interface DualWrite { d1Log: { status: "idle"|"writing"|"done"; entries: number }; kvCache: { status: "idle"|"writing"|"done"; keys: number }; }

// ─── Constants ─────────────────────────────────────────────────────────────

const AGENT_META: Record<AgentRole, { label: string; icon: React.ElementType; color: string; bgColor: string }> = {
  triage: { label: "Triage", icon: Shield, color: "text-[var(--iw-forest)]", bgColor: "bg-[var(--iw-forest)]/10" },
  twin: { label: "Twin", icon: Bot, color: "text-[var(--iw-forest-bright)]", bgColor: "bg-[var(--iw-forest-bright)]/10" },
  coworker: { label: "Co-worker", icon: Cpu, color: "text-[var(--iw-forest)]", bgColor: "bg-[var(--iw-forest)]/10" },
};

const MSG_META: Record<MessageType, { label: string; icon: React.ElementType; color: string }> = {
  request: { label: "Request", icon: Send, color: "text-[var(--iw-forest)]" },
  response: { label: "Response", icon: ArrowUpRight, color: "text-[var(--iw-forest-bright)]" },
  event: { label: "Event", icon: Zap, color: "text-amber-600" },
  heartbeat: { label: "Heartbeat", icon: Activity, color: "text-[var(--iw-text-muted)]" },
};

// ─── Demo Messages ─────────────────────────────────────────────────────────

const DEMO_MESSAGES: Omit<AgentMessage, "id">[] = [
  { correlationId: "corr-001", type: "request", from: "tools", to: "triage", payload: "Webhook received: new Slack message in #support", timestamp: Date.now() - 5000 },
  { correlationId: "corr-001", type: "event", from: "triage", to: "twin", payload: "Classified: support-request, priority=high", timestamp: Date.now() - 4200 },
  { correlationId: "corr-001", type: "request", from: "twin", to: "coworker", payload: "Execute: draft response with context from last 3 threads", timestamp: Date.now() - 3500 },
  { correlationId: "corr-001", type: "heartbeat", from: "coworker", to: "twin", payload: "Processing... 60% complete", timestamp: Date.now() - 2500 },
  { correlationId: "corr-001", type: "response", from: "coworker", to: "human", payload: "Draft ready: 3 response options for user approval", timestamp: Date.now() - 1800 },
  { correlationId: "corr-001", type: "event", from: "human", to: "spine", payload: "Approved response #2, queued for send", timestamp: Date.now() - 1000 },
];

// ─── Small SVG loader (avoids lucide Loader2 collision) ────────────────────

function Spinner({ className }: { className?: string }) {
  return (
    <svg className={className} xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 12a9 9 0 1 1-6.219-8.56" />
    </svg>
  );
}

// ─── Sub-components ────────────────────────────────────────────────────────

function CorrelationBadge({ id }: { id: string }) {
  return (
    <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-mono bg-[var(--iw-paper-deep)] text-[var(--iw-text-muted)] border border-[var(--iw-border-subtle)]">
      <Hash className="w-2.5 h-2.5" />{id}
    </span>
  );
}

function AgentNode({ role, active }: { role: AgentRole; active?: boolean }) {
  const m = AGENT_META[role];
  return (
    <div className={cn(
      "flex flex-col items-center gap-1.5 p-3 rounded-xl border transition-all duration-300",
      active ? cn("border-[var(--iw-forest)] ring-2 ring-[var(--iw-forest)]/20 shadow-md", m.bgColor) : "border-[var(--iw-border-subtle)] bg-[var(--iw-surface-subtle)]"
    )}>
      <div className={cn("w-10 h-10 rounded-lg flex items-center justify-center", active ? "bg-[var(--iw-forest)] text-white" : m.bgColor)}>
        <m.icon className={cn("w-5 h-5", active ? "text-white" : m.color)} />
      </div>
      <span className="text-xs font-medium text-[var(--iw-text-strong)]">{m.label}</span>
    </div>
  );
}

function MessageCard({ msg, index }: { msg: AgentMessage; index: number }) {
  const m = MSG_META[msg.type];
  return (
    <div className="flex items-start gap-2.5 p-2.5 rounded-lg border border-[var(--iw-border-subtle)] bg-[var(--iw-paper-warm)]/60 hover:border-[var(--iw-forest)]/30 hover:shadow-sm transition-all"
         style={{ animationDelay: `${index * 150}ms` }}>
      <div className={cn(
        "w-6 h-6 rounded flex items-center justify-center shrink-0 mt-0.5",
        msg.type === "request" && "bg-[var(--iw-forest)]/10",
        msg.type === "response" && "bg-[var(--iw-forest-bright)]/10",
        msg.type === "event" && "bg-amber-100",
        msg.type === "heartbeat" && "bg-[var(--iw-paper-deep)]"
      )}>
        <m.icon className={cn("w-3.5 h-3.5", m.color)} />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5 mb-0.5">
          <span className="text-[10px] font-medium text-[var(--iw-text-muted)] uppercase tracking-wider">
            {msg.from} → {msg.to}
          </span>
          <span className={cn("flex items-center gap-1 text-xs", m.color)}>
            <m.icon className="w-3 h-3" />{m.label}
          </span>
        </div>
        <p className="text-xs text-[var(--iw-text-strong)] leading-relaxed">{msg.payload}</p>
        <div className="flex items-center gap-2 mt-1">
          <CorrelationBadge id={msg.correlationId} />
          <span className="text-[10px] text-[var(--iw-text-faint)]">{new Date(msg.timestamp).toLocaleTimeString()}</span>
        </div>
      </div>
    </div>
  );
}

function DualWritePanel({ dw }: { dw: DualWrite }) {
  const d1Pct = dw.d1Log.entries > 0 ? Math.min(100, dw.d1Log.entries) : 0;
  const kvPct = dw.kvCache.keys > 0 ? Math.min(100, (dw.kvCache.keys / 50) * 100) : 0;
  const StatusIcon = ({ s }: { s: "idle"|"writing"|"done" }) =>
    s === "writing" ? <Spinner className="w-2.5 h-2.5 text-amber-500 animate-spin" /> :
    s === "done" ? <CheckCircle2 className="w-2.5 h-2.5 text-[var(--iw-forest-bright)]" /> : null;
  const barColor = (s: string) => s === "writing" ? "text-amber-500 animate-pulse" : s === "done" ? "text-[var(--iw-forest-bright)]" : "text-[var(--iw-text-muted)]";

  return (
    <div className="p-3 rounded-xl border border-[var(--iw-border-subtle)] bg-[var(--iw-paper-warm)]/60">
      <div className="flex items-center gap-2 mb-3">
        <Layers className="w-4 h-4 text-[var(--iw-forest)]" />
        <span className="text-xs font-semibold text-[var(--iw-text-strong)]">Dual-Write Pattern</span>
      </div>
      <div className="grid grid-cols-2 gap-3">
        {([
          { label: "D1 Log", icon: Database, status: dw.d1Log.status, value: dw.d1Log.entries, suffix: "entries persisted", pct: d1Pct, barBg: "bg-[var(--iw-forest)]" },
          { label: "KV Cache", icon: HardDrive, status: dw.kvCache.status, value: dw.kvCache.keys, suffix: "keys cached", pct: kvPct, barBg: "bg-[var(--iw-forest-bright)]" },
        ] as const).map((col) => (
          <div key={col.label} className="p-2.5 rounded-lg bg-[var(--iw-paper-deep)] border border-[var(--iw-border-subtle)]">
            <div className="flex items-center gap-1.5 mb-2">
              <col.icon className={cn("w-3.5 h-3.5", barColor(col.status))} />
              <span className="text-[10px] font-medium text-[var(--iw-text-muted)] uppercase">{col.label}</span>
              <StatusIcon s={col.status} />
            </div>
            <div className="h-1 rounded-full bg-[var(--iw-surface-subtle)] overflow-hidden mb-1.5">
              <div className={cn("h-full rounded-full transition-all duration-500", col.barBg)} style={{ width: `${col.pct}%` }} />
            </div>
            <span className="text-[10px] text-[var(--iw-text-faint)]">{col.value} {col.suffix}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function InboxOutboxPanel({ inbox, outbox }: { inbox: InboxEntry[]; outbox: AgentMessage[] }) {
  return (
    <div className="grid grid-cols-2 gap-3">
      {/* Inbox */}
      <div className="p-3 rounded-xl border border-[var(--iw-border-subtle)] bg-[var(--iw-paper-warm)]/60">
        <div className="flex items-center gap-2 mb-2.5">
          <Inbox className="w-4 h-4 text-[var(--iw-forest)]" />
          <span className="text-xs font-semibold text-[var(--iw-text-strong)]">Inbox</span>
        </div>
        <div className="space-y-2">
          {inbox.map((e) => {
            const m = AGENT_META[e.agent];
            return (
              <div key={e.agent} className="flex items-center justify-between p-2 rounded-lg bg-[var(--iw-paper-deep)] border border-[var(--iw-border-subtle)]">
                <div className="flex items-center gap-1.5">
                  <m.icon className={cn("w-3 h-3", m.color)} />
                  <span className="text-[10px] font-medium text-[var(--iw-text-muted)]">{m.label}</span>
                </div>
                <div className="flex items-center gap-2">
                  {e.pending > 0 && (
                    <span className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-amber-100 text-amber-700 text-[9px] font-bold">{e.pending}</span>
                  )}
                  <span className="text-[10px] text-[var(--iw-text-faint)]">{e.processed} ✓</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
      {/* Outbox */}
      <div className="p-3 rounded-xl border border-[var(--iw-border-subtle)] bg-[var(--iw-paper-warm)]/60">
        <div className="flex items-center gap-2 mb-2.5">
          <Package className="w-4 h-4 text-[var(--iw-forest-bright)]" />
          <span className="text-xs font-semibold text-[var(--iw-text-strong)]">Outbox</span>
        </div>
        <div className="space-y-1.5">
          {outbox.length === 0 ? (
            <div className="text-[10px] text-[var(--iw-text-faint)] text-center py-3">No pending messages</div>
          ) : outbox.slice(0, 5).map((msg) => (
            <div key={msg.id} className="flex items-center gap-1.5 p-1.5 rounded bg-[var(--iw-paper-deep)] border border-[var(--iw-border-subtle)]">
              <Send className="w-2.5 h-2.5 text-[var(--iw-forest)]" />
              <span className="text-[10px] text-[var(--iw-text-muted)] truncate flex-1">{msg.to}: {msg.payload.slice(0, 30)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Flow Diagram ──────────────────────────────────────────────────────────

function FlowDiagram({ activeStep }: { activeStep: FlowState }) {
  const steps = [
    { key: "idle", label: "Tools", icon: Zap },
    { key: "triage-processing", label: "Triage", icon: Shield },
    { key: "twin-contextualizing", label: "Twin", icon: Bot },
    { key: "coworker-executing", label: "Co-worker", icon: Cpu },
    { key: "spine-persisting", label: "Spine", icon: Database },
  ] as const;
  const order = steps.map((s) => s.key);
  const idx = activeStep === "complete" ? steps.length : order.indexOf(activeStep);

  return (
    <div className="flex items-center justify-between gap-1 px-2 py-3">
      {steps.map((step, i) => {
        const active = step.key === activeStep;
        const past = idx > i;
        const Icon = step.icon;
        return (
          <React.Fragment key={step.key}>
            <div className={cn("flex flex-col items-center gap-1 transition-all duration-300", active && "scale-110")}>
              <div className={cn(
                "w-8 h-8 rounded-lg flex items-center justify-center border transition-all duration-300",
                active ? "bg-[var(--iw-forest)] text-white border-[var(--iw-forest)] shadow-md"
                  : past ? "bg-[var(--iw-forest)]/10 text-[var(--iw-forest-bright)] border-[var(--iw-forest)]/30"
                  : "bg-[var(--iw-paper-deep)] text-[var(--iw-text-muted)] border-[var(--iw-border-subtle)]"
              )}>
                <Icon className="w-4 h-4" />
              </div>
              <span className={cn("text-[10px] font-medium", active ? "text-[var(--iw-forest)]" : "text-[var(--iw-text-faint)]")}>{step.label}</span>
            </div>
            {i < steps.length - 1 && (
              <div className="flex-1 flex items-center justify-center">
                <div className={cn(
                  "w-full h-px transition-all duration-500",
                  past ? "bg-[var(--iw-forest)]" : active ? "bg-gradient-to-r from-[var(--iw-forest)] to-[var(--iw-border-subtle)]" : "bg-[var(--iw-border-subtle)]"
                )} />
                <ArrowRight className={cn("w-3 h-3 shrink-0 -ml-1", past || active ? "text-[var(--iw-forest)]" : "text-[var(--iw-text-faint)]")} />
              </div>
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
}

// ─── Main Component ────────────────────────────────────────────────────────

export default function AgentCommunication() {
  const [messages, setMessages] = useState<AgentMessage[]>([]);
  const [flowState, setFlowState] = useState<FlowState>("idle");
  const [isPlaying, setIsPlaying] = useState(false);
  const [dw, setDw] = useState<DualWrite>({ d1Log: { status: "idle", entries: 0 }, kvCache: { status: "idle", keys: 0 } });
  const [inbox, setInbox] = useState<InboxEntry[]>([
    { agent: "triage", messages: [], pending: 0, processed: 0 },
    { agent: "twin", messages: [], pending: 0, processed: 0 },
    { agent: "coworker", messages: [], pending: 0, processed: 0 },
  ]);
  const [outbox, setOutbox] = useState<AgentMessage[]>([]);
  const [showLog, setShowLog] = useState(true);
  const logRef = useRef<HTMLDivElement>(null);

  const resetDemo = useCallback(() => {
    setMessages([]); setFlowState("idle"); setIsPlaying(false); setOutbox([]);
    setDw({ d1Log: { status: "idle", entries: 0 }, kvCache: { status: "idle", keys: 0 } });
    setInbox([
      { agent: "triage", messages: [], pending: 0, processed: 0 },
      { agent: "twin", messages: [], pending: 0, processed: 0 },
      { agent: "coworker", messages: [], pending: 0, processed: 0 },
    ]);
  }, []);

  const playDemo = useCallback(async () => {
    if (isPlaying) return;
    resetDemo(); setIsPlaying(true);

    for (let i = 0; i < DEMO_MESSAGES.length; i++) {
      const raw = DEMO_MESSAGES[i];
      const msg: AgentMessage = { ...raw, id: `msg-${i + 1}` };
      let state: FlowState = "idle";
      if (raw.to === "triage" || raw.from === "triage") state = "triage-processing";
      else if (raw.to === "twin" || raw.from === "twin") state = "twin-contextualizing";
      else if (raw.to === "coworker" || raw.from === "coworker") state = "coworker-executing";
      else if (raw.to === "spine" || raw.from === "spine") state = "spine-persisting";
      setFlowState(state);
      setMessages((p) => [...p, msg]);

      const toAgent = (["triage","twin","coworker"] as string[]).includes(raw.to) ? raw.to as AgentRole : null;
      const fromAgent = (["triage","twin","coworker"] as string[]).includes(raw.from) ? raw.from as AgentRole : null;
      if (toAgent) setInbox((p) => p.map((e) => e.agent === toAgent ? { ...e, pending: e.pending + 1, messages: [...e.messages, msg] } : e));
      if (fromAgent) setOutbox((p) => [...p, msg]);

      await new Promise((r) => setTimeout(r, 800));
      if (toAgent) setInbox((p) => p.map((e) => e.agent === toAgent ? { ...e, pending: Math.max(0, e.pending - 1), processed: e.processed + 1 } : e));
    }

    // Dual-write phase
    setFlowState("spine-persisting");
    setDw({ d1Log: { status: "writing", entries: 0 }, kvCache: { status: "writing", keys: 0 } });
    await new Promise((r) => setTimeout(r, 600));
    setDw({ d1Log: { status: "done", entries: 6 }, kvCache: { status: "done", keys: 4 } });
    setFlowState("complete"); setIsPlaying(false);
  }, [isPlaying, resetDemo]);

  useEffect(() => { if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight; }, [messages]);

  const activeAgent: AgentRole | null =
    flowState === "triage-processing" ? "triage"
    : flowState === "twin-contextualizing" ? "twin"
    : flowState === "coworker-executing" ? "coworker" : null;

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-lg bg-[var(--iw-forest)] text-white flex items-center justify-center">
            <MessageSquare className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-[var(--iw-text-strong)]">Agent Communication</h3>
            <p className="text-[10px] text-[var(--iw-text-muted)]">Triage → Twin → Co-worker message flow</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={resetDemo} disabled={isPlaying}
            className={cn("inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors",
              "text-[var(--iw-text-muted)] hover:text-[var(--iw-text-strong)] hover:bg-[var(--iw-paper-deep)]",
              isPlaying && "opacity-50 cursor-not-allowed")}>
            <RotateCcw className="w-3 h-3" />Reset
          </button>
          <button onClick={playDemo} disabled={isPlaying}
            className={cn("inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors",
              isPlaying ? "bg-[var(--iw-forest)]/60 text-white cursor-not-allowed" : "bg-[var(--iw-forest)] text-white hover:bg-[var(--iw-forest-bright)]")}>
            {isPlaying ? <Spinner className="w-3 h-3 animate-spin" /> : <Zap className="w-3 h-3" />}
            {isPlaying ? "Running..." : "Play Demo"}
          </button>
        </div>
      </div>

      {/* Flow Diagram */}
      <div className="p-3 rounded-xl border border-[var(--iw-border-subtle)] bg-[var(--iw-paper-warm)]/60">
        <FlowDiagram activeStep={flowState} />
      </div>

      {/* Agent Nodes */}
      <div className="flex items-center justify-center gap-8 py-2">
        <AgentNode role="triage" active={activeAgent === "triage"} />
        <ArrowRight className="w-4 h-4 text-[var(--iw-text-faint)]" />
        <AgentNode role="twin" active={activeAgent === "twin"} />
        <ArrowRight className="w-4 h-4 text-[var(--iw-text-faint)]" />
        <AgentNode role="coworker" active={activeAgent === "coworker"} />
      </div>

      {/* Inbox / Outbox */}
      <InboxOutboxPanel inbox={inbox} outbox={outbox} />

      {/* Dual-Write */}
      <DualWritePanel dw={dw} />

      {/* Message Log */}
      <div className="rounded-xl border border-[var(--iw-border-subtle)] bg-[var(--iw-paper-warm)]/60 overflow-hidden">
        <button onClick={() => setShowLog(!showLog)}
          className="w-full flex items-center justify-between p-3 hover:bg-[var(--iw-paper-deep)]/50 transition-colors">
          <div className="flex items-center gap-2">
            <GitBranch className="w-4 h-4 text-[var(--iw-forest)]" />
            <span className="text-xs font-semibold text-[var(--iw-text-strong)]">Message Log</span>
            <span className="text-[10px] text-[var(--iw-text-muted)] bg-[var(--iw-paper-deep)] px-1.5 py-0.5 rounded">{messages.length} messages</span>
          </div>
          {showLog ? <ChevronUp className="w-4 h-4 text-[var(--iw-text-muted)]" /> : <ChevronDown className="w-4 h-4 text-[var(--iw-text-muted)]" />}
        </button>
        {showLog && (
          <div ref={logRef} className="max-h-64 overflow-y-auto border-t border-[var(--iw-border-subtle)] p-2 space-y-1.5">
            {messages.length === 0 ? (
              <div className="text-center py-8">
                <Eye className="w-8 h-8 text-[var(--iw-text-faint)] mx-auto mb-2" />
                <p className="text-xs text-[var(--iw-text-muted)]">No messages yet. Click "Play Demo" to see agent communication.</p>
              </div>
            ) : messages.map((msg, i) => <MessageCard key={msg.id} msg={msg} index={i} />)}
          </div>
        )}
      </div>

      {/* Completion indicator */}
      {flowState === "complete" && (
        <div className="flex items-center gap-2 p-3 rounded-xl bg-[var(--iw-forest)]/5 border border-[var(--iw-forest)]/20">
          <CheckCircle2 className="w-4 h-4 text-[var(--iw-forest-bright)]" />
          <span className="text-xs text-[var(--iw-forest)]">Full communication cycle complete — 6 messages, 1 correlation ID, dual-write persisted.</span>
        </div>
      )}
    </div>
  );
}
