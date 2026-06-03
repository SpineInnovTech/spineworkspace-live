import {
  Brain,
  ArrowRight,
  Clock,
  Users,
  ChevronRight,
  Sparkles,
  CheckCircle2,
  Circle,
  AlertCircle,
  Shield,
  Flag,
  CheckCircle,
  XCircle,
} from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { priorityItems, triageBotInsights, governanceEvents } from "@/lib/mock-data";
import { ContextChip } from "@/components/ambient/context-chip";

const urgencyBorder = {
  critical: "#FACAC4",
  high: "#E8D5A0",
  medium: "#DDD8CE",
  low: "#DDD8CE",
};
const urgencyBadge = {
  critical: { bg: "#FDECEA", color: "#C0392B", border: "#FACAC4" },
  high: { bg: "#FBF5E8", color: "#8A6A2A", border: "#E8D5A0" },
  medium: { bg: "#E8F3ED", color: "#2D6A4F", border: "#C0D8CA" },
  low: { bg: "#F5F2EB", color: "#8A9E94", border: "#DDD8CE" },
};

const statusIconMap = {
  pending: <Circle className="h-4 w-4" style={{ color: "#B8C8C0" }} />,
  in_progress: (
    <div
      className="h-4 w-4 rounded-full border-2 border-t-transparent animate-spin"
      style={{ borderColor: "#1A3A2A" }}
    />
  ),
  done: <CheckCircle2 className="h-4 w-4" style={{ color: "#2D6A4F" }} />,
  deferred: <Circle className="h-4 w-4" style={{ color: "#DDD8CE" }} />,
};

const govStatusBadge = {
  approved: {
    bg: "#E8F3ED",
    color: "#2D6A4F",
    border: "#C0D8CA",
    icon: <CheckCircle className="h-3 w-3" />,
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
    icon: <XCircle className="h-3 w-3" />,
  },
  flagged: {
    bg: "#FBF5E8",
    color: "#8A6A2A",
    border: "#E8D5A0",
    icon: <Flag className="h-3 w-3" />,
  },
  completed: { bg: "#F5F2EB", color: "#8A9E94", border: "#DDD8CE", icon: null },
};

const insightStyle = {
  risk: {
    bg: "#FDECEA",
    border: "#FACAC4",
    icon: <AlertCircle className="h-3.5 w-3.5 shrink-0 mt-0.5" style={{ color: "#C0392B" }} />,
  },
  opportunity: {
    bg: "#E8F3ED",
    border: "#C0D8CA",
    icon: <Sparkles className="h-3.5 w-3.5 shrink-0 mt-0.5" style={{ color: "#2D6A4F" }} />,
  },
  pattern: {
    bg: "#FBF5E8",
    border: "#E8D5A0",
    icon: <Sparkles className="h-3.5 w-3.5 shrink-0 mt-0.5" style={{ color: "#B8943F" }} />,
  },
  suggestion: {
    bg: "#EAF0EC",
    border: "#C0D4C8",
    icon: <Sparkles className="h-3.5 w-3.5 shrink-0 mt-0.5" style={{ color: "#1A3A2A" }} />,
  },
};

export default function PrioritiesPage() {
  const hitlPending = governanceEvents.filter((e) => e.status === "flagged");

  return (
    <div className="p-6 space-y-6 max-w-5xl">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1
            className="text-xl font-bold leading-tight"
            style={{ fontFamily: "Georgia, serif", color: "#1A3A2A" }}
          >
            Intent &amp; Priorities
          </h1>
          <p className="text-sm mt-1" style={{ color: "#8A9E94" }}>
            What matters today, why it matters, and when to act.
          </p>
        </div>
        <div
          className="flex items-center gap-2 rounded-lg px-3 py-2"
          style={{ background: "#EAF0EC", border: "1px solid #C0D4C8" }}
        >
          <Brain className="h-4 w-4" style={{ color: "#1A3A2A" }} />
          <span className="text-xs font-medium" style={{ color: "#1A3A2A" }}>
            Twin-ranked by urgency &amp; impact
          </span>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-5">
        {/* Priority list */}
        <div className="col-span-2 space-y-3">
          <p
            className="text-[10px] font-semibold uppercase tracking-widest"
            style={{ color: "#8A9E94" }}
          >
            Prioritised Actions
          </p>

          {priorityItems.map((item, index) => (
            <div
              key={item.id}
              className="rounded-xl p-4 space-y-3"
              style={{ background: "#FFFFFF", border: `1px solid ${urgencyBorder[item.urgency]}` }}
            >
              {/* Top row */}
              <div className="flex items-start gap-3">
                <div className="flex items-center gap-2 mt-0.5 shrink-0">
                  <span className="text-[11px] font-mono w-4" style={{ color: "#B8C8C0" }}>
                    #{index + 1}
                  </span>
                  {statusIconMap[item.status]}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-semibold leading-snug" style={{ color: "#1A3A2A" }}>
                      {item.title}
                    </p>
                    <span
                      className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full shrink-0"
                      style={{
                        background: urgencyBadge[item.urgency].bg,
                        color: urgencyBadge[item.urgency].color,
                        border: `1px solid ${urgencyBadge[item.urgency].border}`,
                      }}
                    >
                      {item.urgency}
                    </span>
                  </div>

                  {/* Why now */}
                  <div className="mt-1.5 flex items-start gap-1.5">
                    <AlertCircle className="h-3 w-3 mt-0.5 shrink-0" style={{ color: "#B8943F" }} />
                    <p className="text-xs leading-relaxed" style={{ color: "#4A6458" }}>
                      <span className="font-semibold" style={{ color: "#8A6A2A" }}>
                        Why now:{" "}
                      </span>
                      {item.whyNow}
                    </p>
                  </div>
                </div>
              </div>

              {/* Twin recommendation */}
              {item.twinRecommendation && (
                <div
                  className="flex items-start gap-2 rounded-lg px-3 py-2.5"
                  style={{ background: "#EAF0EC", border: "1px solid #C0D4C8" }}
                >
                  <Brain className="h-3.5 w-3.5 shrink-0 mt-0.5" style={{ color: "#1A3A2A" }} />
                  <p className="text-xs leading-relaxed" style={{ color: "#1A3A2A" }}>
                    {item.twinRecommendation}
                  </p>
                </div>
              )}

              {/* Footer */}
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 text-[11px]" style={{ color: "#8A9E94" }}>
                  <span className="flex items-center gap-1">
                    <Clock className="h-3 w-3" /> {item.due}
                  </span>
                  <span className="flex items-center gap-1">
                    <Users className="h-3 w-3" /> {item.assignees.join(", ")}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <ContextChip chips={item.contextChips} />
                  <Link
                    href={item.href}
                    className="flex items-center gap-1 text-[11px] font-medium transition-colors"
                    style={{ color: "#B8943F" }}
                  >
                    Open <ChevronRight className="h-3 w-3" />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Right column */}
        <div className="space-y-5">
          {/* HITL Approvals */}
          <div>
            <p
              className="text-[10px] font-semibold uppercase tracking-widest mb-2"
              style={{ color: "#8A9E94" }}
            >
              Decisions Pending
            </p>
            <div className="space-y-2">
              {hitlPending.map((evt) => (
                <div
                  key={evt.id}
                  className="rounded-xl p-3 space-y-2"
                  style={{ background: "#FBF5E8", border: "1px solid #E8D5A0" }}
                >
                  <div className="flex items-start gap-2">
                    <Shield className="h-3.5 w-3.5 shrink-0 mt-0.5" style={{ color: "#B8943F" }} />
                    <p className="text-xs font-medium leading-snug" style={{ color: "#1A3A2A" }}>
                      {evt.action}
                    </p>
                  </div>
                  <p className="text-[11px] leading-relaxed" style={{ color: "#8A6A2A" }}>
                    {evt.detail}
                  </p>
                  {evt.ruleApplied && (
                    <p className="text-[10px]" style={{ color: "#B8943F" }}>
                      {evt.ruleApplied}
                    </p>
                  )}
                  <div className="flex gap-2 mt-1">
                    <button
                      className="flex-1 text-[11px] font-semibold rounded-md py-2 transition-colors"
                      style={{ background: "#1A3A2A", color: "#FAF8F5" }}
                    >
                      Approve
                    </button>
                    <button
                      className="flex-1 text-[11px] font-medium rounded-md py-2 transition-colors"
                      style={{
                        background: "transparent",
                        color: "#4A6458",
                        border: "1px solid #DDD8CE",
                      }}
                    >
                      Review
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Triage Bot Insights */}
          <div>
            <p
              className="text-[10px] font-semibold uppercase tracking-widest mb-2"
              style={{ color: "#8A9E94" }}
            >
              Triage Bot Insights
            </p>
            <div className="space-y-2">
              {triageBotInsights.slice(0, 3).map((insight) => (
                <div
                  key={insight.id}
                  className="rounded-xl border p-3 space-y-2"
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
                  <p
                    className="text-[11px] leading-relaxed line-clamp-2"
                    style={{ color: "#4A6458" }}
                  >
                    {insight.body}
                  </p>
                  <div className="flex items-center justify-between">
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
                      className="text-[11px] font-medium flex items-center gap-1 transition-colors"
                      style={{ color: "#B8943F" }}
                    >
                      {insight.action} <ArrowRight className="h-2.5 w-2.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Governance trail summary */}
          <div>
            <p
              className="text-[10px] font-semibold uppercase tracking-widest mb-2"
              style={{ color: "#8A9E94" }}
            >
              Governance Trail
            </p>
            <div className="space-y-1.5">
              {governanceEvents.slice(0, 3).map((evt) => {
                const badge = govStatusBadge[evt.status as keyof typeof govStatusBadge];
                return (
                  <div
                    key={evt.id}
                    className="rounded-lg p-2.5 space-y-1"
                    style={{ background: "#FFFFFF", border: "1px solid #DDD8CE" }}
                  >
                    <div className="flex items-start justify-between gap-1.5">
                      <p
                        className="text-[11px] leading-snug line-clamp-2"
                        style={{ color: "#1A3A2A" }}
                      >
                        {evt.action}
                      </p>
                      <span
                        className="text-[10px] font-medium px-1.5 py-0.5 rounded-full shrink-0 flex items-center gap-1"
                        style={{
                          background: badge.bg,
                          color: badge.color,
                          border: `1px solid ${badge.border}`,
                        }}
                      >
                        {badge.icon}
                        {evt.status}
                      </span>
                    </div>
                    {evt.ruleApplied && (
                      <p className="text-[10px]" style={{ color: "#B8943F" }}>
                        {evt.ruleApplied}
                      </p>
                    )}
                    <p className="text-[10px]" style={{ color: "#B8C8C0" }}>
                      {evt.timestamp} · {evt.agent}
                    </p>
                  </div>
                );
              })}
              <Link
                href="/memory"
                className="flex items-center gap-1 text-[11px] font-medium transition-colors"
                style={{ color: "#B8943F" }}
              >
                View full governance trail <ArrowRight className="h-2.5 w-2.5" />
              </Link>
            </div>
          </div>

          {/* Nav to next surface */}
          <Link
            href="/preparation"
            className="flex items-center justify-between w-full rounded-xl px-4 py-3 transition-colors"
            style={{ background: "#1A3A2A" }}
          >
            <div>
              <p
                className="text-sm font-semibold"
                style={{ color: "#FAF8F5", fontFamily: "Georgia, serif" }}
              >
                Prepare to act
              </p>
              <p className="text-xs mt-0.5" style={{ color: "rgba(255,255,255,0.5)" }}>
                Where to go &amp; what to bring
              </p>
            </div>
            <ArrowRight className="h-4 w-4" style={{ color: "rgba(255,255,255,0.6)" }} />
          </Link>
        </div>
      </div>
    </div>
  );
}
