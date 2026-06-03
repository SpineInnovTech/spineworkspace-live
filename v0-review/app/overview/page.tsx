import { Brain, AlertTriangle, TrendingUp, Clock, ArrowRight, Cpu } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { orgHealth, morningBriefing, kpis, daySignals, todaysCalendar } from "@/lib/mock-data";
import { ContextChip } from "@/components/ambient/context-chip";

export default function OverviewPage() {
  return (
    <div className="p-6 space-y-6 max-w-5xl">
      {/* Page title */}
      <div>
        <h1
          className="text-xl font-bold leading-tight"
          style={{ fontFamily: "Georgia, serif", color: "#1A3A2A" }}
        >
          Good morning, Nirmal.
        </h1>
        <p className="text-sm mt-1" style={{ color: "#8A9E94" }}>
          Here&apos;s the lay of the land before you dive in.
        </p>
      </div>

      {/* Row 1: Briefing + Org Health */}
      <div className="grid grid-cols-3 gap-4">
        {/* Twin morning briefing */}
        <div
          className="col-span-2 rounded-xl p-4"
          style={{ background: "#EAF0EC", border: "1px solid #C0D4C8" }}
        >
          <div className="flex items-center gap-2 mb-3">
            <Brain className="h-4 w-4" style={{ color: "#1A3A2A" }} />
            <span
              className="text-xs font-semibold uppercase tracking-wide"
              style={{ color: "#1A3A2A", fontFamily: "Georgia, serif" }}
            >
              Twin Morning Briefing
            </span>
          </div>
          <p className="text-sm leading-relaxed" style={{ color: "#1A3A2A" }}>
            {morningBriefing}
          </p>
          <div className="mt-3 flex items-center gap-3">
            <ContextChip
              chips={{ memories: 8, rulesApplied: 2, governanceEvents: 3 }}
              memoryHref="/memory"
            />
            <Link
              href="/priorities"
              className="text-xs font-medium flex items-center gap-1 transition-colors"
              style={{ color: "#B8943F" }}
            >
              See my priorities <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
        </div>

        {/* Org health */}
        <div
          className="rounded-xl p-4 flex flex-col items-center justify-center text-center"
          style={{ background: "#FFFFFF", border: "1px solid #DDD8CE" }}
        >
          <p className="text-[10px] uppercase tracking-widest mb-3" style={{ color: "#8A9E94" }}>
            Org Health
          </p>
          <div
            className={cn(
              "relative h-20 w-20 rounded-full flex items-center justify-center mb-3 border-4"
            )}
            style={{
              borderColor:
                orgHealth.color === "green"
                  ? "#2D6A4F"
                  : orgHealth.color === "amber"
                    ? "#B8943F"
                    : "#C0392B",
            }}
          >
            <span
              className="text-2xl font-bold"
              style={{
                fontFamily: "Georgia, serif",
                color:
                  orgHealth.color === "green"
                    ? "#2D6A4F"
                    : orgHealth.color === "amber"
                      ? "#B8943F"
                      : "#C0392B",
              }}
            >
              {orgHealth.score}
            </span>
          </div>
          <p
            className="text-sm font-semibold"
            style={{ fontFamily: "Georgia, serif", color: "#1A3A2A" }}
          >
            {orgHealth.label}
          </p>
          <p className="text-[11px] mt-1" style={{ color: "#8A9E94" }}>
            +2 from yesterday
          </p>
        </div>
      </div>

      {/* Row 2: KPIs */}
      <div>
        <p
          className="text-[10px] font-semibold uppercase tracking-widest mb-3"
          style={{ color: "#8A9E94" }}
        >
          At a Glance
        </p>
        <div className="grid grid-cols-6 gap-3">
          {kpis.map((kpi, i) => (
            <div
              key={i}
              className="rounded-xl p-3"
              style={{ background: "#FFFFFF", border: "1px solid #DDD8CE" }}
            >
              <p
                className="text-[10px] uppercase tracking-wide mb-1.5"
                style={{ color: "#8A9E94" }}
              >
                {kpi.label}
              </p>
              <p
                className="text-xl font-bold"
                style={{ fontFamily: "Georgia, serif", color: "#1A3A2A" }}
              >
                {kpi.value}
              </p>
              <p
                className="text-[11px] font-medium mt-0.5"
                style={{
                  color:
                    kpi.color === "green"
                      ? "#2D6A4F"
                      : kpi.color === "amber"
                        ? "#B8943F"
                        : kpi.color === "red"
                          ? "#C0392B"
                          : "#8A9E94",
                }}
              >
                {kpi.trend === "up" ? "▲" : kpi.trend === "down" ? "▼" : "—"} {kpi.delta}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Row 3: Priority signals + Calendar */}
      <div className="grid grid-cols-3 gap-4">
        {/* Signals */}
        <div className="col-span-2 space-y-3">
          <p
            className="text-[10px] font-semibold uppercase tracking-widest"
            style={{ color: "#8A9E94" }}
          >
            Priority Signals
          </p>
          {daySignals.map((signal) => (
            <div
              key={signal.id}
              className="rounded-xl p-4"
              style={{
                background: "#FFFFFF",
                border: `1px solid ${
                  signal.urgency === "critical"
                    ? "#FACAC4"
                    : signal.urgency === "high"
                      ? "#E8D5A0"
                      : "#DDD8CE"
                }`,
              }}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-2.5 min-w-0">
                  <div
                    className="mt-1 h-2 w-2 rounded-full shrink-0"
                    style={{
                      background:
                        signal.urgency === "critical"
                          ? "#C0392B"
                          : signal.urgency === "high"
                            ? "#B8943F"
                            : signal.urgency === "medium"
                              ? "#4A7C59"
                              : "#DDD8CE",
                    }}
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold" style={{ color: "#1A3A2A" }}>
                      {signal.title}
                    </p>
                    <p className="text-xs mt-0.5 leading-relaxed" style={{ color: "#4A6458" }}>
                      {signal.description}
                    </p>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-2 shrink-0">
                  <span
                    className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full"
                    style={{
                      background:
                        signal.urgency === "critical"
                          ? "#FDECEA"
                          : signal.urgency === "high"
                            ? "#FBF5E8"
                            : signal.urgency === "medium"
                              ? "#E8F3ED"
                              : "#F5F2EB",
                      color:
                        signal.urgency === "critical"
                          ? "#C0392B"
                          : signal.urgency === "high"
                            ? "#8A6A2A"
                            : signal.urgency === "medium"
                              ? "#2D6A4F"
                              : "#8A9E94",
                      border: `1px solid ${
                        signal.urgency === "critical"
                          ? "#FACAC4"
                          : signal.urgency === "high"
                            ? "#E8D5A0"
                            : signal.urgency === "medium"
                              ? "#C0D8CA"
                              : "#DDD8CE"
                      }`,
                    }}
                  >
                    {signal.urgency}
                  </span>
                  {signal.href && (
                    <Link
                      href={signal.href}
                      className="text-[11px] font-medium flex items-center gap-0.5 transition-colors"
                      style={{ color: "#B8943F" }}
                    >
                      Go <ArrowRight className="h-2.5 w-2.5" />
                    </Link>
                  )}
                </div>
              </div>
              <div className="mt-3 flex items-center justify-between">
                <ContextChip chips={signal.contextChips} />
                <span className="text-[10px] flex items-center gap-1" style={{ color: "#B8C8C0" }}>
                  <Clock className="h-2.5 w-2.5" />
                  {signal.time}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Today's calendar */}
        <div className="space-y-3">
          <p
            className="text-[10px] font-semibold uppercase tracking-widest"
            style={{ color: "#8A9E94" }}
          >
            Today&apos;s Schedule
          </p>
          <div
            className="rounded-xl overflow-hidden"
            style={{ background: "#FFFFFF", border: "1px solid #DDD8CE" }}
          >
            {todaysCalendar.map((event, i) => (
              <div
                key={i}
                className="flex items-start gap-3 p-3"
                style={{
                  borderBottom: i < todaysCalendar.length - 1 ? "1px solid #F5F2EB" : "none",
                }}
              >
                <span
                  className="text-[10px] font-mono mt-0.5 w-14 shrink-0"
                  style={{ color: "#B8C8C0" }}
                >
                  {event.time}
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-medium" style={{ color: "#1A3A2A" }}>
                    {event.title}
                  </p>
                  <span
                    className="text-[10px] px-1.5 py-0.5 rounded mt-1 inline-block"
                    style={
                      event.type === "client"
                        ? { background: "#EAF0EC", color: "#1A3A2A", border: "1px solid #C0D4C8" }
                        : { background: "#F5F2EB", color: "#8A9E94", border: "1px solid #DDD8CE" }
                    }
                  >
                    {event.type}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Agent status */}
          <div
            className="rounded-xl p-3"
            style={{ background: "#FBF5E8", border: "1px solid #E8D5A0" }}
          >
            <div className="flex items-center gap-2 mb-2">
              <Cpu className="h-3.5 w-3.5" style={{ color: "#B8943F" }} />
              <span
                className="text-xs font-semibold"
                style={{ color: "#8A6A2A", fontFamily: "Georgia, serif" }}
              >
                Triage Bot
              </span>
              <div
                className="ml-auto h-1.5 w-1.5 rounded-full animate-pulse"
                style={{ background: "#B8943F" }}
              />
            </div>
            <p className="text-[11px] leading-relaxed" style={{ color: "#8A6A2A" }}>
              Running 3 background tasks. CRM sync queued. Proposal draft 68% complete.
            </p>
            <Link
              href="/work/ops-command"
              className="text-[11px] font-medium flex items-center gap-1 mt-2 transition-colors"
              style={{ color: "#B8943F" }}
            >
              View activity <ArrowRight className="h-2.5 w-2.5" />
            </Link>
          </div>

          {/* Quick nav */}
          <div className="space-y-1.5">
            <p className="text-[10px] uppercase tracking-widest" style={{ color: "#B8C8C0" }}>
              Quick nav
            </p>
            <Link
              href="/priorities"
              className="flex items-center justify-between w-full rounded-lg px-3 py-2.5 transition-colors"
              style={{ background: "#FFFFFF", border: "1px solid #DDD8CE" }}
            >
              <span className="text-xs font-medium" style={{ color: "#1A3A2A" }}>
                Go to Priorities
              </span>
              <ArrowRight className="h-3.5 w-3.5" style={{ color: "#B8C8C0" }} />
            </Link>
            <Link
              href="/preparation"
              className="flex items-center justify-between w-full rounded-lg px-3 py-2.5 transition-colors"
              style={{ background: "#FFFFFF", border: "1px solid #DDD8CE" }}
            >
              <span className="text-xs font-medium" style={{ color: "#1A3A2A" }}>
                Prepare for work
              </span>
              <ArrowRight className="h-3.5 w-3.5" style={{ color: "#B8C8C0" }} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
