"use client";

import { useState } from "react";

export type TwinTab = "chat" | "skills" | "workflows" | "models" | "memory";
export type MemoryTab = "conversational" | "personal" | "organizational";

interface TwinSidebarProps {
  context: string;
  collapsed?: boolean;
  onToggle?: () => void;
}

export default function TwinSidebar({ context, collapsed = false, onToggle }: TwinSidebarProps) {
  const [activeTab, setActiveTab] = useState<TwinTab>("chat");
  const [memoryTab, setMemoryTab] = useState<MemoryTab>("conversational");
  const [messages, setMessages] = useState([
    {
      from: "ai",
      text: `Good morning. I see FinanceFlow Solutions has 3 P1 tickets and the champion has been silent for 12 days. Should I draft a renewal rescue plan?`,
      context: context,
    },
    { from: "user", text: "Yes, draft it and schedule a health call for tomorrow." },
    {
      from: "ai",
      text: `Done. I've drafted the rescue plan with 4 action items and scheduled the call for 10am IST. The account health score is 54% — down from 72% last month.`,
      context: context,
    },
  ]);
  const [input, setInput] = useState("");

  const sendMessage = () => {
    if (!input.trim()) return;
    setMessages((prev) => [...prev, { from: "user", text: input }]);
    setInput("");
    setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        {
          from: "ai",
          text: `I'm analyzing that across your current view. The Twin would return domain-scoped insights, entity references, and suggested actions based on full spine context.`,
          context: context,
        },
      ]);
    }, 800);
  };

  if (collapsed) {
    return (
      <aside
        className="flex flex-col items-center py-4 gap-4 shrink-0 border-l"
        style={{ width: 48, background: "var(--card)", borderColor: "var(--border)" }}
      >
        <button
          onClick={onToggle}
          className="p-2 rounded-lg hover:bg-[#EAE5D8] transition-colors"
          style={{ color: "var(--gold)" }}
          title="Expand Twin"
        >
          <svg
            className="w-5 h-5"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            viewBox="0 0 24 24"
          >
            <path d="m21 21-4.35-4.35M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16" />
          </svg>
        </button>
        <div
          className="w-5 h-5 rounded-full flex items-center justify-center"
          style={{ background: "var(--forest)" }}
        >
          <span className="text-[8px] font-bold" style={{ color: "var(--gold)" }}>
            ✦
          </span>
        </div>
      </aside>
    );
  }

  return (
    <aside
      className="flex flex-col h-full shrink-0 border-l"
      style={{ width: 340, background: "var(--card)", borderColor: "var(--border)" }}
    >
      {/* Header */}
      <div
        className="flex items-center justify-between px-4 py-3 border-b"
        style={{ borderColor: "var(--border)" }}
      >
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-semibold" style={{ color: "var(--forest)" }}>
              Digital Twin
            </h3>
            <span
              className="text-[10px] px-2 py-0.5 rounded-full font-mono font-medium"
              style={{ background: "var(--paper-dark)", color: "var(--ink-muted)" }}
            >
              {context}
            </span>
          </div>
          <p className="text-[11px] mt-0.5" style={{ color: "var(--ink-muted)" }}>
            {context === "CTX_AS"
              ? "Account Success"
              : context === "CTX_BIZOPS"
                ? "Business Operations"
                : "Cross-domain"}
          </p>
        </div>
        <button
          onClick={onToggle}
          className="p-1.5 rounded-lg hover:bg-[#EAE5D8] transition-colors"
          style={{ color: "var(--ink-muted)" }}
          title="Collapse"
        >
          <svg
            className="w-4 h-4"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            viewBox="0 0 24 24"
          >
            <path d="m18 15-6-6-6 6" />
          </svg>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 px-3 py-2 border-b" style={{ borderColor: "var(--border)" }}>
        {(
          [
            { id: "chat", label: "Chat", icon: "💬" },
            { id: "skills", label: "Skills", icon: "⚡" },
            { id: "workflows", label: "Workflows", icon: "🔀" },
            { id: "models", label: "Models", icon: "🧠" },
            { id: "memory", label: "Memory", icon: "📝" },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id)}
            className="flex-1 text-center py-1.5 text-[11px] font-medium rounded-md transition-colors"
            style={{
              background: activeTab === t.id ? "var(--gold)" : "transparent",
              color: activeTab === t.id ? "var(--forest)" : "var(--ink-muted)",
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        {activeTab === "chat" && (
          <div className="flex flex-col h-full">
            <div className="flex-1 p-4 space-y-3">
              {messages.map((msg, i) => (
                <div
                  key={i}
                  className={`flex ${msg.from === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className="max-w-[90%] rounded-xl px-3.5 py-2.5 text-xs leading-relaxed"
                    style={{
                      background: msg.from === "user" ? "var(--forest)" : "var(--paper-dark)",
                      color: msg.from === "user" ? "var(--paper)" : "var(--forest)",
                      border: msg.from === "ai" ? "1px solid var(--border)" : "none",
                    }}
                  >
                    {msg.from === "ai" && msg.context && (
                      <p className="text-[10px] mb-1 opacity-70" style={{ color: "var(--gold)" }}>
                        {msg.context}
                      </p>
                    )}
                    {msg.text}
                  </div>
                </div>
              ))}
            </div>
            {/* Quick actions */}
            <div
              className="px-3 py-2 flex flex-wrap gap-1.5 border-t"
              style={{ borderColor: "var(--border)" }}
            >
              {["Show pipeline", "At-risk accounts", "Forecast Q2", "Draft email"].map((q) => (
                <button
                  key={q}
                  onClick={() => {
                    setInput(q);
                  }}
                  className="text-[10px] px-2 py-1 rounded-md border transition-colors hover:bg-[#EAE5D8]"
                  style={{ borderColor: "var(--border)", color: "var(--ink-muted)" }}
                >
                  {q}
                </button>
              ))}
            </div>
            {/* Input */}
            <div className="p-3 border-t" style={{ borderColor: "var(--border)" }}>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Ask your Twin anything..."
                  className="flex-1 text-xs px-3 py-2 rounded-lg border outline-none"
                  style={{
                    background: "var(--paper)",
                    borderColor: "var(--border)",
                    color: "var(--forest)",
                  }}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && sendMessage()}
                />
                <button
                  onClick={sendMessage}
                  className="px-3 py-2 rounded-lg text-xs font-medium transition-colors"
                  style={{ background: "var(--forest)", color: "var(--paper)" }}
                >
                  →
                </button>
              </div>
            </div>
          </div>
        )}

        {activeTab === "skills" && <SkillsPanel />}
        {activeTab === "workflows" && <WorkflowsPanel />}
        {activeTab === "models" && <ModelsPanel />}
        {activeTab === "memory" && <MemoryPanel activeTab={memoryTab} onTabChange={setMemoryTab} />}
      </div>
    </aside>
  );
}

function SkillsPanel() {
  const skills = [
    { name: "Account Health Scoring", status: "Active", confidence: 94 },
    { name: "Renewal Risk Prediction", status: "Active", confidence: 89 },
    { name: "Expansion Signal Detection", status: "Active", confidence: 81 },
    { name: "Churn Pattern Analysis", status: "Active", confidence: 87 },
    { name: "Engagement Sentiment", status: "Beta", confidence: 72 },
    { name: "API Drift Detection", status: "Active", confidence: 96 },
    { name: "Cross-domain Correlation", status: "Active", confidence: 78 },
    { name: "Self-evolution Loop", status: "Experimental", confidence: 65 },
  ];
  return (
    <div className="p-4 space-y-2">
      <p
        className="text-[10px] font-bold uppercase tracking-widest mb-3"
        style={{ color: "var(--ink-muted)" }}
      >
        116 Skills Active · 32 Pending
      </p>
      {skills.map((s) => (
        <div
          key={s.name}
          className="rounded-lg p-3"
          style={{ background: "var(--paper-dark)", border: "1px solid var(--border)" }}
        >
          <div className="flex items-center justify-between mb-1">
            <p className="text-xs font-medium" style={{ color: "var(--forest)" }}>
              {s.name}
            </p>
            <span
              className="text-[10px] px-1.5 py-0.5 rounded"
              style={{
                background:
                  s.status === "Active" ? "#E8F5EE" : s.status === "Beta" ? "#FFF3E0" : "#E8F0FF",
                color:
                  s.status === "Active"
                    ? "var(--health-green)"
                    : s.status === "Beta"
                      ? "var(--health-amber)"
                      : "#3B5BDB",
              }}
            >
              {s.status}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <div
              className="flex-1 h-1 rounded-full overflow-hidden"
              style={{ background: "var(--border)" }}
            >
              <div
                className="h-full rounded-full"
                style={{ width: `${s.confidence}%`, background: "var(--forest-light)" }}
              />
            </div>
            <span className="text-[10px]" style={{ color: "var(--ink-muted)" }}>
              {s.confidence}%
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}

function WorkflowsPanel() {
  const workflows = [
    {
      name: "Weekly Account Health Check",
      runs: "Daily",
      success: 98.2,
      lastRun: "2h ago",
      category: "Account",
    },
    {
      name: "Quarterly Business Review Prep",
      runs: "Trigger",
      success: 100,
      lastRun: "1d ago",
      category: "Renewal",
    },
    {
      name: "Churn Alert Distribution",
      runs: "Real-time",
      success: 99.9,
      lastRun: "5m ago",
      category: "Account",
    },
    {
      name: "Schema Drift Auto-correct",
      runs: "Every 15 min",
      success: 97.4,
      lastRun: "12m ago",
      category: "Bizops",
    },
    {
      name: "AI Insight Generation",
      runs: "Every 6 hrs",
      success: 94.1,
      lastRun: "4h ago",
      category: "Bizops",
    },
    {
      name: "Folder Watcher → Knowledge",
      runs: "Event",
      success: 100,
      lastRun: "30m ago",
      category: "Sales",
    },
  ];
  const [filter, setFilter] = useState("All");
  const filters = ["All", "Account", "Renewal", "Expansion", "Bizops", "Sales"];
  const filtered = filter === "All" ? workflows : workflows.filter((w) => w.category === filter);

  return (
    <div className="p-4">
      <p
        className="text-[10px] font-bold uppercase tracking-widest mb-3"
        style={{ color: "var(--ink-muted)" }}
      >
        Intelligent Workflows
      </p>
      <div className="flex flex-wrap gap-1 mb-3">
        {filters.map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className="text-[10px] px-2 py-1 rounded-md transition-colors"
            style={{
              background: filter === f ? "var(--gold)" : "var(--paper-dark)",
              color: filter === f ? "var(--forest)" : "var(--ink-muted)",
            }}
          >
            {f}
          </button>
        ))}
      </div>
      <div className="space-y-2">
        {filtered.map((w) => (
          <div
            key={w.name}
            className="rounded-lg p-3"
            style={{ background: "var(--paper-dark)", border: "1px solid var(--border)" }}
          >
            <div className="flex items-center justify-between mb-1">
              <p className="text-xs font-medium" style={{ color: "var(--forest)" }}>
                {w.name}
              </p>
              <button
                className="text-[10px] px-2 py-0.5 rounded border hover:bg-[#EAE5D8] transition-colors"
                style={{ borderColor: "var(--border)", color: "var(--ink-muted)" }}
              >
                ▶
              </button>
            </div>
            <div
              className="flex items-center gap-3 text-[10px]"
              style={{ color: "var(--ink-muted)" }}
            >
              <span>🕒 {w.runs}</span>
              <span>✓ {w.success}%</span>
              <span>Last: {w.lastRun}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ModelsPanel() {
  const models = [
    { name: "Hermes Core v0.14.0", provider: "Internal", type: "Orchestrator", status: "Active" },
    { name: "Claude Sonnet 4", provider: "Anthropic", type: "Reasoning", status: "Active" },
    { name: "GPT-4o", provider: "OpenAI", type: "Generation", status: "Active" },
    { name: "Gemini 2.5 Pro", provider: "Google", type: "Analysis", status: "Standby" },
    { name: "Llama 4 Scout", provider: "Meta / Local", type: "Privacy", status: "Active" },
  ];
  return (
    <div className="p-4 space-y-2">
      <div
        className="rounded-lg p-3 mb-3"
        style={{ background: "var(--forest)", border: "1px solid var(--forest-light)" }}
      >
        <p className="text-xs font-medium" style={{ color: "var(--gold)" }}>
          ✦ No Tool-Locked AI
        </p>
        <p className="text-[11px] mt-1" style={{ color: "var(--paper-dark)" }}>
          Route tasks to the best model for the job. No single provider lock-in. Automatic fallback
          enabled.
        </p>
      </div>
      <p
        className="text-[10px] font-bold uppercase tracking-widest mb-2"
        style={{ color: "var(--ink-muted)" }}
      >
        Active Models
      </p>
      {models.map((m) => (
        <div
          key={m.name}
          className="rounded-lg p-3 flex items-center justify-between"
          style={{ background: "var(--paper-dark)", border: "1px solid var(--border)" }}
        >
          <div>
            <p className="text-xs font-medium" style={{ color: "var(--forest)" }}>
              {m.name}
            </p>
            <p className="text-[10px]" style={{ color: "var(--ink-muted)" }}>
              {m.provider} · {m.type}
            </p>
          </div>
          <span
            className="text-[10px] px-1.5 py-0.5 rounded"
            style={{
              background: m.status === "Active" ? "#E8F5EE" : "var(--paper-dark)",
              color: m.status === "Active" ? "var(--health-green)" : "var(--ink-muted)",
            }}
          >
            {m.status}
          </span>
        </div>
      ))}
    </div>
  );
}

function MemoryPanel({
  activeTab,
  onTabChange,
}: {
  activeTab: MemoryTab;
  onTabChange: (t: MemoryTab) => void;
}) {
  const memories = {
    conversational: [
      { title: "Acme Corp QBR Prep", meta: "Personal Session · 2 hours ago", type: "session" },
      { title: "DataZen API Issue", meta: "Personal Session · Yesterday", type: "session" },
      {
        title: "Renewal discount discussion",
        meta: "Personal Session · 3 days ago",
        type: "session",
      },
    ],
    personal: [
      {
        title: "Private Note: Champion at Acme is a fan of F1",
        meta: "Private · Never promoted",
        type: "note",
      },
      {
        title: "My default view: Account Success + CS lens",
        meta: "Preference · Auto-saved",
        type: "preference",
      },
      {
        title: "Morning briefing: enabled · Alert threshold: medium+",
        meta: "Settings",
        type: "setting",
      },
    ],
    organizational: [
      { title: "CS Renewal Playbook v3", meta: "Org Knowledge · Promoted 3 days ago", type: "sop" },
      {
        title: "When API usage drops >20%, trigger playbook",
        meta: "Org Insight · Auto-promoted",
        type: "insight",
      },
      {
        title: "Q2 Expansion Strategy — Leadership approved",
        meta: "Org Document · 1 week ago",
        type: "doc",
      },
    ],
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex gap-1 px-3 py-2 border-b" style={{ borderColor: "var(--border)" }}>
        {(
          [
            { id: "conversational", label: "Convo" },
            { id: "personal", label: "Personal" },
            { id: "organizational", label: "Org" },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            onClick={() => onTabChange(t.id)}
            className="flex-1 text-center py-1 text-[10px] font-medium rounded-md transition-colors"
            style={{
              background: activeTab === t.id ? "var(--paper-dark)" : "transparent",
              color: activeTab === t.id ? "var(--forest)" : "var(--ink-muted)",
              border: activeTab === t.id ? "1px solid var(--border)" : "1px solid transparent",
            }}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div className="flex-1 p-3 space-y-2 overflow-y-auto">
        {memories[activeTab].map((m, i) => (
          <div
            key={i}
            className="rounded-lg p-3"
            style={{ background: "var(--paper-dark)", border: "1px solid var(--border)" }}
          >
            <p className="text-xs font-medium" style={{ color: "var(--forest)" }}>
              {m.title}
            </p>
            <p className="text-[10px] mt-0.5" style={{ color: "var(--ink-muted)" }}>
              {m.meta}
            </p>
          </div>
        ))}
      </div>
      {/* Promotions feature */}
      <div className="p-3 border-t" style={{ borderColor: "var(--border)" }}>
        <button
          className="w-full text-center text-[10px] py-2 rounded-lg border transition-colors hover:bg-[#EAE5D8]"
          style={{ borderColor: "var(--border)", color: "var(--ink-muted)" }}
        >
          ✨ Promote session to Org Memory
        </button>
      </div>
    </div>
  );
}
