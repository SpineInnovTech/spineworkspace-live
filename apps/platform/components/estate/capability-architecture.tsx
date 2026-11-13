"use client";

import { useState } from "react";
import Link from "next/link";

import { EstateNoteHeader } from "./estate-note-header";

// 13 role-based workbenches — common shell, different AI capabilities
const ROLES = [
  {
    id: "founder",
    label: "Founder",
    shortLabel: "Founder",
    department: "Executive",
    primaryEntity: "Strategic Objective",
    personas: ["Founder", "CEO", "COO"],
    color: "#0ea5e9",
    bg: "bg-sky-500",
    lightBg: "bg-sky-500/10",
    ring: "ring-sky-500/20",
    text: "text-sky-400",
    toolCount: 1,
    cognitiveCount: 2,
    totalCaps: 3,
    aiFeatures: ["Executive Brief", "Board Deck Prep"],
    commercialTier: "Enterprise",
    price: "$499/mo",
    readiness: 75,
    description: "Company performance, decisions, board prep",
  },
  {
    id: "sales",
    label: "Sales",
    shortLabel: "Sales",
    department: "Sales",
    primaryEntity: "Opportunity",
    personas: ["SDR", "AE", "VP Sales"],
    color: "#3b82f6",
    bg: "bg-blue-500",
    lightBg: "bg-blue-500/10",
    ring: "ring-blue-500/20",
    text: "text-blue-400",
    toolCount: 7,
    cognitiveCount: 3,
    totalCaps: 10,
    aiFeatures: ["Deal Risk (MEDDPICC)", "Pitch Personalize", "Forecast"],
    commercialTier: "Pro",
    price: "$149/mo",
    readiness: 90,
    description: "Pipeline, deal execution, forecasting",
  },
  {
    id: "customer-success",
    label: "Customer Success",
    shortLabel: "CS",
    department: "Customer Success",
    primaryEntity: "Account",
    personas: ["CSM", "TAM", "VP CS"],
    color: "#8b5cf6",
    bg: "bg-violet-500",
    lightBg: "bg-violet-500/10",
    ring: "ring-violet-500/20",
    text: "text-violet-400",
    toolCount: 5,
    cognitiveCount: 4,
    totalCaps: 9,
    aiFeatures: ["Health Score", "Churn Predict", "QBR Draft", "Expansion Signals"],
    commercialTier: "Pro",
    price: "$199/mo",
    readiness: 85,
    description: "Retention, health, expansion",
  },
  {
    id: "support",
    label: "Support",
    shortLabel: "Support",
    department: "Support",
    primaryEntity: "Ticket",
    personas: ["Agent", "TSE", "Head Support"],
    color: "#ec4899",
    bg: "bg-pink-500",
    lightBg: "bg-pink-500/10",
    ring: "ring-pink-500/20",
    text: "text-pink-400",
    toolCount: 3,
    cognitiveCount: 2,
    totalCaps: 5,
    aiFeatures: ["Draft Response", "Knowledge Search"],
    commercialTier: "Starter",
    price: "$99/mo",
    readiness: 80,
    description: "Ticket resolution, knowledge",
  },
  {
    id: "marketing",
    label: "Marketing",
    shortLabel: "Marketing",
    department: "Marketing",
    primaryEntity: "Campaign",
    personas: ["Specialist", "Campaign Mgr", "CMO"],
    color: "#f59e0b",
    bg: "bg-amber-500",
    lightBg: "bg-amber-500/10",
    ring: "ring-amber-500/20",
    text: "text-amber-400",
    toolCount: 2,
    cognitiveCount: 3,
    totalCaps: 5,
    aiFeatures: ["Content Generate", "Audience Segment", "Attribution"],
    commercialTier: "Pro",
    price: "$149/mo",
    readiness: 70,
    description: "Campaigns, content, attribution",
  },
  {
    id: "project-management",
    label: "Project Management",
    shortLabel: "Projects",
    department: "Delivery",
    primaryEntity: "Project",
    personas: ["PM", "Program Mgr", "PMO"],
    color: "#10b981",
    bg: "bg-emerald-500",
    lightBg: "bg-emerald-500/10",
    ring: "ring-emerald-500/20",
    text: "text-emerald-400",
    toolCount: 4,
    cognitiveCount: 2,
    totalCaps: 6,
    aiFeatures: ["Risk Forecast", "Resource Optimize"],
    commercialTier: "Pro",
    price: "$129/mo",
    readiness: 65,
    description: "Projects, delivery, resources",
  },
  {
    id: "business-operations",
    label: "Business Operations",
    shortLabel: "BizOps",
    department: "Operations",
    primaryEntity: "Process",
    personas: ["Ops Analyst", "COO", "Chief Staff"],
    color: "#6366f1",
    bg: "bg-indigo-500",
    lightBg: "bg-indigo-500/10",
    ring: "ring-indigo-500/20",
    text: "text-indigo-400",
    toolCount: 3,
    cognitiveCount: 3,
    totalCaps: 6,
    aiFeatures: ["Process Mining", "Anomaly Detect", "Auto-triage"],
    commercialTier: "Enterprise",
    price: "$299/mo",
    readiness: 60,
    description: "Processes, automation, ops",
  },
  {
    id: "technology",
    label: "Technology",
    shortLabel: "Tech",
    department: "Engineering",
    primaryEntity: "Service",
    personas: ["Engineer", "PM", "VP Eng"],
    color: "#06b6d4",
    bg: "bg-cyan-500",
    lightBg: "bg-cyan-500/10",
    ring: "ring-cyan-500/20",
    text: "text-cyan-400",
    toolCount: 4,
    cognitiveCount: 3,
    totalCaps: 7,
    aiFeatures: ["Code Review", "Incident Diagnose", "Deploy Risk"],
    commercialTier: "Pro",
    price: "$199/mo",
    readiness: 75,
    description: "Services, delivery, reliability",
  },
  {
    id: "human-resources",
    label: "Human Resources",
    shortLabel: "HR",
    department: "People",
    primaryEntity: "Employee",
    personas: ["HR Spec", "Recruiter", "Head People"],
    color: "#f97316",
    bg: "bg-orange-500",
    lightBg: "bg-orange-500/10",
    ring: "ring-orange-500/20",
    text: "text-orange-400",
    toolCount: 3,
    cognitiveCount: 2,
    totalCaps: 5,
    aiFeatures: ["Candidate Match", "Attrition Predict"],
    commercialTier: "Starter",
    price: "$99/mo",
    readiness: 55,
    description: "People, hiring, retention",
  },
  {
    id: "finance",
    label: "Finance",
    shortLabel: "Finance",
    department: "Finance",
    primaryEntity: "Invoice",
    personas: ["Analyst", "Controller", "CFO"],
    color: "#84cc16",
    bg: "bg-lime-500",
    lightBg: "bg-lime-500/10",
    ring: "ring-lime-500/20",
    text: "text-lime-400",
    toolCount: 3,
    cognitiveCount: 1,
    totalCaps: 4,
    aiFeatures: ["Forecast Generate"],
    commercialTier: "Pro",
    price: "$199/mo",
    readiness: 70,
    description: "Invoices, expenses, forecasting",
  },
  {
    id: "legal",
    label: "Legal",
    shortLabel: "Legal",
    department: "Legal",
    primaryEntity: "Contract",
    personas: ["Counsel", "Contract Mgr", "GC"],
    color: "#a855f7",
    bg: "bg-purple-500",
    lightBg: "bg-purple-500/10",
    ring: "ring-purple-500/20",
    text: "text-purple-400",
    toolCount: 2,
    cognitiveCount: 2,
    totalCaps: 4,
    aiFeatures: ["Clause Extract", "Risk Flag"],
    commercialTier: "Enterprise",
    price: "$399/mo",
    readiness: 50,
    description: "Contracts, compliance, risk",
  },
  {
    id: "personal",
    label: "Personal",
    shortLabel: "Personal",
    department: "Personal",
    primaryEntity: "Personal Task",
    personas: ["IC", "Founder Personal"],
    color: "#71717a",
    bg: "bg-muted-foreground",
    lightBg: "bg-muted-foreground/10",
    ring: "ring-muted-foreground/20",
    text: "text-muted-foreground",
    toolCount: 2,
    cognitiveCount: 3,
    totalCaps: 5,
    aiFeatures: ["Daily Brief", "Priority Rank", "Memory Search"],
    commercialTier: "Free",
    price: "$0",
    readiness: 90,
    description: "Personal productivity, memory",
  },
  {
    id: "operations",
    label: "Operations",
    shortLabel: "Ops",
    department: "Operations",
    primaryEntity: "Incident",
    personas: ["Ops Eng", "SRE", "Ops Mgr"],
    color: "#e11d48",
    bg: "bg-rose-500",
    lightBg: "bg-rose-500/10",
    ring: "ring-rose-500/20",
    text: "text-rose-400",
    toolCount: 3,
    cognitiveCount: 1,
    totalCaps: 4,
    aiFeatures: ["System Diagnosis"],
    commercialTier: "Pro",
    price: "$149/mo",
    readiness: 60,
    description: "Incidents, access, runbooks",
  },
];

const COMMON_SHELL = [
  { id: "home", label: "Home", items: ["Daily Briefing"] },
  { id: "my-work", label: "My Work", items: ["Inbox", "Tasks", "Queue", "Approvals", "Notifications"] },
  { id: "communications", label: "Communications", items: ["Activity", "Email", "Calendar", "Meetings", "Chat", "Calls"] },
  { id: "personal", label: "Personal", items: ["Notes", "Knowledge", "Brainstorming"] },
  { id: "platform", label: "Platform", items: ["Integrations", "Automations", "Governance"] },
];

const TIERS = [
  {
    id: "free",
    label: "Free",
    price: "$0",
    priceNote: "per user/mo",
    color: "zinc",
    includes: "Common shell only",
    capabilities: "Tool plane: view, search, basic CRUD",
    ai: "No AI",
    bestFor: "Personal, trial",
    cta: "Start free",
  },
  {
    id: "starter",
    label: "Starter",
    price: "$99",
    priceNote: "per user/mo",
    color: "emerald",
    includes: "1 role workbench",
    capabilities: "Tool plane + 1-2 AI features",
    ai: "Draft, Search, Summarize",
    bestFor: "Support, HR, single team",
    cta: "Start Starter",
    popular: false,
  },
  {
    id: "pro",
    label: "Pro",
    price: "$199",
    priceNote: "per user/mo",
    color: "violet",
    includes: "3 role workbenches",
    capabilities: "Tool + Cognitive (3-4 AI features)",
    ai: "Forecast, Analyze, Generate, Personalize",
    bestFor: "Sales, Marketing, CS, Tech",
    cta: "Start Pro",
    popular: true,
  },
  {
    id: "enterprise",
    label: "Enterprise",
    price: "$499",
    priceNote: "per user/mo",
    color: "amber",
    includes: "All 13 workbenches",
    capabilities: "Full cognitive plane + custom Twins",
    ai: "All AI + custom models + autonomy",
    bestFor: "Founder, BizOps, Legal, full suite",
    cta: "Contact sales",
    popular: false,
  },
];

export function CapabilityArchitecture() {
  const [selectedRole, setSelectedRole] = useState<string | null>("sales");
  const [viewMode, setViewMode] = useState<"grid" | "tiers">("grid");

  const selected = ROLES.find((r) => r.id === selectedRole);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <EstateNoteHeader
        title="Capability Architecture"
        description="Planning notes for one shell and 13 role projections. Recorded scores are not a current measurement."
        links={[
          { href: "/estate", label: "Estate" },
          { href: "/estate/commercial", label: "Playbook" },
          { href: "/overview", label: "Platform Console" },
        ]}
      />

      {/* Hero */}
      <div className="mx-auto max-w-[1280px] px-6 pb-6 pt-8">
        <div className="max-w-[760px]">
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-widest text-primary">
            <span className="h-1.5 w-1.5 rounded-full bg-violet-600" />
            You&apos;re right — the shell is common. AI is the product.
          </div>
          <p className="mt-4 text-balance text-[32px] font-[650] leading-[0.95] tracking-[-0.03em] text-foreground md:text-[42px]">
            One workbench shell.
            <br />
            <span className="text-muted-foreground">13 role projections. AI is the SKU.</span>
          </p>
          <p className="mt-4 max-w-[640px] text-[15px] leading-relaxed text-muted-foreground">
            Every role sees the same Home, My Work, Communications, and Platform. What changes is the <span className="font-semibold text-foreground">Work</span> section — 16 views per role, powered by different AI capabilities. Tool plane is table stakes. Cognitive plane is what you charge for.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            <button onClick={() => setViewMode("grid")} className={`inline-flex items-center rounded-full px-4 py-2 text-sm font-semibold ${viewMode === "grid" ? "bg-foreground text-background" : "border border-border bg-card text-foreground hover:bg-accent"}`}>
              13 Workbenches
            </button>
            <button onClick={() => setViewMode("tiers")} className={`inline-flex items-center rounded-full px-4 py-2 text-sm font-semibold ${viewMode === "tiers" ? "bg-foreground text-background" : "border border-border bg-card text-foreground hover:bg-accent"}`}>
              Commercial Tiers
            </button>
            <span className="inline-flex items-center rounded-full border border-border bg-card px-3 py-2 text-xs text-muted-foreground">Standalone deployments · shared shell</span>
          </div>
        </div>

        {/* Common shell visualization */}
        <div className="mt-8 rounded-lg border border-border bg-card p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">Common shell — every user gets this</div>
            <span className="rounded-full bg-foreground px-2.5 py-1 text-[11px] font-semibold text-background">Shared across all 13 · no extra cost</span>
          </div>
          <div className="mt-4 grid grid-cols-12 gap-3">
            {COMMON_SHELL.map((group) => (
              <div key={group.id} className="col-span-12 sm:col-span-6 lg:col-span-2 rounded-lg border border-border bg-muted p-3">
                <div className="text-xs font-semibold text-foreground">{group.label}</div>
                <div className="mt-2 flex flex-wrap gap-1">
                  {group.items.map((item) => (
                    <span key={item} className="rounded-full bg-card px-2 py-1 text-[11px] font-medium text-muted-foreground ring-1 ring-border">
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            ))}
            <div className="col-span-12 sm:col-span-6 lg:col-span-2 rounded-lg border border-primary/30 bg-primary/10 p-3">
              <div className="text-xs font-semibold text-primary">Work · role-specific</div>
              <div className="mt-2 text-[11px] leading-relaxed text-primary">16 views per role. This is where AI capabilities differentiate. Tool vs Cognitive.</div>
              <div className="mt-2 inline-flex rounded-full bg-violet-600 px-2 py-1 text-[10px] font-bold uppercase tracking-widest text-white">The product</div>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-foreground px-3 py-1.5 font-medium text-background">
              <span className="h-1.5 w-1.5 rounded-full bg-card" /> Shell: 1 codebase, 13 projections
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 font-medium text-foreground">
              Standalone: each role can deploy separately via subdomain
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-3 py-1.5 font-medium text-primary">
              Commercial: charge by cognitive capabilities, not by shell
            </span>
          </div>
        </div>
      </div>

      {/* 13 workbenches grid */}
      {viewMode === "grid" && (
        <div className="mx-auto max-w-[1280px] px-6 pb-8">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="text-[13px] font-semibold uppercase tracking-widest text-muted-foreground">13 role workbenches — click to see AI capabilities</h2>
            <span className="hidden sm:inline text-xs text-muted-foreground">Tool plane = CRUD · Cognitive plane = AI (the SKU)</span>
          </div>

          <div className="mt-4 grid grid-cols-12 gap-3">
            {ROLES.map((role) => (
              <button
                key={role.id}
                onClick={() => setSelectedRole(role.id)}
                className={`col-span-12 sm:col-span-6 lg:col-span-3 text-left rounded-lg border p-4 transition ${
                  selectedRole === role.id ? "border-foreground bg-foreground text-background shadow-lg" : "border-border bg-card hover:border-border hover:shadow-sm"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className={`flex h-8 w-8 items-center justify-center rounded-lg text-xs font-bold text-white ${role.bg}`}>{role.shortLabel.slice(0, 2)}</span>
                    <div>
                      <div className={`text-sm font-semibold ${selectedRole === role.id ? "text-background" : "text-foreground"}`}>{role.label}</div>
                      <div className={`text-[11px] ${selectedRole === role.id ? "text-background/75" : "text-muted-foreground"}`}>{role.primaryEntity} · {role.department}</div>
                    </div>
                  </div>
                  <span className={`shrink-0 rounded-full px-2 py-1 text-[11px] font-semibold ${selectedRole === role.id ? "bg-card text-foreground" : "bg-foreground text-background"}`}>{role.price}</span>
                </div>
                <div className={`mt-3 text-xs leading-relaxed ${selectedRole === role.id ? "text-background/75" : "text-muted-foreground"}`}>{role.description}</div>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {role.aiFeatures.slice(0, 3).map((f) => (
                    <span key={f} className={`rounded-full px-2 py-1 text-[11px] font-medium ${selectedRole === role.id ? "bg-background/15 text-background ring-1 ring-background/30" : `${role.lightBg} ${role.text} ring-1 ${role.ring}`}`}>
                      {f}
                    </span>
                  ))}
                  {role.aiFeatures.length > 3 && <span className={`rounded-full px-2 py-1 text-[11px] ${selectedRole === role.id ? "bg-background/15 text-background" : "bg-muted text-muted-foreground"}`}>+{role.aiFeatures.length - 3}</span>}
                </div>
                <div className="mt-3 flex items-center gap-2">
                  <div className="flex items-center gap-1">
                    <span className={`h-1.5 w-1.5 rounded-full ${selectedRole === role.id ? "bg-background" : "bg-border"}`} />
                    <span className={`text-[11px] ${selectedRole === role.id ? "text-background/75" : "text-muted-foreground"}`}>{role.toolCount} tool</span>
                  </div>
                  <span className={`text-[11px] ${selectedRole === role.id ? "text-background/75" : "text-muted-foreground"}`}>·</span>
                  <div className="flex items-center gap-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-violet-500" />
                    <span className={`text-[11px] font-medium ${selectedRole === role.id ? "text-violet-300 dark:text-violet-900" : "text-primary"}`}>{role.cognitiveCount} AI</span>
                  </div>
                  <span className={`ml-auto text-[11px] font-medium ${selectedRole === role.id ? "text-background/75" : "text-muted-foreground"}`}>{role.commercialTier}</span>
                </div>
              </button>
            ))}
          </div>

          {/* Selected role detail */}
          {selected && (
            <div className="mt-6 grid grid-cols-12 gap-4">
              <div className="col-span-12 lg:col-span-8 rounded-lg border border-border bg-card p-6 shadow-sm">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <span className={`flex h-10 w-10 items-center justify-center rounded-lg text-sm font-bold text-white ${selected.bg}`}>{selected.shortLabel.slice(0, 2)}</span>
                    <div>
                      <div className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">{selected.department} · {selected.primaryEntity}</div>
                      <div className="text-[18px] font-semibold tracking-tight text-foreground">{selected.label} Workbench</div>
                      <div className="text-xs text-muted-foreground">{selected.personas.join(" · ")} · 16 views · {selected.totalCaps} capabilities</div>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <span className="rounded-full bg-foreground px-3 py-1.5 text-xs font-semibold text-background">{selected.price} · {selected.commercialTier}</span>
                    <span className={`rounded-full px-3 py-1.5 text-xs font-medium ${selected.readiness >= 80 ? "bg-[var(--success-muted)] text-[var(--success-muted-foreground)] ring-1 ring-success/40" : selected.readiness >= 60 ? "bg-[var(--warning-muted)] text-[var(--warning-muted-foreground)] ring-1 ring-warning/40" : "bg-muted text-muted-foreground ring-1 ring-border"}`}>recorded score {selected.readiness}</span>
                  </div>
                </div>

                <div className="mt-6 grid grid-cols-12 gap-4">
                  <div className="col-span-12 md:col-span-6 rounded-lg border border-border bg-muted p-4">
                    <div className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">Tool plane — included</div>
                    <div className="mt-1 text-xs text-muted-foreground">CRUD, create/update/close, log activity. Table stakes — every tier gets this.</div>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {Array.from({ length: selected.toolCount }).map((_, i) => (
                        <span key={i} className="rounded-full bg-card px-2.5 py-1 text-xs font-medium text-foreground ring-1 ring-border">Tool {i + 1}</span>
                      ))}
                    </div>
                    <div className="mt-3 text-[11px] text-muted-foreground">{selected.toolCount} capabilities · governance: allowed / approval_required</div>
                  </div>
                  <div className="col-span-12 md:col-span-6 rounded-lg border border-primary/30 bg-primary/10 p-4">
                    <div className="text-[11px] font-semibold uppercase tracking-widest text-primary">Cognitive plane — the SKU</div>
                    <div className="mt-1 text-xs text-primary">AI features you charge for. This is the commercial differentiator.</div>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {selected.aiFeatures.map((f) => (
                        <span key={f} className="rounded-full bg-violet-600 px-2.5 py-1 text-xs font-semibold text-white">{f}</span>
                      ))}
                    </div>
                    <div className="mt-3 text-[11px] text-primary">{selected.cognitiveCount} AI capabilities · plane: cognitive · this is what you monetize</div>
                  </div>
                </div>

                <div className="mt-4 rounded-lg border border-border bg-card p-4">
                  <div className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">How to sell this workbench standalone</div>
                  <div className="mt-2 grid grid-cols-12 gap-3 text-xs">
                    <div className="col-span-12 md:col-span-4 rounded-lg bg-muted p-3">
                      <div className="font-semibold text-foreground">Deploy</div>
                      <div className="mt-1 leading-relaxed text-muted-foreground">{selected.label.toLowerCase()}.spineworkspace.com — same shell, filtered Work nav, tenant-isolated data</div>
                    </div>
                    <div className="col-span-12 md:col-span-4 rounded-lg bg-muted p-3">
                      <div className="font-semibold text-foreground">Gate</div>
                      <div className="mt-1 leading-relaxed text-muted-foreground">Descope auth + entitlement check: does tenant have {selected.id} + cognitive tier?</div>
                    </div>
                    <div className="col-span-12 md:col-span-4 rounded-lg bg-primary/10 p-3 ring-1 ring-primary/30">
                      <div className="font-semibold text-primary">Charge</div>
                      <div className="mt-1 leading-relaxed text-primary">Tool plane free, cognitive per-feature. {selected.price} unlocks {selected.cognitiveCount} AI features.</div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="col-span-12 lg:col-span-4 space-y-4">
                <div className="rounded-lg border border-border bg-card p-5 shadow-sm">
                  <div className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">Commercial packaging</div>
                  <div className="mt-3 space-y-2">
                    <div className="flex items-center justify-between rounded-lg bg-muted px-3 py-2.5">
                      <span className="text-xs font-medium text-foreground">Tool only</span>
                      <span className="text-xs font-semibold text-foreground">Free</span>
                    </div>
                    <div className="flex items-center justify-between rounded-lg bg-violet-600 px-3 py-2.5">
                      <span className="text-xs font-semibold text-white">+ {selected.cognitiveCount} AI features</span>
                      <span className="text-xs font-bold text-white">{selected.price}</span>
                    </div>
                    <div className="text-[11px] leading-relaxed text-muted-foreground">Customer pays for cognitive plane. Tool plane is the wedge to get them in.</div>
                  </div>
                </div>

                <div className="rounded-lg border border-warning/40 bg-[var(--warning-muted)] p-5">
                  <div className="text-[11px] font-semibold uppercase tracking-widest text-[var(--warning-muted-foreground)]">Founder insight</div>
                  <div className="mt-2 text-sm font-medium leading-snug text-[var(--warning-muted-foreground)]">Don&apos;t sell 13 workbenches. Sell AI capabilities.</div>
                  <div className="mt-2 text-xs leading-relaxed text-[var(--warning-muted-foreground)]">Shell is free — it&apos;s the same for everyone. What&apos;s scarce is Deal Risk, Churn Predict, Content Generate. Package those as add-ons, not workbenches.</div>
                </div>

                <div className="rounded-lg border border-border bg-foreground p-5 text-background">
                  <div className="text-[11px] font-semibold uppercase tracking-widest text-background/70">Standalone = same shell, filtered Work</div>
                  <div className="mt-2 text-xs leading-relaxed text-background/80">Deploy {selected.id}.spineworkspace.com with full shell. User sees all common nav, but Work only shows {selected.label} views. Data isolated by tenant. No code fork — just entitlement filter.</div>
                  <div className="mt-3 inline-flex rounded-full bg-card px-3 py-1.5 text-xs font-semibold text-foreground">1 codebase → 13 deployments</div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Tiers view */}
      {viewMode === "tiers" && (
        <div className="mx-auto max-w-[1280px] px-6 pb-8">
          <div className="rounded-lg border border-border bg-card p-6 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h2 className="text-[13px] font-semibold uppercase tracking-widest text-muted-foreground">Commercial tiers — charge by AI, not by workbench</h2>
                <p className="mt-2 max-w-[640px] text-sm leading-relaxed text-muted-foreground">Tool plane is free (gets them in). Cognitive plane is the product. Tiers unlock more AI capabilities, not more workbenches — though Enterprise bundles all 13.</p>
              </div>
              <span className="rounded-full bg-violet-600 px-3 py-1.5 text-xs font-semibold text-white">AI is the SKU</span>
            </div>

            <div className="mt-6 grid grid-cols-12 gap-4">
              {TIERS.map((tier) => (
                <div key={tier.id} className={`col-span-12 md:col-span-6 lg:col-span-3 rounded-lg border p-5 ${tier.popular ? "border-primary/40 bg-primary/10 shadow-md" : "border-border bg-muted"}`}>
                  {tier.popular && <div className="inline-flex rounded-full bg-violet-600 px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest text-white">Most popular</div>}
                  <div className={`text-sm font-semibold ${tier.popular ? "text-primary" : "text-foreground"} ${tier.popular ? "mt-2" : ""}`}>{tier.label}</div>
                  <div className="mt-1 flex items-baseline gap-1">
                    <span className={`text-2xl font-bold tracking-tight ${tier.popular ? "text-primary" : "text-foreground"}`}>{tier.price}</span>
                    <span className={`text-xs ${tier.popular ? "text-primary" : "text-muted-foreground"}`}>{tier.priceNote}</span>
                  </div>
                  <div className="mt-4 space-y-2.5 text-xs">
                    <div className="flex gap-2">
                      <span className={tier.popular ? "text-primary" : "text-muted-foreground"}>Includes</span>
                      <span className={`font-medium ${tier.popular ? "text-primary" : "text-foreground"}`}>{tier.includes}</span>
                    </div>
                    <div className="flex gap-2">
                      <span className={tier.popular ? "text-primary" : "text-muted-foreground"}>Capabilities</span>
                      <span className={`font-medium ${tier.popular ? "text-primary" : "text-foreground"}`}>{tier.capabilities}</span>
                    </div>
                    <div className="flex gap-2">
                      <span className={tier.popular ? "text-primary" : "text-muted-foreground"}>AI</span>
                      <span className={`font-semibold ${tier.color === "violet" ? "text-primary" : tier.color === "emerald" ? "text-[var(--success-muted-foreground)]" : tier.color === "amber" ? "text-[var(--warning-muted-foreground)]" : "text-foreground"}`}>{tier.ai}</span>
                    </div>
                    <div className="flex gap-2">
                      <span className={tier.popular ? "text-primary" : "text-muted-foreground"}>Best for</span>
                      <span className={tier.popular ? "text-primary" : "text-muted-foreground"}>{tier.bestFor}</span>
                    </div>
                  </div>
                  <p className={`mt-4 text-xs leading-5 ${tier.popular ? "text-primary" : "text-muted-foreground"}`}>Recorded label: {tier.cta}. Checkout is not on this page.</p>
                  <Link href="/billing" className={`mt-3 inline-flex w-full items-center justify-center rounded-full px-4 py-2.5 text-sm font-semibold ${tier.popular ? "bg-violet-600 text-white hover:bg-violet-700" : "bg-foreground text-background hover:bg-foreground/90"}`}>Open billing</Link>
                </div>
              ))}
            </div>

            <div className="mt-6 grid grid-cols-12 gap-4">
              <div className="col-span-12 lg:col-span-8 rounded-lg border border-border bg-muted p-5">
                <div className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">How it works — one shell, entitlements unlock AI</div>
                <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
                  <span className="rounded-full bg-card px-3 py-2 font-medium text-foreground ring-1 ring-border">User logs in → Descope</span>
                  <span className="text-muted-foreground">→</span>
                  <span className="rounded-full bg-card px-3 py-2 font-medium text-foreground ring-1 ring-border">Entitlement: which roles + which AI?</span>
                  <span className="text-muted-foreground">→</span>
                  <span className="rounded-full bg-violet-600 px-3 py-2 font-semibold text-white">Shell renders + AI features gated</span>
                </div>
                <div className="mt-4 grid grid-cols-3 gap-3 text-xs">
                  <div className="rounded-lg bg-card p-3 ring-1 ring-border">
                    <div className="font-semibold text-foreground">Free user</div>
                    <div className="mt-1 text-muted-foreground">Sees shell + 1 role&apos;s tool plane. No AI. Wedge to upgrade.</div>
                  </div>
                  <div className="rounded-lg bg-card p-3 ring-1 ring-border">
                    <div className="font-semibold text-foreground">Pro user</div>
                    <div className="mt-1 text-muted-foreground">3 roles + 3-4 AI features per role. $199/mo. Most will land here.</div>
                  </div>
                  <div className="rounded-lg bg-violet-600 p-3 text-white">
                    <div className="font-semibold">Enterprise</div>
                    <div className="mt-1 text-violet-100">All 13 + all AI + custom Twins. $499/mo. Land-and-expand target.</div>
                  </div>
                </div>
              </div>
              <div className="col-span-12 lg:col-span-4 rounded-lg border border-warning/40 bg-[var(--warning-muted)] p-5">
                <div className="text-[11px] font-semibold uppercase tracking-widest text-[var(--warning-muted-foreground)]">Why this beats &quot;sell workbenches&quot;</div>
                <div className="mt-2 text-sm font-medium text-[var(--warning-muted-foreground)]">Workbenches are not the product. Capabilities are.</div>
                <ul className="mt-3 space-y-1.5 text-xs leading-relaxed text-[var(--warning-muted-foreground)]">
                  <li>· Selling &quot;Sales Workbench $149&quot; caps you at 13 SKUs</li>
                  <li>· Selling &quot;Deal Risk AI $29 + Forecast $49&quot; is infinite SKUs</li>
                  <li>· Customer buys AI they need, not role they are</li>
                  <li>· Same shell, different entitlements — no code fork</li>
                </ul>
              </div>
            </div>
          </div>

          <div className="mt-6 rounded-lg border border-border bg-card p-6 shadow-sm">
            <h3 className="text-[13px] font-semibold uppercase tracking-widest text-muted-foreground">Standalone deployments — same shell, filtered Work</h3>
            <p className="mt-2 max-w-[720px] text-sm leading-relaxed text-muted-foreground">Each role can deploy as standalone (sales.spineworkspace.com) without forking code. It&apos;s the same Next.js app — middleware checks hostname → resolves role → filters Work nav → checks entitlements → renders. Data isolated by tenant header. One codebase, 13 deployments, zero duplication.</p>
            <div className="mt-4 grid grid-cols-12 gap-3">
              {[
                { label: "One codebase", desc: "apps/web + packages/workbenches. No fork per role." },
                { label: "13 hostnames", desc: "sales., support., finance. etc. All point to same deployment." },
                { label: "Entitlement filter", desc: "Middleware: hostname → role → Work nav filter → AI gate." },
                { label: "Tenant isolation", desc: "TENANT_HEADER + RLS. Same DB, isolated rows." },
              ].map((item) => (
                <div key={item.label} className="col-span-12 sm:col-span-6 lg:col-span-3 rounded-lg border border-border bg-muted p-4">
                  <div className="text-xs font-semibold text-foreground">{item.label}</div>
                  <div className="mt-1 text-xs leading-relaxed text-muted-foreground">{item.desc}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <div className="mx-auto max-w-[1280px] px-6 pb-10">
        <div className="rounded-lg border border-border bg-foreground p-6 text-background">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-widest text-background/70">Your insight, built</div>
              <div className="mt-1 text-[18px] font-semibold tracking-tight">Common shell, AI as the SKU, standalone via entitlements.</div>
              <div className="mt-2 max-w-[640px] text-sm leading-relaxed text-background/80">You were right — don&apos;t sell workbenches, sell capabilities. Tool plane gets them in, cognitive plane is the product. One codebase, 13 projections, infinite packaging via entitlements.</div>
            </div>
            <div className="flex gap-2">
              <Link href="/estate" className="rounded-full bg-card px-4 py-2 text-sm font-semibold text-foreground hover:bg-accent">Estate Hub</Link>
              <Link href="/estate/commercial" className="rounded-full border border-border bg-foreground/85 px-4 py-2 text-sm font-medium text-background hover:bg-foreground/80">Playbook</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
