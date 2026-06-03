"use client";

import { useState } from "react";
import {
  ChevronRight,
  ChevronLeft,
  Brain,
  Send,
  Sparkles,
  Shield,
  BookOpen,
  MessageSquare,
  X,
  AlertTriangle,
  Lightbulb,
  TrendingUp,
  ArrowRight,
  CheckCircle,
  XCircle,
  Ban,
  Flag,
  Activity,
  Clock,
  ChevronDown,
  Settings,
  GitBranch,
  Layers,
  Eye,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { triageBotInsights, governanceEvents } from "@/lib/mock-data";

type PanelMode = "triage" | "twin";
type TriageTab = "chat" | "insights" | "governance";
type TwinTab = "threads" | "canvas" | "inspector";

// ── Triage Bot messages (VueChat style) ──────────────────────────────────────

const triageMessages = [
  {
    id: 1,
    role: "bot",
    text: "Good morning. Deal stale rate is at 58% — your highest in 6 months. Atlas Corp pricing decision is overdue. Want me to surface the full risk summary?",
    time: "7:00am",
    type: "risk",
  },
  {
    id: 2,
    role: "bot",
    text: "Meridian Ltd shows expansion signals — 3 departments using workarounds for Growth plan features. If today's renewal goes well, I'll prepare an upsell brief automatically.",
    time: "7:05am",
    type: "opportunity",
  },
  {
    id: 3,
    role: "bot",
    text: "2 HITL approvals pending from last night. I've queued them at the top of your Priorities surface. The Atlas Corp email is ready for your review.",
    time: "7:10am",
    type: "action",
  },
];

// ── Twin thread history (OpenWebUI style) ─────────────────────────────────────

const twinThreads = [
  { id: "t1", title: "Atlas Corp pricing strategy", time: "3 days ago", active: false },
  { id: "t2", title: "Meridian renewal — risk assessment", time: "1 week ago", active: false },
  { id: "t3", title: "Q2 pipeline forecast scenarios", time: "5 days ago", active: true },
  { id: "t4", title: "Vertex Inc proposal review", time: "2 weeks ago", active: false },
  { id: "t5", title: "Team delegation — overdue tasks", time: "Today 7:05am", active: false },
];

const twinCanvasMessages = [
  {
    role: "twin",
    text: "I've generated three Q2 pipeline forecast scenarios based on current deal velocity, historical win rates, and the 58% stale rate detected by Triage Bot.",
    time: "5 days ago",
  },
  {
    role: "user",
    text: "Show me the pessimistic scenario and what actions would flip it to base case.",
    time: "5 days ago",
  },
  {
    role: "twin",
    text: "Pessimistic: $1.6M closed. This assumes Atlas Corp and Vertex Inc stall into Q3, and Meridian churns. To flip to base case ($2.1M), you need: (1) Atlas Corp decision by EOD today — +$120k, (2) Vertex proposal accepted this week — +$67.5k, (3) Meridian renewal secured — +$84k ARR retained. I recommend approving the Atlas Corp follow-up first.",
    time: "5 days ago",
  },
];

// ── Governance signals ────────────────────────────────────────────────────────

const statusIcon = {
  approved: <CheckCircle className="h-3.5 w-3.5 text-emerald-600" />,
  rejected: <XCircle className="h-3.5 w-3.5 text-red-500" />,
  blocked: <Ban className="h-3.5 w-3.5 text-red-500" />,
  flagged: <Flag className="h-3.5 w-3.5 text-amber-500" />,
  completed: <Activity className="h-3.5 w-3.5 text-[#8A9E94]" />,
};

const statusStyle = {
  approved: "bg-emerald-50 text-emerald-700 border-emerald-200",
  rejected: "bg-red-50 text-red-700 border-red-200",
  blocked: "bg-red-50 text-red-700 border-red-200",
  flagged: "bg-amber-50 text-amber-700 border-amber-200",
  completed: "bg-[#F5F2EB] text-[#4A6458] border-[#DDD8CE]",
};

const insightIcon = {
  risk: <AlertTriangle className="h-3.5 w-3.5 text-red-500 shrink-0 mt-0.5" />,
  opportunity: <Lightbulb className="h-3.5 w-3.5 text-emerald-600 shrink-0 mt-0.5" />,
  pattern: <TrendingUp className="h-3.5 w-3.5 text-amber-500 shrink-0 mt-0.5" />,
  suggestion: <Sparkles className="h-3.5 w-3.5 text-[#1A3A2A] shrink-0 mt-0.5" />,
};

const insightStyle = {
  risk: "bg-red-50 border-red-200",
  opportunity: "bg-emerald-50 border-emerald-200",
  pattern: "bg-amber-50 border-amber-200",
  suggestion: "bg-[#EAF0EC] border-[#C0D4C8]",
};

export function TwinPanel() {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<PanelMode>("triage");
  const [triageTab, setTriageTab] = useState<TriageTab>("chat");
  const [twinTab, setTwinTab] = useState<TwinTab>("canvas");
  const [input, setInput] = useState("");

  return (
    <>
      {/* Collapsed toggle */}
      {!open && (
        <button
          onClick={() => setOpen(true)}
          className="fixed right-0 top-1/2 -translate-y-1/2 z-50 flex flex-col items-center gap-2 rounded-l-lg px-2 py-5 transition-colors"
          style={{
            background: "#0E2218",
            border: "1px solid rgba(255,255,255,0.1)",
            borderRight: "none",
          }}
        >
          <Brain className="h-4 w-4" style={{ color: "#B8943F" }} />
          <div
            className="h-1.5 w-1.5 rounded-full animate-pulse"
            style={{ background: "#B8943F" }}
          />
          <MessageSquare className="h-3.5 w-3.5" style={{ color: "rgba(255,255,255,0.3)" }} />
          <ChevronLeft className="h-3 w-3 mt-1" style={{ color: "rgba(255,255,255,0.3)" }} />
        </button>
      )}

      {/* Panel */}
      <aside
        className={cn(
          "fixed right-0 top-0 h-full z-40 flex flex-col transition-all duration-300",
          open ? (mode === "twin" ? "w-[580px]" : "w-[340px]") : "w-0 overflow-hidden"
        )}
        style={{ background: "#FFFFFF", borderLeft: "1px solid #DDD8CE" }}
      >
        {/* Mode switcher header */}
        <div
          className="flex items-center justify-between px-4 py-2.5 shrink-0"
          style={{ borderBottom: "1px solid #DDD8CE", background: "#0E2218" }}
        >
          <div
            className="flex items-center gap-1 rounded-md p-0.5"
            style={{ background: "rgba(255,255,255,0.08)" }}
          >
            <button
              onClick={() => setMode("triage")}
              className={cn(
                "flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium transition-colors"
              )}
              style={{
                background: mode === "triage" ? "#B8943F" : "transparent",
                color: mode === "triage" ? "#0E2218" : "rgba(255,255,255,0.5)",
              }}
            >
              <Sparkles className="h-3 w-3" />
              Triage Bot
            </button>
            <button
              onClick={() => setMode("twin")}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium transition-colors"
              style={{
                background: mode === "twin" ? "#1A3A2A" : "transparent",
                color: mode === "twin" ? "#FAF8F5" : "rgba(255,255,255,0.5)",
              }}
            >
              <Brain className="h-3 w-3" />
              Twin
            </button>
          </div>
          <button
            onClick={() => setOpen(false)}
            className="p-1 rounded transition-colors hover:bg-white/10"
          >
            <ChevronRight className="h-4 w-4" style={{ color: "rgba(255,255,255,0.4)" }} />
          </button>
        </div>

        {/* ── TRIAGE BOT (VueChat — lightweight, conversational) ─────────────── */}
        {mode === "triage" && (
          <div className="flex flex-col h-full min-h-0">
            {/* Tabs */}
            <div className="flex shrink-0" style={{ borderBottom: "1px solid #DDD8CE" }}>
              {(["chat", "insights", "governance"] as TriageTab[]).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setTriageTab(tab)}
                  className="flex-1 py-2.5 text-[11px] font-medium capitalize transition-colors flex items-center justify-center gap-1"
                  style={{
                    color: triageTab === tab ? "#1A3A2A" : "#8A9E94",
                    borderBottom: triageTab === tab ? "2px solid #B8943F" : "2px solid transparent",
                    background: "transparent",
                  }}
                >
                  {tab === "chat" && <MessageSquare className="h-3 w-3" />}
                  {tab === "insights" && <Sparkles className="h-3 w-3" />}
                  {tab === "governance" && <Shield className="h-3 w-3" />}
                  {tab}
                </button>
              ))}
            </div>

            {/* Chat tab — VueChat style */}
            {triageTab === "chat" && (
              <div className="flex flex-col flex-1 min-h-0">
                <div
                  className="flex-1 overflow-y-auto p-4 space-y-4"
                  style={{ background: "#FAF8F5" }}
                >
                  {triageMessages.map((msg) => (
                    <div key={msg.id} className="flex gap-3">
                      {/* Bot avatar */}
                      <div
                        className="h-7 w-7 rounded-full flex items-center justify-center shrink-0 mt-0.5"
                        style={{ background: "#FBF5E8", border: "1px solid #E8D5A0" }}
                      >
                        <Sparkles className="h-3.5 w-3.5" style={{ color: "#B8943F" }} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-[11px] font-semibold" style={{ color: "#1A3A2A" }}>
                            Triage Bot
                          </span>
                          <span className="text-[10px]" style={{ color: "#B8C8C0" }}>
                            {msg.time}
                          </span>
                          {msg.type === "risk" && (
                            <span
                              className="text-[10px] px-1.5 py-0.5 rounded-full"
                              style={{
                                background: "#FDECEA",
                                color: "#C0392B",
                                border: "1px solid #FACAC4",
                              }}
                            >
                              risk
                            </span>
                          )}
                          {msg.type === "opportunity" && (
                            <span
                              className="text-[10px] px-1.5 py-0.5 rounded-full"
                              style={{
                                background: "#E8F3ED",
                                color: "#2D6A4F",
                                border: "1px solid #C0D8CA",
                              }}
                            >
                              signal
                            </span>
                          )}
                        </div>
                        <div
                          className="rounded-xl rounded-tl-sm px-3 py-2.5"
                          style={{ background: "#FFFFFF", border: "1px solid #DDD8CE" }}
                        >
                          <p className="text-xs leading-relaxed" style={{ color: "#1A3A2A" }}>
                            {msg.text}
                          </p>
                        </div>
                        {msg.type === "action" && (
                          <button
                            className="mt-2 text-[11px] font-medium flex items-center gap-1 transition-colors"
                            style={{ color: "#B8943F" }}
                          >
                            View HITL queue <ArrowRight className="h-3 w-3" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Context chips */}
                <div
                  className="px-4 py-2 flex flex-wrap gap-2"
                  style={{ borderTop: "1px solid #DDD8CE", background: "#F5F2EB" }}
                >
                  <span className="text-[10px]" style={{ color: "#8A9E94" }}>
                    Context:
                  </span>
                  <span
                    className="text-[10px] rounded px-1.5 py-0.5 flex items-center gap-1"
                    style={{ background: "#EAF0EC", border: "1px solid #C0D4C8", color: "#1A3A2A" }}
                  >
                    <Brain className="h-2.5 w-2.5" /> 3 memories
                  </span>
                  <span
                    className="text-[10px] rounded px-1.5 py-0.5 flex items-center gap-1"
                    style={{ background: "#FBF5E8", border: "1px solid #E8D5A0", color: "#8A6A2A" }}
                  >
                    <Shield className="h-2.5 w-2.5" /> 2 rules active
                  </span>
                  <span
                    className="text-[10px] rounded px-1.5 py-0.5 flex items-center gap-1"
                    style={{ background: "#F5F2EB", border: "1px solid #DDD8CE", color: "#4A6458" }}
                  >
                    <BookOpen className="h-2.5 w-2.5" /> 4 kb articles
                  </span>
                </div>

                {/* Input */}
                <div className="p-3 shrink-0" style={{ borderTop: "1px solid #DDD8CE" }}>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      placeholder="Ask Triage Bot..."
                      className="flex-1 rounded-md px-3 py-2 text-xs outline-none transition-colors"
                      style={{
                        background: "#F5F2EB",
                        border: "1px solid #DDD8CE",
                        color: "#1A3A2A",
                      }}
                    />
                    <button
                      className="p-2 rounded-md transition-colors"
                      style={{ background: "#B8943F" }}
                    >
                      <Send className="h-3.5 w-3.5" style={{ color: "#FFFFFF" }} />
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Insights tab */}
            {triageTab === "insights" && (
              <div
                className="flex-1 overflow-y-auto p-4 space-y-3"
                style={{ background: "#FAF8F5" }}
              >
                <p
                  className="text-[10px] font-semibold uppercase tracking-widest"
                  style={{ color: "#8A9E94" }}
                >
                  Triage Bot — Live Intelligence
                </p>
                {triageBotInsights.map((insight) => (
                  <div
                    key={insight.id}
                    className={cn("rounded-xl border p-3 space-y-2", insightStyle[insight.type])}
                  >
                    <div className="flex items-start gap-2">
                      {insightIcon[insight.type]}
                      <p
                        className="text-xs font-semibold leading-snug"
                        style={{ color: "#1A3A2A" }}
                      >
                        {insight.title}
                      </p>
                    </div>
                    <p className="text-[11px] leading-relaxed pl-5" style={{ color: "#4A6458" }}>
                      {insight.body}
                    </p>
                    <div className="flex items-center justify-between pl-5">
                      <div className="flex items-center gap-2">
                        <div
                          className="h-1 w-14 rounded-full overflow-hidden"
                          style={{ background: "#DDD8CE" }}
                        >
                          <div
                            className="h-full rounded-full"
                            style={{ width: `${insight.confidence}%`, background: "#1A3A2A" }}
                          />
                        </div>
                        <span className="text-[10px]" style={{ color: "#8A9E94" }}>
                          {insight.confidence}%
                        </span>
                      </div>
                      {insight.action && (
                        <button
                          className="text-[11px] font-medium flex items-center gap-1"
                          style={{ color: "#B8943F" }}
                        >
                          {insight.action} <ArrowRight className="h-2.5 w-2.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Governance tab */}
            {triageTab === "governance" && (
              <div
                className="flex-1 overflow-y-auto p-4 space-y-3"
                style={{ background: "#FAF8F5" }}
              >
                <p
                  className="text-[10px] font-semibold uppercase tracking-widest"
                  style={{ color: "#8A9E94" }}
                >
                  Governance Trail
                </p>
                {governanceEvents.map((evt) => (
                  <div
                    key={evt.id}
                    className="rounded-xl p-3 space-y-2"
                    style={{ background: "#FFFFFF", border: "1px solid #DDD8CE" }}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-2">
                        {statusIcon[evt.status as keyof typeof statusIcon]}
                        <p className="text-xs leading-snug" style={{ color: "#1A3A2A" }}>
                          {evt.action}
                        </p>
                      </div>
                      <span
                        className={cn(
                          "text-[10px] font-medium px-1.5 py-0.5 rounded-full shrink-0 border",
                          statusStyle[evt.status as keyof typeof statusStyle]
                        )}
                      >
                        {evt.status}
                      </span>
                    </div>
                    {evt.ruleApplied && (
                      <div
                        className="flex items-center gap-1.5 px-2 py-1 rounded-md"
                        style={{ background: "#FBF5E8", border: "1px solid #E8D5A0" }}
                      >
                        <Shield className="h-3 w-3 shrink-0" style={{ color: "#B8943F" }} />
                        <p className="text-[10px]" style={{ color: "#8A6A2A" }}>
                          {evt.ruleApplied}
                        </p>
                      </div>
                    )}
                    {evt.detail && (
                      <p className="text-[10px] leading-relaxed" style={{ color: "#8A9E94" }}>
                        {evt.detail}
                      </p>
                    )}
                    <p className="text-[10px]" style={{ color: "#B8C8C0" }}>
                      <Clock className="h-2.5 w-2.5 inline mr-1" />
                      {evt.timestamp} · {evt.agent}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── TWIN (OpenWebUI — thread sidebar + reasoning canvas + inspector) ── */}
        {mode === "twin" && (
          <div className="flex flex-1 min-h-0">
            {/* Thread history sidebar */}
            <div
              className="w-[160px] shrink-0 flex flex-col"
              style={{ borderRight: "1px solid #DDD8CE", background: "#F5F2EB" }}
            >
              <div className="px-3 py-2.5 shrink-0" style={{ borderBottom: "1px solid #DDD8CE" }}>
                <p
                  className="text-[10px] font-semibold uppercase tracking-widest"
                  style={{ color: "#8A9E94" }}
                >
                  Threads
                </p>
              </div>
              <div className="flex-1 overflow-y-auto py-2 space-y-0.5">
                {twinThreads.map((thread) => (
                  <button
                    key={thread.id}
                    className="w-full text-left px-3 py-2.5 rounded-md mx-1 transition-colors"
                    style={{
                      background: thread.active ? "#EAF0EC" : "transparent",
                      border: thread.active ? "1px solid #C0D4C8" : "1px solid transparent",
                    }}
                  >
                    <p
                      className="text-[11px] font-medium leading-snug line-clamp-2"
                      style={{ color: thread.active ? "#1A3A2A" : "#4A6458" }}
                    >
                      {thread.title}
                    </p>
                    <p className="text-[10px] mt-0.5" style={{ color: "#B8C8C0" }}>
                      {thread.time}
                    </p>
                  </button>
                ))}
              </div>
              <div className="p-2 shrink-0" style={{ borderTop: "1px solid #DDD8CE" }}>
                <button
                  className="w-full text-[11px] font-medium py-2 rounded-md transition-colors"
                  style={{
                    background: "#1A3A2A",
                    color: "#FAF8F5",
                  }}
                >
                  + New thread
                </button>
              </div>
            </div>

            {/* Main area: canvas + inspector */}
            <div className="flex-1 flex flex-col min-w-0">
              {/* Canvas tabs */}
              <div
                className="flex items-center justify-between px-4 py-2 shrink-0"
                style={{ borderBottom: "1px solid #DDD8CE", background: "#FFFFFF" }}
              >
                <div className="flex gap-1">
                  {(["canvas", "inspector"] as const).map((tab) => (
                    <button
                      key={tab}
                      onClick={() => setTwinTab(tab)}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium transition-colors capitalize"
                      style={{
                        background: twinTab === tab ? "#EAF0EC" : "transparent",
                        color: twinTab === tab ? "#1A3A2A" : "#8A9E94",
                        border: twinTab === tab ? "1px solid #C0D4C8" : "1px solid transparent",
                      }}
                    >
                      {tab === "canvas" && <MessageSquare className="h-3 w-3" />}
                      {tab === "inspector" && <Eye className="h-3 w-3" />}
                      {tab}
                    </button>
                  ))}
                </div>
                {/* Model selector */}
                <div
                  className="flex items-center gap-1.5 text-xs rounded-md px-2.5 py-1.5 cursor-pointer"
                  style={{
                    background: "#F5F2EB",
                    border: "1px solid #DDD8CE",
                    color: "#4A6458",
                  }}
                >
                  <Layers className="h-3 w-3" />
                  <span>Reasoner</span>
                  <ChevronDown className="h-3 w-3" />
                </div>
              </div>

              {/* Canvas — reasoning thread */}
              {twinTab === "canvas" && (
                <div className="flex flex-col flex-1 min-h-0">
                  <div
                    className="flex-1 overflow-y-auto p-4 space-y-4"
                    style={{ background: "#FAF8F5" }}
                  >
                    {twinCanvasMessages.map((msg, i) => (
                      <div
                        key={i}
                        className={cn("flex gap-3", msg.role === "user" && "flex-row-reverse")}
                      >
                        <div
                          className="h-7 w-7 rounded-full flex items-center justify-center shrink-0 mt-0.5"
                          style={
                            msg.role === "twin"
                              ? { background: "#EAF0EC", border: "1px solid #C0D4C8" }
                              : { background: "#B8943F" }
                          }
                        >
                          {msg.role === "twin" ? (
                            <Brain className="h-3.5 w-3.5" style={{ color: "#1A3A2A" }} />
                          ) : (
                            <span className="text-[10px] font-bold text-white">NK</span>
                          )}
                        </div>
                        <div
                          className={cn(
                            "flex-1 max-w-[85%] rounded-xl px-3.5 py-2.5",
                            msg.role === "user" && "rounded-tr-sm",
                            msg.role === "twin" && "rounded-tl-sm"
                          )}
                          style={
                            msg.role === "twin"
                              ? { background: "#FFFFFF", border: "1px solid #DDD8CE" }
                              : { background: "#1A3A2A" }
                          }
                        >
                          <p
                            className="text-xs leading-relaxed"
                            style={{ color: msg.role === "twin" ? "#1A3A2A" : "#FAF8F5" }}
                          >
                            {msg.text}
                          </p>
                          <p
                            className="text-[10px] mt-1"
                            style={{
                              color: msg.role === "twin" ? "#B8C8C0" : "rgba(255,255,255,0.4)",
                            }}
                          >
                            {msg.time}
                          </p>
                        </div>
                      </div>
                    ))}

                    {/* Staged playbook card */}
                    <div
                      className="rounded-xl border p-4 space-y-3"
                      style={{ background: "#EAF0EC", border: "1px solid #C0D4C8" }}
                    >
                      <div className="flex items-center gap-2">
                        <GitBranch className="h-4 w-4" style={{ color: "#1A3A2A" }} />
                        <p
                          className="text-xs font-semibold"
                          style={{ color: "#1A3A2A", fontFamily: "Georgia, serif" }}
                        >
                          Staged Playbook — Pipeline Recovery
                        </p>
                      </div>
                      <div className="space-y-2">
                        {[
                          "Approve Atlas Corp follow-up email",
                          "Delegate task #3 to James T.",
                          "Review Meridian renewal brief",
                        ].map((step, i) => (
                          <div key={i} className="flex items-center gap-2">
                            <div
                              className="h-5 w-5 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0"
                              style={{ background: "#1A3A2A", color: "#FAF8F5" }}
                            >
                              {i + 1}
                            </div>
                            <p className="text-xs" style={{ color: "#1A3A2A" }}>
                              {step}
                            </p>
                          </div>
                        ))}
                      </div>
                      <div className="flex gap-2 pt-1">
                        <button
                          className="flex-1 text-xs font-medium py-2 rounded-md transition-colors"
                          style={{ background: "#1A3A2A", color: "#FAF8F5" }}
                        >
                          Approve playbook
                        </button>
                        <button
                          className="flex-1 text-xs font-medium py-2 rounded-md transition-colors"
                          style={{
                            background: "transparent",
                            color: "#4A6458",
                            border: "1px solid #DDD8CE",
                          }}
                        >
                          Edit steps
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Twin input */}
                  <div
                    className="p-3 shrink-0"
                    style={{ borderTop: "1px solid #DDD8CE", background: "#FFFFFF" }}
                  >
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Deliberate with your Twin..."
                        className="flex-1 rounded-md px-3 py-2 text-xs outline-none"
                        style={{
                          background: "#F5F2EB",
                          border: "1px solid #DDD8CE",
                          color: "#1A3A2A",
                        }}
                      />
                      <button className="p-2 rounded-md" style={{ background: "#1A3A2A" }}>
                        <Send className="h-3.5 w-3.5" style={{ color: "#FAF8F5" }} />
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Inspector — context lineage */}
              {twinTab === "inspector" && (
                <div
                  className="flex-1 overflow-y-auto p-4 space-y-4"
                  style={{ background: "#FAF8F5" }}
                >
                  <div>
                    <p
                      className="text-[10px] font-semibold uppercase tracking-widest mb-2"
                      style={{ color: "#8A9E94" }}
                    >
                      Context Loaded
                    </p>
                    <div className="space-y-1.5">
                      {[
                        { label: "Q2 Pipeline data", source: "Spine", type: "entity" },
                        {
                          label: "Atlas Corp — last 3 interactions",
                          source: "Memory",
                          type: "episodic",
                        },
                        {
                          label: "Team forecast methodology",
                          source: "Team workspace",
                          type: "semantic",
                        },
                        { label: "Deal velocity model", source: "Analytics", type: "derived" },
                      ].map((ctx, i) => (
                        <div
                          key={i}
                          className="flex items-center justify-between rounded-md px-3 py-2"
                          style={{ background: "#FFFFFF", border: "1px solid #DDD8CE" }}
                        >
                          <p className="text-xs" style={{ color: "#1A3A2A" }}>
                            {ctx.label}
                          </p>
                          <div className="flex items-center gap-2">
                            <span className="text-[10px]" style={{ color: "#8A9E94" }}>
                              {ctx.source}
                            </span>
                            <span
                              className="text-[10px] px-1.5 py-0.5 rounded"
                              style={{
                                background: "#EAF0EC",
                                color: "#4A6458",
                                border: "1px solid #C0D4C8",
                              }}
                            >
                              {ctx.type}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p
                      className="text-[10px] font-semibold uppercase tracking-widest mb-2"
                      style={{ color: "#8A9E94" }}
                    >
                      Rules Applied
                    </p>
                    <div className="space-y-1.5">
                      {[
                        "Rule 4 — Outbound comms require approval",
                        "Rule 18 — Discounts above 20% need review",
                      ].map((rule, i) => (
                        <div
                          key={i}
                          className="flex items-center gap-2 rounded-md px-3 py-2"
                          style={{ background: "#FBF5E8", border: "1px solid #E8D5A0" }}
                        >
                          <Shield className="h-3 w-3 shrink-0" style={{ color: "#B8943F" }} />
                          <p className="text-[11px]" style={{ color: "#8A6A2A" }}>
                            {rule}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p
                      className="text-[10px] font-semibold uppercase tracking-widest mb-2"
                      style={{ color: "#8A9E94" }}
                    >
                      Model
                    </p>
                    <div
                      className="rounded-md px-3 py-2.5 space-y-1"
                      style={{ background: "#FFFFFF", border: "1px solid #DDD8CE" }}
                    >
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-medium" style={{ color: "#1A3A2A" }}>
                          Reasoner (edge)
                        </p>
                        <span
                          className="text-[10px] px-1.5 py-0.5 rounded"
                          style={{
                            background: "#EAF0EC",
                            color: "#2D6A4F",
                            border: "1px solid #C0D8CA",
                          }}
                        >
                          active
                        </span>
                      </div>
                      <p className="text-[10px]" style={{ color: "#8A9E94" }}>
                        Context window: 4,847 / 128,000 tokens
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </aside>
    </>
  );
}
