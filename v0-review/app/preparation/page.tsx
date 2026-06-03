import { Brain, ArrowRight, Plug, FileText, Zap, Shield, Cpu } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { connectors, workModules, governanceEvents, priorityItems } from "@/lib/mock-data";
import { ContextChip } from "@/components/ambient/context-chip";

const highlightedModules = [
  "crm",
  "sales-hub",
  "clients",
  "tasks",
  "analytics",
  "documents",
  "ops-command",
];

const teamContributions = [
  {
    who: "James T.",
    action: "Updated Vertex Inc proposal — section 3 complete",
    when: "1h ago",
    entity: "Vertex Inc",
    type: "document",
  },
  {
    who: "Sarah K.",
    action: "Added 2 support tickets to Meridian account",
    when: "2h ago",
    entity: "Meridian Ltd",
    type: "ticket",
  },
  {
    who: "Triage Bot",
    action: "Compiled Meridian renewal brief",
    when: "7:18am",
    entity: "Meridian Ltd",
    type: "ai",
  },
  {
    who: "Sarah K.",
    action: "Drafted BrightPath case study — 60% done",
    when: "Yesterday",
    entity: "BrightPath",
    type: "document",
  },
];

const twinPrepared = [
  {
    title: "Meridian Renewal Brief",
    type: "Brief",
    entity: "Meridian Ltd",
    href: "/work/documents",
  },
  {
    title: "Atlas Corp follow-up email (pending approval)",
    type: "Draft",
    entity: "Atlas Corp",
    href: "/work/ops-command",
  },
  {
    title: "Q2 Pipeline Forecast — 3 scenarios",
    type: "Report",
    entity: "Pipeline",
    href: "/work/analytics",
  },
  {
    title: "Vertex Inc proposal feedback response",
    type: "Draft",
    entity: "Vertex Inc",
    href: "/work/sales-hub",
  },
];

const relevantRules = [
  { id: "R4", title: "Outbound comms require human approval", scope: "All AI agents" },
  { id: "R7", title: "External sync restricted to business hours", scope: "Connectors" },
  { id: "R12", title: "Automated reporting allowed without approval", scope: "Triage Bot" },
  { id: "R18", title: "Deal discount above 20% requires manager review", scope: "Sales Hub" },
];

const moduleIcons: Record<string, string> = {
  crm: "Users",
  "sales-hub": "Briefcase",
  clients: "Building2",
  tasks: "CheckSquare",
  analytics: "BarChart2",
  documents: "FileText",
  "ops-command": "Shield",
};

export default function PreparationPage() {
  const activeConnectors = connectors.filter((c) => c.status === "live" || c.status === "syncing");
  const errorConnectors = connectors.filter((c) => c.status === "error");

  return (
    <div className="p-6 space-y-6 max-w-5xl">
      {/* Header */}
      <div>
        <h1
          className="text-xl font-bold leading-tight"
          style={{ fontFamily: "Georgia, serif", color: "#1A3A2A" }}
        >
          Preparation &amp; Tooling
        </h1>
        <p className="text-sm mt-1" style={{ color: "#8A9E94" }}>
          Where to act, what tools are ready, and what others have already done.
        </p>
      </div>

      <div className="grid grid-cols-3 gap-5">
        {/* Left: Tool launcher + contributions */}
        <div className="col-span-2 space-y-6">
          {/* Tool launcher */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <p
                className="text-[10px] font-semibold uppercase tracking-widest"
                style={{ color: "#8A9E94" }}
              >
                Recommended Tools for Today
              </p>
              <span
                className="text-[10px] font-medium px-2 py-0.5 rounded-full"
                style={{ background: "#EAF0EC", color: "#1A3A2A", border: "1px solid #C0D4C8" }}
              >
                Based on your priorities
              </span>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {workModules
                .filter((m) => highlightedModules.includes(m.id))
                .map((mod) => (
                  <Link
                    key={mod.id}
                    href={mod.href}
                    className="rounded-xl p-3 space-y-2 transition-colors group"
                    style={{ background: "#FFFFFF", border: "1px solid #C0D4C8" }}
                  >
                    <div
                      className="h-8 w-8 rounded-lg flex items-center justify-center"
                      style={{ background: "#EAF0EC" }}
                    >
                      <Cpu className="h-4 w-4" style={{ color: "#1A3A2A" }} />
                    </div>
                    <p className="text-xs font-semibold" style={{ color: "#1A3A2A" }}>
                      {mod.label}
                    </p>
                    <p className="text-[10px] leading-tight" style={{ color: "#8A9E94" }}>
                      {mod.description}
                    </p>
                    <div
                      className="flex items-center gap-1 text-[10px] font-medium opacity-0 group-hover:opacity-100 transition-opacity"
                      style={{ color: "#B8943F" }}
                    >
                      Open <ArrowRight className="h-2.5 w-2.5" />
                    </div>
                  </Link>
                ))}
            </div>

            {/* All modules de-emphasised */}
            <div className="mt-3">
              <p className="text-[10px] mb-2" style={{ color: "#B8C8C0" }}>
                Other modules
              </p>
              <div className="flex flex-wrap gap-1.5">
                {workModules
                  .filter((m) => !highlightedModules.includes(m.id))
                  .map((mod) => (
                    <Link
                      key={mod.id}
                      href={mod.href}
                      className="text-[11px] font-medium rounded-md px-2.5 py-1.5 transition-colors"
                      style={{
                        background: "#F5F2EB",
                        color: "#8A9E94",
                        border: "1px solid #DDD8CE",
                      }}
                    >
                      {mod.label}
                    </Link>
                  ))}
              </div>
            </div>
          </div>

          {/* Team contributions */}
          <div>
            <p
              className="text-[10px] font-semibold uppercase tracking-widest mb-3"
              style={{ color: "#8A9E94" }}
            >
              What Others Have Contributed
            </p>
            <div className="space-y-2">
              {teamContributions.map((c, i) => (
                <div
                  key={i}
                  className="flex items-start gap-3 rounded-xl px-4 py-3"
                  style={{ background: "#FFFFFF", border: "1px solid #DDD8CE" }}
                >
                  <div
                    className="h-7 w-7 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0"
                    style={
                      c.type === "ai"
                        ? { background: "#EAF0EC", border: "1px solid #C0D4C8", color: "#1A3A2A" }
                        : { background: "#F5F2EB", border: "1px solid #DDD8CE", color: "#4A6458" }
                    }
                  >
                    {c.type === "ai" ? (
                      <Brain className="h-3.5 w-3.5" style={{ color: "#1A3A2A" }} />
                    ) : (
                      c.who[0]
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs" style={{ color: "#4A6458" }}>
                      <span
                        className="font-semibold"
                        style={{ color: c.type === "ai" ? "#1A3A2A" : "#1A3A2A" }}
                      >
                        {c.who}
                      </span>{" "}
                      {c.action}
                    </p>
                    <p className="text-[10px] mt-0.5" style={{ color: "#B8C8C0" }}>
                      {c.entity} · {c.when}
                    </p>
                  </div>
                  <ContextChip chips={{ memories: 1 }} />
                </div>
              ))}
            </div>
          </div>

          {/* Twin has prepared */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Brain className="h-3.5 w-3.5" style={{ color: "#1A3A2A" }} />
              <p
                className="text-[10px] font-semibold uppercase tracking-widest"
                style={{ color: "#8A9E94" }}
              >
                Twin Has Prepared for You
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {twinPrepared.map((item, i) => (
                <Link
                  key={i}
                  href={item.href}
                  className="flex items-start gap-3 rounded-xl p-3 transition-colors"
                  style={{ background: "#EAF0EC", border: "1px solid #C0D4C8" }}
                >
                  <FileText className="h-4 w-4 shrink-0 mt-0.5" style={{ color: "#1A3A2A" }} />
                  <div className="min-w-0">
                    <p className="text-xs font-medium leading-snug" style={{ color: "#1A3A2A" }}>
                      {item.title}
                    </p>
                    <p className="text-[10px] mt-0.5" style={{ color: "#4A6458" }}>
                      {item.type} · {item.entity}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Right column */}
        <div className="space-y-5">
          {/* Rules in play */}
          <div>
            <p
              className="text-[10px] font-semibold uppercase tracking-widest mb-2"
              style={{ color: "#8A9E94" }}
            >
              Rules in Play Today
            </p>
            <div className="space-y-2">
              {relevantRules.map((rule) => (
                <div
                  key={rule.id}
                  className="rounded-xl p-3 space-y-1"
                  style={{ background: "#FBF5E8", border: "1px solid #E8D5A0" }}
                >
                  <div className="flex items-start gap-2">
                    <Shield className="h-3.5 w-3.5 shrink-0 mt-0.5" style={{ color: "#B8943F" }} />
                    <p className="text-xs font-medium leading-snug" style={{ color: "#1A3A2A" }}>
                      {rule.title}
                    </p>
                  </div>
                  <p className="text-[10px] pl-5" style={{ color: "#8A6A2A" }}>
                    {rule.scope}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Connector status */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <p
                className="text-[10px] font-semibold uppercase tracking-widest"
                style={{ color: "#8A9E94" }}
              >
                Connectors
              </p>
              <Link
                href="/work/integration-hub"
                className="text-[10px] font-medium transition-colors"
                style={{ color: "#B8943F" }}
              >
                View all
              </Link>
            </div>
            <div
              className="rounded-xl overflow-hidden"
              style={{ background: "#FFFFFF", border: "1px solid #DDD8CE" }}
            >
              {connectors.slice(0, 6).map((c, i) => (
                <div
                  key={c.id}
                  className="flex items-center gap-2.5 px-3 py-2.5"
                  style={{ borderBottom: i < 5 ? "1px solid #F5F2EB" : "none" }}
                >
                  <div
                    className={cn(
                      "h-2 w-2 rounded-full shrink-0",
                      c.status === "syncing" && "animate-pulse"
                    )}
                    style={{
                      background:
                        c.status === "live"
                          ? "#2D6A4F"
                          : c.status === "syncing"
                            ? "#1A3A2A"
                            : c.status === "error"
                              ? "#C0392B"
                              : "#DDD8CE",
                    }}
                  />
                  <span className="text-xs flex-1" style={{ color: "#1A3A2A" }}>
                    {c.name}
                  </span>
                  <span
                    className="text-[10px] font-medium"
                    style={{
                      color:
                        c.status === "live"
                          ? "#2D6A4F"
                          : c.status === "syncing"
                            ? "#1A3A2A"
                            : c.status === "error"
                              ? "#C0392B"
                              : "#8A9E94",
                    }}
                  >
                    {c.status}
                  </span>
                </div>
              ))}
            </div>
            {errorConnectors.length > 0 && (
              <div
                className="mt-2 flex items-center gap-2 rounded-lg px-3 py-2"
                style={{ background: "#FDECEA", border: "1px solid #FACAC4" }}
              >
                <div className="h-1.5 w-1.5 rounded-full" style={{ background: "#C0392B" }} />
                <p className="text-[11px]" style={{ color: "#C0392B" }}>
                  {errorConnectors.length} connector error — Salesforce blocked
                </p>
                <Link
                  href="/work/integration-hub"
                  className="ml-auto text-[10px] font-medium transition-colors"
                  style={{ color: "#C0392B" }}
                >
                  Fix
                </Link>
              </div>
            )}
          </div>

          {/* Active AI skills */}
          <div>
            <p
              className="text-[10px] font-semibold uppercase tracking-widest mb-2"
              style={{ color: "#8A9E94" }}
            >
              Active AI Skills
            </p>
            <div className="space-y-1.5">
              {[
                "Email drafting",
                "CRM summarisation",
                "Pipeline analysis",
                "Document generation",
                "Health scoring",
              ].map((skill) => (
                <div
                  key={skill}
                  className="flex items-center gap-2 text-xs"
                  style={{ color: "#4A6458" }}
                >
                  <Zap className="h-3 w-3" style={{ color: "#B8943F" }} />
                  {skill}
                </div>
              ))}
            </div>
          </div>

          {/* Start working CTA */}
          <Link
            href="/work/dashboard"
            className="flex items-center justify-between w-full rounded-xl px-4 py-3 transition-colors"
            style={{ background: "#1A3A2A" }}
          >
            <div>
              <p
                className="text-sm font-bold"
                style={{ color: "#FAF8F5", fontFamily: "Georgia, serif" }}
              >
                Start working
              </p>
              <p className="text-xs mt-0.5" style={{ color: "rgba(255,255,255,0.5)" }}>
                Open work surface
              </p>
            </div>
            <ArrowRight className="h-4 w-4" style={{ color: "rgba(255,255,255,0.6)" }} />
          </Link>
        </div>
      </div>
    </div>
  );
}
