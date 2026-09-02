"use client";

import { useState } from "react";
import {
  Home,
  Inbox,
  MessageSquare,
  BookOpen,
  TableProperties,
  Brain,
  LayoutGrid,
  LayoutList,
  FileText,
  TrendingUp,
  CheckCircle2,
  Clock,
  AlertCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";

// ── View type switcher demo ──────────────────────────────────────────────────

type ViewMode = "table" | "cards" | "canvas";

const DEALS = [
  {
    id: "deal-001",
    name: "Acme Corp — Enterprise Renewal",
    account: "Acme Corp",
    stage: "Negotiation",
    value: "$142,000",
    close: "Aug 15",
    status: "Active",
    owner: "J. Rivera",
    risk: "Medium",
  },
  {
    id: "deal-002",
    name: "Globex Platform Expansion",
    account: "Globex",
    stage: "Proposal",
    value: "$88,000",
    close: "Aug 28",
    status: "Active",
    owner: "M. Chen",
    risk: "Low",
  },
  {
    id: "deal-003",
    name: "Initech SaaS Migration",
    account: "Initech",
    stage: "Discovery",
    value: "$55,000",
    close: "Sep 10",
    status: "Blocked",
    owner: "S. Park",
    risk: "High",
  },
  {
    id: "deal-004",
    name: "Umbrella Corp Pilot",
    account: "Umbrella",
    stage: "Closed Won",
    value: "$210,000",
    close: "Jul 31",
    status: "Done",
    owner: "J. Rivera",
    risk: "None",
  },
  {
    id: "deal-005",
    name: "Hooli Q4 Security Suite",
    account: "Hooli",
    stage: "Proposal",
    value: "$76,000",
    close: "Sep 22",
    status: "Active",
    owner: "A. Patel",
    risk: "Low",
  },
];

const RISK_COLOR: Record<string, string> = {
  None: "text-muted-foreground",
  Low: "text-green-500 dark:text-green-400",
  Medium: "text-amber-500 dark:text-amber-400",
  High: "text-red-500",
};

const STATUS_COLOR: Record<string, string> = {
  Active: "bg-primary/10 text-primary",
  Blocked: "bg-red-500/10 text-red-500",
  Done: "bg-green-500/10 text-green-600 dark:text-green-400",
  Review: "bg-secondary text-secondary-foreground",
};

function TableView() {
  return (
    <div className="overflow-hidden rounded-lg border border-border text-sm animate-fade-up">
      <table className="w-full">
        <thead>
          <tr className="border-b border-border bg-muted/40 text-left text-xs font-medium uppercase tracking-wide text-muted-foreground">
            <th className="px-4 py-2.5">Deal</th>
            <th className="px-4 py-2.5 hidden sm:table-cell">Stage</th>
            <th className="px-4 py-2.5">Value</th>
            <th className="px-4 py-2.5 hidden md:table-cell">Close</th>
            <th className="px-4 py-2.5">Status</th>
            <th className="px-4 py-2.5 hidden lg:table-cell">Risk</th>
          </tr>
        </thead>
        <tbody>
          {DEALS.map((d) => (
            <tr
              key={d.id}
              className="border-b border-border/60 last:border-0 hover:bg-muted/30 transition-colors cursor-pointer"
            >
              <td className="px-4 py-3">
                <p className="font-medium text-foreground">{d.name}</p>
                <p className="text-xs text-muted-foreground">{d.account}</p>
              </td>
              <td className="px-4 py-3 text-muted-foreground hidden sm:table-cell">{d.stage}</td>
              <td className="px-4 py-3 font-semibold text-foreground">{d.value}</td>
              <td className="px-4 py-3 text-muted-foreground hidden md:table-cell">{d.close}</td>
              <td className="px-4 py-3">
                <span
                  className={cn(
                    "text-xs px-2 py-0.5 rounded-full font-medium",
                    STATUS_COLOR[d.status] ?? "bg-muted text-muted-foreground"
                  )}
                >
                  {d.status}
                </span>
              </td>
              <td
                className={cn(
                  "px-4 py-3 text-xs font-medium hidden lg:table-cell",
                  RISK_COLOR[d.risk]
                )}
              >
                {d.risk}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function CardsView() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 animate-fade-up">
      {DEALS.map((d) => (
        <div
          key={d.id}
          className="rounded-xl border border-border bg-card p-4 hover:border-primary/40 transition-colors cursor-pointer group"
        >
          <div className="flex items-start justify-between gap-2 mb-3">
            <p className="font-semibold text-sm text-foreground leading-snug">{d.name}</p>
            <span
              className={cn(
                "text-[10px] px-2 py-0.5 rounded-full font-medium flex-shrink-0",
                STATUS_COLOR[d.status] ?? "bg-muted text-muted-foreground"
              )}
            >
              {d.status}
            </span>
          </div>
          <div className="space-y-1.5 text-xs text-muted-foreground">
            <div className="flex items-center justify-between">
              <span>{d.stage}</span>
              <span className="font-semibold text-foreground">{d.value}</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Close {d.close}</span>
              <span className={cn("font-medium", RISK_COLOR[d.risk])}>
                {d.risk !== "None" ? `${d.risk} risk` : "On track"}
              </span>
            </div>
          </div>
          <div className="mt-3 pt-3 border-t border-border/60 flex items-center gap-1.5">
            <span className="w-5 h-5 rounded-full bg-primary/20 text-[9px] font-bold text-primary flex items-center justify-center">
              {d.owner
                .split(" ")
                .map((n) => n[0])
                .join("")}
            </span>
            <span className="text-[11px] text-muted-foreground">{d.owner}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

function CanvasView() {
  return (
    <div className="animate-fade-up space-y-4 max-w-full">
      {/* Callout block */}
      <div className="flex items-start gap-2.5 rounded-lg border border-amber-500/20 bg-amber-500/5 p-3">
        <AlertCircle className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" />
        <p className="text-sm text-foreground/85">
          <span className="font-semibold">Acme Corp renewal</span> — risk flagged by Twin. Close
          date in 18 days with no signed NDA. Approval required before discount.
        </p>
      </div>
      {/* KPI strip block */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: "Open Pipeline", value: "$571K", icon: TrendingUp, color: "text-primary" },
          { label: "Deals This Month", value: "5", icon: LayoutGrid, color: "text-foreground" },
          {
            label: "Win Rate",
            value: "68%",
            icon: CheckCircle2,
            color: "text-green-500 dark:text-green-400",
          },
          { label: "Avg Close Days", value: "24", icon: Clock, color: "text-muted-foreground" },
        ].map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div key={kpi.label} className="rounded-lg border border-border bg-card p-3">
              <div className="flex items-center gap-1.5 mb-1">
                <Icon className={cn("w-3.5 h-3.5", kpi.color)} />
                <p className="text-[11px] text-muted-foreground">{kpi.label}</p>
              </div>
              <p className={cn("text-xl font-bold", kpi.color)}>{kpi.value}</p>
            </div>
          );
        })}
      </div>
      {/* Embedded table block */}
      <div>
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 flex items-center gap-1.5">
          <TableProperties className="w-3.5 h-3.5" />
          Deals · filtered by owner = me, status != lost
        </p>
        <TableView />
      </div>
    </div>
  );
}

// ── Workbench section items ──────────────────────────────────────────────────

const workbenchSections = [
  {
    icon: Home,
    title: "Home",
    description:
      "A concise operating view of what changed, what matters, what is at risk, and what should happen next.",
  },
  {
    icon: Inbox,
    title: "My Work",
    description:
      "Inbox, tasks, personal queue, approvals, notifications, recent work, and saved items — all in one place.",
  },
  {
    icon: MessageSquare,
    title: "Communication",
    description:
      "Email, calendar, meetings, chat, calls, shared documents, and activity connected to the work they affect.",
  },
  {
    icon: BookOpen,
    title: "Knowledge",
    description:
      "Relevant documents, decisions, observations, evidence, organizational knowledge, and approved memory.",
  },
  {
    icon: TableProperties,
    title: "Adaptive views",
    description:
      "Role-specific tables, boards, pages, records, timelines, and canvases generated from governed projections.",
  },
  {
    icon: Brain,
    title: "Twin context",
    description:
      "Contextual intelligence for the active work item, opened explicitly or surfaced when a qualified signal requires attention.",
  },
];

const projectionRoles = [
  { role: "Founders", view: "Operating picture — goals, metrics, risks" },
  { role: "Customer teams", view: "Accounts, commitments, renewals, NPS" },
  { role: "Operations", view: "Dependencies, capacity, exceptions, SLAs" },
  { role: "Individual contributors", view: "Priorities, approvals, communication" },
];

const VIEW_MODES: { key: ViewMode; label: string; icon: React.ElementType }[] = [
  { key: "table", label: "Table", icon: LayoutList },
  { key: "cards", label: "Cards", icon: LayoutGrid },
  { key: "canvas", label: "Canvas", icon: FileText },
];

export function Workbenches() {
  const [viewMode, setViewMode] = useState<ViewMode>("table");

  return (
    <section className="py-24 bg-background">
      <div className="max-w-6xl mx-auto px-6 space-y-16">
        {/* Header */}
        <div className="text-center space-y-3 reveal">
          <p className="text-xs font-semibold text-primary uppercase tracking-widest">Workbench</p>
          <h2 className="text-4xl font-bold text-balance">Your work is the source of truth.</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto text-pretty leading-relaxed">
            IntegrateWise is not an entity browser or another static dashboard. The centre of the
            product is your operational work — priorities, tasks, queues, approvals, decisions,
            blockers, commitments, and outcomes.
          </p>
        </div>

        {/* Workbench sections grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {workbenchSections.map((section, i) => {
            const Icon = section.icon;
            return (
              <div
                key={section.title}
                className="reveal p-5 rounded-xl border border-border bg-card hover:border-primary/40 transition-colors group"
                style={{ transitionDelay: `${i * 60}ms` }}
              >
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                    <Icon className="w-4 h-4 text-primary" />
                  </div>
                  <h3 className="font-semibold text-sm text-foreground">{section.title}</h3>
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {section.description}
                </p>
              </div>
            );
          })}
        </div>

        {/* Interactive view switcher demo */}
        <div className="rounded-xl border border-border bg-card overflow-hidden reveal">
          {/* Demo header */}
          <div className="flex items-center justify-between px-5 py-3 border-b border-border bg-muted/30 flex-wrap gap-3">
            <div className="flex items-center gap-3">
              <div className="flex gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-border" />
                <span className="w-2.5 h-2.5 rounded-full bg-border" />
                <span className="w-2.5 h-2.5 rounded-full bg-border" />
              </div>
              <div>
                <span className="text-xs font-medium text-foreground">Pipeline</span>
                <span className="text-xs text-muted-foreground ml-1.5">
                  · Revenue · Sales Rep projection
                </span>
              </div>
            </div>
            {/* View switcher */}
            <div className="flex items-center gap-1 bg-muted/60 rounded-lg p-1">
              {VIEW_MODES.map(({ key, label, icon: Icon }) => (
                <button
                  key={key}
                  onClick={() => setViewMode(key)}
                  className={cn(
                    "flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all duration-200",
                    viewMode === key
                      ? "bg-background text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* View content */}
          <div className="p-5">
            {viewMode === "table" && <TableView />}
            {viewMode === "cards" && <CardsView />}
            {viewMode === "canvas" && <CanvasView />}
          </div>

          {/* Footer — RBAC note */}
          <div className="px-5 py-3 border-t border-border/60 bg-muted/20 flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse-dot" />
            <p className="text-xs text-muted-foreground">
              Projected from Spine · RBAC-filtered · Sales Rep role ·{" "}
              <span className="font-medium text-foreground">margin field omitted</span> per policy
            </p>
          </div>
        </div>

        {/* One workspace, different projections */}
        <div className="rounded-xl border border-border bg-card p-8 reveal">
          <div className="grid md:grid-cols-2 gap-8 items-center">
            <div className="space-y-3">
              <p className="text-xs font-semibold text-primary uppercase tracking-widest">
                One workspace, different projections
              </p>
              <h3 className="text-2xl font-bold text-balance">
                The underlying truth remains consistent. The working view adapts.
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Each user works from the same governed organizational truth, projected according to
                role, permissions, domain, lifecycle stage, and active responsibility.
              </p>
            </div>
            <div className="space-y-3">
              {projectionRoles.map((item) => (
                <div
                  key={item.role}
                  className="flex items-start gap-3 p-3 rounded-lg bg-muted/30 border border-border hover:border-primary/30 transition-colors"
                >
                  <div className="w-1.5 h-1.5 rounded-full bg-primary mt-2 flex-shrink-0" />
                  <div>
                    <span className="text-sm font-medium text-foreground">{item.role}</span>
                    <span className="text-sm text-muted-foreground"> — {item.view}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
