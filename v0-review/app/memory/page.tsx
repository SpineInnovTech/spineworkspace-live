"use client";

import { useState } from "react";
import {
  memoryEntries,
  governanceEvents,
  triageBotInsights,
  continuityEntries,
} from "@/lib/mock-data";
import {
  Brain,
  BookOpen,
  Users,
  MessageSquare,
  Shield,
  Sparkles,
  Clock,
  Tag,
  Link2,
  ArrowRight,
  CheckCircle2,
  XCircle,
  Ban,
  Flag,
  Activity,
  AlertTriangle,
  Lightbulb,
  TrendingUp,
  ArrowUpCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";

const typeColors: Record<string, { bg: string; color: string; border: string }> = {
  episodic: { bg: "#EAF0EC", color: "#1A3A2A", border: "#C0D4C8" },
  semantic: { bg: "#EAF0EC", color: "#2D6A4F", border: "#C0D8CA" },
  procedural: { bg: "#FBF5E8", color: "#8A6A2A", border: "#E8D5A0" },
  conversational: { bg: "#F5F2EB", color: "#4A6458", border: "#DDD8CE" },
};

const govStatusMap = {
  approved: {
    bg: "#E8F3ED",
    color: "#2D6A4F",
    border: "#C0D8CA",
    icon: <CheckCircle2 className="h-3 w-3" />,
  },
  rejected: {
    bg: "#FDECEA",
    color: "#C0392B",
    border: "#FACAC4",
    icon: <XCircle className="h-3 w-3" />,
  },
  blocked: {
    bg: "#FDECEA",
    color: "#C0392B",
    border: "#FACAC4",
    icon: <Ban className="h-3 w-3" />,
  },
  flagged: {
    bg: "#FBF5E8",
    color: "#8A6A2A",
    border: "#E8D5A0",
    icon: <Flag className="h-3 w-3" />,
  },
  completed: {
    bg: "#F5F2EB",
    color: "#8A9E94",
    border: "#DDD8CE",
    icon: <Activity className="h-3 w-3" />,
  },
};

const insightStyle = {
  risk: {
    bg: "#FDECEA",
    border: "#FACAC4",
    icon: <AlertTriangle className="h-3.5 w-3.5 shrink-0 mt-0.5" style={{ color: "#C0392B" }} />,
  },
  opportunity: {
    bg: "#E8F3ED",
    border: "#C0D8CA",
    icon: <Lightbulb className="h-3.5 w-3.5 shrink-0 mt-0.5" style={{ color: "#2D6A4F" }} />,
  },
  pattern: {
    bg: "#FBF5E8",
    border: "#E8D5A0",
    icon: <TrendingUp className="h-3.5 w-3.5 shrink-0 mt-0.5" style={{ color: "#B8943F" }} />,
  },
  suggestion: {
    bg: "#EAF0EC",
    border: "#C0D4C8",
    icon: <Sparkles className="h-3.5 w-3.5 shrink-0 mt-0.5" style={{ color: "#1A3A2A" }} />,
  },
};

const continuityTypeStyle = {
  session_summary: { bg: "#EAF0EC", border: "#C0D4C8", color: "#1A3A2A" },
  decision: { bg: "#E8F3ED", border: "#C0D8CA", color: "#2D6A4F" },
  context_drift: { bg: "#FDECEA", border: "#FACAC4", color: "#C0392B" },
  promotion: { bg: "#FBF5E8", border: "#E8D5A0", color: "#8A6A2A" },
};

const personalNotes = [
  {
    title: "Prep for Meridian call",
    body: "Review 3 open tickets + NPS trend. Lead with value delivered. Have 2 expansion options ready. Don't rush — give them space to talk.",
    time: "Today 8:30am",
  },
  {
    title: "Pipeline review prep",
    body: "Open with pessimistic scenario. Atlas Corp decision is the swing factor. James to present SMB numbers.",
    time: "Today 8:45am",
  },
  {
    title: "Atlas Corp context",
    body: "Sarah Chen responds best to direct messaging. Their board is pushing for cost control — multi-year commit framing works well.",
    time: "3 days ago",
  },
];

export default function MemoryPage() {
  const [activeTab, setActiveTab] = useState<
    "memory" | "governance" | "intelligence" | "continuity"
  >("memory");

  const teamMemories = memoryEntries.filter((m) => m.source === "team");
  const personalMemories = memoryEntries.filter((m) => m.source === "personal");
  const twinMemories = memoryEntries.filter((m) => m.source === "twin");

  return (
    <div className="p-6 space-y-6 max-w-6xl">
      {/* Header */}
      <div>
        <h1
          className="text-xl font-bold"
          style={{ fontFamily: "Georgia, serif", color: "#1A3A2A" }}
        >
          Memory View
        </h1>
        <p className="text-sm mt-1" style={{ color: "#8A9E94" }}>
          The knowledge and context that runs beneath everything — shared across all tools,
          surfaces, and agents.
        </p>
      </div>

      {/* Tab navigation */}
      <div className="flex gap-1 rounded-xl p-1" style={{ background: "#F5F2EB" }}>
        {[
          { key: "memory", label: "Knowledge", icon: <BookOpen className="h-3.5 w-3.5" /> },
          {
            key: "governance",
            label: "Governance Trail",
            icon: <Shield className="h-3.5 w-3.5" />,
          },
          {
            key: "intelligence",
            label: "Triage Bot Intelligence",
            icon: <Sparkles className="h-3.5 w-3.5" />,
          },
          {
            key: "continuity",
            label: "Continuity Maintainer",
            icon: <Link2 className="h-3.5 w-3.5" />,
          },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key as typeof activeTab)}
            className="flex items-center gap-1.5 flex-1 justify-center rounded-lg px-3 py-2 text-xs font-medium transition-colors"
            style={{
              background: activeTab === tab.key ? "#FFFFFF" : "transparent",
              color: activeTab === tab.key ? "#1A3A2A" : "#8A9E94",
              border: activeTab === tab.key ? "1px solid #DDD8CE" : "1px solid transparent",
            }}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      {/* Memory tab — 3 columns */}
      {activeTab === "memory" && (
        <div className="grid grid-cols-3 gap-5">
          {/* Team Workspace */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4" style={{ color: "#1A3A2A" }} />
              <p
                className="text-[11px] font-semibold uppercase tracking-widest"
                style={{ color: "#8A9E94" }}
              >
                Team Workspace
              </p>
            </div>
            <div className="space-y-2">
              {teamMemories.map((m) => {
                const tc = typeColors[m.type];
                return (
                  <div
                    key={m.id}
                    className="rounded-xl p-4 space-y-2"
                    style={{ background: "#FFFFFF", border: "1px solid #DDD8CE" }}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p
                        className="text-xs font-semibold leading-snug"
                        style={{ color: "#1A3A2A" }}
                      >
                        {m.title}
                      </p>
                      <span
                        className="text-[10px] px-1.5 py-0.5 rounded-full shrink-0 font-medium"
                        style={{
                          background: tc.bg,
                          color: tc.color,
                          border: `1px solid ${tc.border}`,
                        }}
                      >
                        {m.type}
                      </span>
                    </div>
                    <p className="text-[11px] leading-relaxed" style={{ color: "#4A6458" }}>
                      {m.preview}
                    </p>
                    <div className="flex items-center justify-between">
                      <div className="flex flex-wrap gap-1">
                        {m.tags.map((tag) => (
                          <span
                            key={tag}
                            className="text-[10px] px-1.5 py-0.5 rounded flex items-center gap-1"
                            style={{ background: "#F5F2EB", color: "#8A9E94" }}
                          >
                            <Tag className="h-2 w-2" />
                            {tag}
                          </span>
                        ))}
                      </div>
                      <span className="text-[10px] shrink-0 ml-2" style={{ color: "#B8C8C0" }}>
                        {m.createdAt}
                      </span>
                    </div>
                  </div>
                );
              })}
              <div
                className="rounded-xl p-4 space-y-2"
                style={{ background: "#FFFFFF", border: "1px solid #DDD8CE" }}
              >
                <p className="text-xs font-semibold" style={{ color: "#1A3A2A" }}>
                  Team: Q2 forecast methodology
                </p>
                <p className="text-[11px]" style={{ color: "#4A6458" }}>
                  Weighted pipeline value agreed. James owns SMB. Enterprise at 60% until legal
                  sign-off.
                </p>
                <div className="flex items-center gap-1.5 text-[10px]" style={{ color: "#B8C8C0" }}>
                  <Users className="h-3 w-3" /> 3 contributors · 5 days ago
                </div>
              </div>
            </div>
          </div>

          {/* Personal Knowledge */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <BookOpen className="h-4 w-4" style={{ color: "#1A3A2A" }} />
              <p
                className="text-[11px] font-semibold uppercase tracking-widest"
                style={{ color: "#8A9E94" }}
              >
                Personal Knowledge
              </p>
            </div>

            <div
              className="rounded-xl p-4 space-y-3"
              style={{ background: "#EAF0EC", border: "1px solid #C0D4C8" }}
            >
              <p className="text-[11px] font-semibold" style={{ color: "#1A3A2A" }}>
                Notes for today
              </p>
              <textarea
                className="w-full bg-transparent text-xs placeholder-[#B8C8C0] resize-none outline-none leading-relaxed"
                style={{ color: "#1A3A2A" }}
                rows={3}
                defaultValue=""
                placeholder="Add notes, context, or thoughts for today..."
              />
            </div>

            <div className="space-y-2">
              {personalNotes.map((n, i) => (
                <div
                  key={i}
                  className="rounded-xl p-4 space-y-1.5"
                  style={{ background: "#FFFFFF", border: "1px solid #DDD8CE" }}
                >
                  <p className="text-xs font-semibold" style={{ color: "#1A3A2A" }}>
                    {n.title}
                  </p>
                  <p className="text-[11px] leading-relaxed" style={{ color: "#4A6458" }}>
                    {n.body}
                  </p>
                  <p className="text-[10px]" style={{ color: "#B8C8C0" }}>
                    {n.time}
                  </p>
                </div>
              ))}
            </div>

            {personalMemories.map((m) => {
              const tc = typeColors[m.type];
              return (
                <div
                  key={m.id}
                  className="rounded-xl p-4 space-y-2"
                  style={{ background: "#FFFFFF", border: "1px solid #DDD8CE" }}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-xs font-semibold leading-snug" style={{ color: "#1A3A2A" }}>
                      {m.title}
                    </p>
                    <span
                      className="text-[10px] px-1.5 py-0.5 rounded-full shrink-0 font-medium"
                      style={{
                        background: tc.bg,
                        color: tc.color,
                        border: `1px solid ${tc.border}`,
                      }}
                    >
                      {m.type}
                    </span>
                  </div>
                  <p className="text-[11px] leading-relaxed" style={{ color: "#4A6458" }}>
                    {m.preview}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Conversational (Twin) */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <MessageSquare className="h-4 w-4" style={{ color: "#1A3A2A" }} />
              <p
                className="text-[11px] font-semibold uppercase tracking-widest"
                style={{ color: "#8A9E94" }}
              >
                Conversational
              </p>
            </div>
            <div className="space-y-2">
              {twinMemories.map((m) => (
                <div
                  key={m.id}
                  className="rounded-xl p-3 space-y-2"
                  style={{ background: "#FFFFFF", border: "1px solid #DDD8CE" }}
                >
                  <div className="flex items-start gap-2">
                    <Brain className="h-3.5 w-3.5 shrink-0 mt-0.5" style={{ color: "#1A3A2A" }} />
                    <p className="text-xs font-semibold leading-snug" style={{ color: "#1A3A2A" }}>
                      {m.title}
                    </p>
                  </div>
                  <p className="text-[11px] leading-relaxed pl-5" style={{ color: "#4A6458" }}>
                    {m.preview}
                  </p>
                  {m.entity && (
                    <p className="text-[10px] pl-5" style={{ color: "#B8C8C0" }}>
                      {m.entity} · {m.createdAt}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Governance tab */}
      {activeTab === "governance" && (
        <div className="space-y-3 max-w-3xl">
          <p
            className="text-[10px] font-semibold uppercase tracking-widest mb-1"
            style={{ color: "#8A9E94" }}
          >
            All governance events — what was approved, rejected, blocked, flagged, and what rules
            were applied
          </p>
          {governanceEvents.map((evt) => {
            const badge = govStatusMap[evt.status as keyof typeof govStatusMap];
            return (
              <div
                key={evt.id}
                className="rounded-xl p-4 space-y-2.5"
                style={{ background: "#FFFFFF", border: "1px solid #DDD8CE" }}
              >
                <div className="flex items-start justify-between gap-3">
                  <p className="text-sm font-semibold leading-snug" style={{ color: "#1A3A2A" }}>
                    {evt.action}
                  </p>
                  <span
                    className="text-[10px] font-semibold px-2 py-0.5 rounded-full shrink-0 flex items-center gap-1"
                    style={{
                      background: badge.bg,
                      color: badge.color,
                      border: `1px solid ${badge.border}`,
                    }}
                  >
                    {badge.icon} {evt.status}
                  </span>
                </div>
                {evt.ruleApplied && (
                  <div
                    className="flex items-center gap-2 rounded-lg px-3 py-2"
                    style={{ background: "#FBF5E8", border: "1px solid #E8D5A0" }}
                  >
                    <Shield className="h-3.5 w-3.5 shrink-0" style={{ color: "#B8943F" }} />
                    <p className="text-xs" style={{ color: "#8A6A2A" }}>
                      {evt.ruleApplied}
                    </p>
                  </div>
                )}
                {evt.detail && (
                  <p className="text-[11px] leading-relaxed" style={{ color: "#4A6458" }}>
                    {evt.detail}
                  </p>
                )}
                <div
                  className="flex items-center justify-between text-[10px]"
                  style={{ color: "#B8C8C0" }}
                >
                  <span className="flex items-center gap-1">
                    <Clock className="h-3 w-3" /> {evt.timestamp}
                  </span>
                  <span>
                    {evt.agent}
                    {evt.entityName ? ` · ${evt.entityName}` : ""}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Intelligence tab */}
      {activeTab === "intelligence" && (
        <div className="space-y-3 max-w-3xl">
          <p
            className="text-[10px] font-semibold uppercase tracking-widest mb-1"
            style={{ color: "#8A9E94" }}
          >
            Triage Bot — proactive risks, opportunities, patterns, and suggestions surfaced from
            connected tools
          </p>
          {triageBotInsights.map((insight) => (
            <div
              key={insight.id}
              className="rounded-xl p-4 space-y-3"
              style={{
                background: insightStyle[insight.type].bg,
                border: `1px solid ${insightStyle[insight.type].border}`,
              }}
            >
              <div className="flex items-start gap-2.5">
                {insightStyle[insight.type].icon}
                <p className="text-sm font-semibold leading-snug" style={{ color: "#1A3A2A" }}>
                  {insight.title}
                </p>
              </div>
              <p className="text-[11px] leading-relaxed" style={{ color: "#4A6458" }}>
                {insight.body}
              </p>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div
                    className="h-1 w-20 rounded-full overflow-hidden"
                    style={{ background: "#DDD8CE" }}
                  >
                    <div
                      className="h-full rounded-full"
                      style={{ width: `${insight.confidence}%`, background: "#1A3A2A" }}
                    />
                  </div>
                  <span className="text-[10px]" style={{ color: "#8A9E94" }}>
                    {insight.confidence}% confidence
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  {insight.linkedEntities?.length && (
                    <span className="text-[10px]" style={{ color: "#B8C8C0" }}>
                      {insight.linkedEntities.join(", ")}
                    </span>
                  )}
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
              <p className="text-[10px]" style={{ color: "#B8C8C0" }}>
                {insight.createdAt}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Continuity Maintainer tab */}
      {activeTab === "continuity" && (
        <div className="space-y-3 max-w-3xl">
          <div
            className="flex items-start gap-3 rounded-xl px-4 py-3"
            style={{ background: "#EAF0EC", border: "1px solid #C0D4C8" }}
          >
            <Link2 className="h-4 w-4 shrink-0 mt-0.5" style={{ color: "#1A3A2A" }} />
            <p className="text-xs leading-relaxed" style={{ color: "#1A3A2A" }}>
              The Continuity Maintainer ensures tomorrow&apos;s Twin knows everything today&apos;s
              Twin learned. It writes session summaries, detects context drift, and promotes
              important patterns to org memory.
            </p>
          </div>
          {continuityEntries.map((entry) => {
            const style = continuityTypeStyle[entry.type];
            return (
              <div
                key={entry.id}
                className="rounded-xl p-4 space-y-2"
                style={{ background: "#FFFFFF", border: "1px solid #DDD8CE" }}
              >
                <div className="flex items-start justify-between gap-3">
                  <p className="text-sm font-semibold leading-snug" style={{ color: "#1A3A2A" }}>
                    {entry.title}
                  </p>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {entry.promoted && (
                      <span
                        className="text-[10px] font-medium px-1.5 py-0.5 rounded-full flex items-center gap-1"
                        style={{
                          background: "#FBF5E8",
                          color: "#8A6A2A",
                          border: "1px solid #E8D5A0",
                        }}
                      >
                        <ArrowUpCircle className="h-2.5 w-2.5" /> promoted
                      </span>
                    )}
                    <span
                      className="text-[10px] font-semibold px-2 py-0.5 rounded-full"
                      style={{
                        background: style.bg,
                        color: style.color,
                        border: `1px solid ${style.border}`,
                      }}
                    >
                      {entry.type.replace("_", " ")}
                    </span>
                  </div>
                </div>
                <p className="text-[11px] leading-relaxed" style={{ color: "#4A6458" }}>
                  {entry.body}
                </p>
                <div
                  className="flex items-center justify-between text-[10px]"
                  style={{ color: "#B8C8C0" }}
                >
                  <span className="flex items-center gap-1">
                    <Clock className="h-3 w-3" /> {entry.timestamp}
                  </span>
                  <span
                    className="px-1.5 py-0.5 rounded text-[10px]"
                    style={{ background: "#F5F2EB", color: "#8A9E94" }}
                  >
                    {entry.memoryLayer} memory
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
