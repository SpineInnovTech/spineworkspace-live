import {
  governanceEvents,
  triageBotInsights,
  agentDefinitions,
  operatorActions,
} from "@/lib/mock-data";
import type { AgentDefinition, OperatorAction } from "@/lib/types";
import {
  Shield,
  CheckCircle2,
  XCircle,
  Ban,
  Flag,
  Activity,
  Clock,
  Cpu,
  AlertTriangle,
  Lightbulb,
  TrendingUp,
  Sparkles,
  ArrowRight,
  Brain,
  Zap,
  Link2,
} from "lucide-react";
import { cn } from "@/lib/utils";

const agentStatusStyle: Record<string, { bg: string; color: string; border: string; dot: string }> =
  {
    active: { bg: "#E8F3ED", color: "#2D6A4F", border: "#C0D8CA", dot: "#2D6A4F" },
    idle: { bg: "#F5F2EB", color: "#8A9E94", border: "#DDD8CE", dot: "#B8C8C0" },
    waiting_hitl: { bg: "#FBF5E8", color: "#8A6A2A", border: "#E8D5A0", dot: "#B8943F" },
    error: { bg: "#FDECEA", color: "#C0392B", border: "#FACAC4", dot: "#C0392B" },
  };

const agentIcon: Record<string, React.ReactNode> = {
  triage_bot: <Sparkles className="h-4 w-4" style={{ color: "#B8943F" }} />,
  twin: <Brain className="h-4 w-4" style={{ color: "#1A3A2A" }} />,
  operator: <Zap className="h-4 w-4" style={{ color: "#1A3A2A" }} />,
  continuity_maintainer: <Link2 className="h-4 w-4" style={{ color: "#1A3A2A" }} />,
};

const opActionStyle: Record<string, { bg: string; color: string; border: string }> = {
  pending_approval: { bg: "#FBF5E8", color: "#8A6A2A", border: "#E8D5A0" },
  executing: { bg: "#EAF0EC", color: "#1A3A2A", border: "#C0D4C8" },
  completed: { bg: "#E8F3ED", color: "#2D6A4F", border: "#C0D8CA" },
  failed: { bg: "#FDECEA", color: "#C0392B", border: "#FACAC4" },
  blocked: { bg: "#FDECEA", color: "#C0392B", border: "#FACAC4" },
};

function AgentCard({ agent }: { agent: AgentDefinition }) {
  const style = agentStatusStyle[agent.status];
  return (
    <div
      className="rounded-xl p-4 space-y-3"
      style={{ background: "#FFFFFF", border: "1px solid #DDD8CE" }}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div
            className="h-8 w-8 rounded-lg flex items-center justify-center shrink-0"
            style={{ background: "#F5F2EB" }}
          >
            {agentIcon[agent.id]}
          </div>
          <div>
            <p
              className="text-sm font-bold"
              style={{ fontFamily: "Georgia, serif", color: "#1A3A2A" }}
            >
              {agent.name}
            </p>
            <p className="text-[11px] mt-0.5" style={{ color: "#8A9E94" }}>
              {agent.role}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <div className="h-1.5 w-1.5 rounded-full" style={{ background: style.dot }} />
          <span
            className="text-[10px] font-semibold px-2 py-0.5 rounded-full"
            style={{
              background: style.bg,
              color: style.color,
              border: `1px solid ${style.border}`,
            }}
          >
            {agent.status === "waiting_hitl" ? "waiting HITL" : agent.status}
          </span>
        </div>
      </div>
      {agent.currentTask && (
        <p className="text-[11px] leading-relaxed px-1" style={{ color: "#4A6458" }}>
          {agent.currentTask}
        </p>
      )}
      <div className="grid grid-cols-2 gap-1.5">
        {agent.metrics.map((m, i) => (
          <div key={i} className="rounded-md px-2.5 py-1.5" style={{ background: "#FAF8F5" }}>
            <p className="text-[10px] uppercase tracking-wide" style={{ color: "#B8C8C0" }}>
              {m.label}
            </p>
            <p
              className="text-sm font-bold mt-0.5"
              style={{ fontFamily: "Georgia, serif", color: "#1A3A2A" }}
            >
              {m.value}
            </p>
          </div>
        ))}
      </div>
      <p className="text-[10px] flex items-center gap-1" style={{ color: "#B8C8C0" }}>
        <Clock className="h-2.5 w-2.5" /> {agent.lastAction} · {agent.lastActionTime}
      </p>
    </div>
  );
}

const hitlQueue = [
  {
    id: "h1",
    title: "Send follow-up email to Atlas Corp",
    agent: "Twin",
    entity: "Atlas Corp",
    drafted: "Today 7:14am",
    urgency: "critical",
  },
  {
    id: "h2",
    title: "Delegate task #tk4 to James T.",
    agent: "Twin",
    entity: "Tasks",
    drafted: "Today 7:22am",
    urgency: "medium",
  },
];

const govStatusMap = {
  approved: {
    bg: "#E8F3ED",
    color: "#2D6A4F",
    border: "#C0D8CA",
    icon: <CheckCircle2 className="h-3.5 w-3.5" style={{ color: "#2D6A4F" }} />,
  },
  rejected: {
    bg: "#FDECEA",
    color: "#C0392B",
    border: "#FACAC4",
    icon: <XCircle className="h-3.5 w-3.5" style={{ color: "#C0392B" }} />,
  },
  blocked: {
    bg: "#FDECEA",
    color: "#C0392B",
    border: "#FACAC4",
    icon: <Ban className="h-3.5 w-3.5" style={{ color: "#C0392B" }} />,
  },
  flagged: {
    bg: "#FBF5E8",
    color: "#8A6A2A",
    border: "#E8D5A0",
    icon: <Flag className="h-3.5 w-3.5" style={{ color: "#B8943F" }} />,
  },
  completed: {
    bg: "#F5F2EB",
    color: "#8A9E94",
    border: "#DDD8CE",
    icon: <Activity className="h-3.5 w-3.5" style={{ color: "#8A9E94" }} />,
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

export default function OpsCommandPage() {
  return (
    <div className="p-5 space-y-5">
      <div>
        <h2
          className="text-base font-bold"
          style={{ fontFamily: "Georgia, serif", color: "#1A3A2A" }}
        >
          Ops Command
        </h2>
        <p className="text-xs mt-0.5" style={{ color: "#8A9E94" }}>
          HITL approval queue, error log, and agent oversight
        </p>
      </div>

      {/* 4 Agent Status Grid */}
      <div>
        <p
          className="text-[10px] font-semibold uppercase tracking-widest mb-3"
          style={{ color: "#8A9E94" }}
        >
          Agent Status
        </p>
        <div className="grid grid-cols-2 gap-4">
          {agentDefinitions.map((agent) => (
            <AgentCard key={agent.id} agent={agent} />
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-5">
        {/* HITL queue */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Shield className="h-4 w-4" style={{ color: "#B8943F" }} />
            <p
              className="text-[11px] font-semibold uppercase tracking-widest"
              style={{ color: "#8A9E94" }}
            >
              HITL Approval Queue
            </p>
            <span
              className="text-[10px] font-semibold px-2 py-0.5 rounded-full"
              style={{ background: "#FBF5E8", color: "#8A6A2A", border: "1px solid #E8D5A0" }}
            >
              {hitlQueue.length} pending
            </span>
          </div>
          {hitlQueue.map((item) => (
            <div
              key={item.id}
              className="rounded-xl p-4 space-y-3"
              style={{ background: "#FFFFFF", border: "1px solid #E8D5A0" }}
            >
              <div className="flex items-start justify-between">
                <p className="text-sm font-semibold" style={{ color: "#1A3A2A" }}>
                  {item.title}
                </p>
                <span
                  className="text-[10px] font-semibold px-2 py-0.5 rounded-full shrink-0"
                  style={
                    item.urgency === "critical"
                      ? { background: "#FDECEA", color: "#C0392B", border: "1px solid #FACAC4" }
                      : { background: "#EAF0EC", color: "#1A3A2A", border: "1px solid #C0D4C8" }
                  }
                >
                  {item.urgency}
                </span>
              </div>
              <p className="text-[11px]" style={{ color: "#8A9E94" }}>
                {item.agent} · {item.entity} · {item.drafted}
              </p>
              <div className="flex gap-2">
                <button
                  className="flex-1 flex items-center justify-center gap-1.5 text-xs rounded-lg py-2 font-semibold transition-colors"
                  style={{ background: "#1A3A2A", color: "#FAF8F5" }}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" /> Approve
                </button>
                <button
                  className="flex-1 flex items-center justify-center gap-1.5 text-xs rounded-lg py-2 transition-colors"
                  style={{
                    background: "transparent",
                    color: "#4A6458",
                    border: "1px solid #DDD8CE",
                  }}
                >
                  Review
                </button>
                <button
                  className="flex items-center justify-center gap-1 text-xs rounded-lg px-3 py-2 transition-colors"
                  style={{ background: "#FDECEA", color: "#C0392B", border: "1px solid #FACAC4" }}
                >
                  <XCircle className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Operator execution log */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Zap className="h-4 w-4" style={{ color: "#1A3A2A" }} />
            <p
              className="text-[11px] font-semibold uppercase tracking-widest"
              style={{ color: "#8A9E94" }}
            >
              Operator — Execution Log
            </p>
          </div>
          <div className="space-y-2">
            {operatorActions.map((action) => {
              const s = opActionStyle[action.status];
              return (
                <div
                  key={action.id}
                  className="rounded-xl p-3 space-y-1.5"
                  style={{ background: "#FFFFFF", border: "1px solid #DDD8CE" }}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-xs font-semibold leading-snug" style={{ color: "#1A3A2A" }}>
                      {action.title}
                    </p>
                    <span
                      className="text-[10px] font-medium px-1.5 py-0.5 rounded-full shrink-0"
                      style={{ background: s.bg, color: s.color, border: `1px solid ${s.border}` }}
                    >
                      {action.status.replace("_", " ")}
                    </span>
                  </div>
                  <p className="text-[10px]" style={{ color: "#8A9E94" }}>
                    {action.tool}
                  </p>
                  <p className="text-[11px] leading-relaxed" style={{ color: "#4A6458" }}>
                    {action.detail}
                  </p>
                  <p className="text-[10px]" style={{ color: "#B8C8C0" }}>
                    {action.timestamp} · {action.entity} · by {action.initiatedBy}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Triage Bot intelligence */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4" style={{ color: "#B8943F" }} />
          <p
            className="text-[11px] font-semibold uppercase tracking-widest"
            style={{ color: "#8A9E94" }}
          >
            Triage Bot Intelligence
          </p>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {triageBotInsights.map((insight) => (
            <div
              key={insight.id}
              className="rounded-xl p-4 space-y-2"
              style={{
                background: insightStyle[insight.type].bg,
                border: `1px solid ${insightStyle[insight.type].border}`,
              }}
            >
              <div className="flex items-start gap-2">
                {insightStyle[insight.type].icon}
                <p className="text-xs font-semibold leading-snug" style={{ color: "#1A3A2A" }}>
                  {insight.title}
                </p>
              </div>
              <p className="text-[11px] leading-relaxed" style={{ color: "#4A6458" }}>
                {insight.body}
              </p>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div
                    className="h-1 w-16 rounded-full overflow-hidden"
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
      </div>
    </div>
  );
}
