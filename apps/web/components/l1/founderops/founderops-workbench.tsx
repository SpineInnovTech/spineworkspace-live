/**
 * Founder Ops Workbench — L1 decision-queue surface for founderops.spineworkspace.com.
 *
 * Implements the Founder Overview workbench matching reference images 2 & 3,
 * the Spine InnovLabs marketing design system tokens (#0176D3, #032D60, #1BA784),
 * and provides full editable / interactive capabilities (UI Bakery-like inline editing,
 * status change, work item creation, deliberation notes, and proposal review).
 */
"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  Briefcase,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  ExternalLink,
  FileCheck,
  FileText,
  Filter,
  Layers,
  MoreHorizontal,
  Pencil,
  Plus,
  Search,
  Sparkles,
  Target,
  Trash2,
  User,
  X,
} from "lucide-react";
import {
  useDecisions,
  DECISION_STATE_LABELS,
  decisionBadgeClass,
  type DecisionRecord,
  type DecisionState,
} from "./founderops-data";
import { useActiveContext } from "@/components/l1/workbench/active-context-provider";
import { cn } from "@/lib/utils";

function formatDate(v?: string | null) {
  if (!v) return "No due date";
  const d = new Date(v);
  return Number.isNaN(d.getTime())
    ? v
    : new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" }).format(d);
}

const OWNERS = ["Nirmal", "Sarah", "Alex", "Spine Twin"];
const STATUS_OPTIONS: { id: DecisionState; label: string; badgeClass: string }[] = [
  { id: "AWAITING_APPROVAL", label: "Needs your review", badgeClass: "bg-[#FEF3C7] text-[#92400E]" },
  { id: "PREPARED", label: "In progress", badgeClass: "bg-[#DBEAFE] text-[#1E40AF]" },
  { id: "APPROVED", label: "Approved", badgeClass: "bg-emerald-100 text-emerald-800" },
  { id: "EXECUTED", label: "Executed", badgeClass: "bg-blue-100 text-blue-800" },
  { id: "BLOCKED", label: "Blocked", badgeClass: "bg-red-100 text-red-800" },
  { id: "VERIFIED", label: "Not started", badgeClass: "bg-[#F3F4F6] text-[#374151]" },
];

export function FounderOpsWorkbench() {
  const { decisions, isLoading, pendingSync, updateDecision, createDecision, deleteDecision, refetch } =
    useDecisions();
  const [selectedId, setSelectedId] = useState<string>("WK-024");
  const [search, setSearch] = useState("");
  const [activeKpiFilter, setActiveKpiFilter] = useState<string | null>("pilot");
  const [isEditingHero, setIsEditingHero] = useState(false);
  const [isCreatingNew, setIsCreatingNew] = useState(false);
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [evidenceModalOpen, setEvidenceModalOpen] = useState(false);
  const [editingRowId, setEditingRowId] = useState<string | null>(null);

  // New Work Item Form State
  const [newTitle, setNewTitle] = useState("");
  const [newSummary, setNewSummary] = useState("");
  const [newOwner, setNewOwner] = useState("Nirmal");
  const [newDueDate, setNewDueDate] = useState("2026-10-05");
  const [newGoal, setNewGoal] = useState("Launch the customer pilot");
  const [newBusinessArea, setNewBusinessArea] = useState("Customer Growth");

  const { publishContext } = useActiveContext();

  useEffect(() => {
    void refetch;
  }, [refetch]);

  useEffect(() => {
    publishContext({
      route: "/workspace/work/founderops",
      viewId: "founderops",
      eventType: "view.opened",
      metadata: { workState: "decisions" },
    });
  }, [publishContext]);

  // Current selected decision
  const heroDecision = useMemo(() => {
    return (
      decisions.find((d) => d.id === selectedId) ??
      decisions[0] ?? {
        id: "WK-024",
        title: "Prepare the first customer pilot",
        summary:
          "Define and approve the pilot access plan so we can invite the pilot team and start the engagement with the right permissions and safeguards.",
        goal: "Launch the customer pilot",
        business_area: "Customer Growth",
        owner: "Nirmal",
        state: "AWAITING_APPROVAL" as DecisionState,
        due_date: "2026-09-26",
        evidence_count: 2,
        account_id: "acc_design_partner_zero",
      }
    );
  }, [decisions, selectedId]);

  useEffect(() => {
    if (heroDecision) {
      publishContext({
        route: "/workspace/work/founderops",
        viewId: "founderops",
        contextType: "decision",
        contextId: heroDecision.id,
        entityId: heroDecision.id,
        entityType: "decision",
        eventType: "entity.focused",
        metadata: { entityName: heroDecision.title, workState: heroDecision.state },
      });
    }
  }, [heroDecision, publishContext]);

  // Filtered active work list (items other than hero matching Image 3)
  const activeWorkList = useMemo(() => {
    return decisions.filter((d) => {
      if (d.id === heroDecision.id) return false;
      if (search) {
        const q = search.toLowerCase();
        if (
          !d.title.toLowerCase().includes(q) &&
          !(d.summary ?? "").toLowerCase().includes(q) &&
          !(d.owner ?? "").toLowerCase().includes(q)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [decisions, heroDecision.id, search]);

  const handleApprovePlan = () => {
    updateDecision(heroDecision.id, {
      state: "APPROVED",
      updated_at: new Date().toISOString(),
    });
    setReviewModalOpen(false);
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const created = createDecision({
      title: newTitle.trim(),
      summary: newSummary.trim() || null,
      goal: newGoal,
      business_area: newBusinessArea,
      owner: newOwner,
      state: "PREPARED",
      due_date: newDueDate,
      account_id: "acc_design_partner_zero",
      evidence: [{ id: `ev-${Date.now()}`, title: "Initial requirement brief", source: "Workbench", updated_at: "Just now" }],
    });
    setSelectedId(created.id);
    setIsCreatingNew(false);
    setNewTitle("");
    setNewSummary("");
  };

  return (
    <div className="mx-auto w-full max-w-[1240px] space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      {/* ── Breadcrumb & Top Bar ───────────────────────────────── */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <span className="hover:text-foreground">Work</span>
            <span>/</span>
            <span className="font-semibold text-foreground">Founder overview</span>
          </nav>
          <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#032D60] dark:text-foreground sm:text-3xl">
            Founder overview
          </h1>
          <p className="mt-1 text-sm text-[#6B7C93] dark:text-muted-foreground">
            Your priorities, decisions, and next steps.
          </p>
        </div>

        <div className="flex flex-col items-start sm:items-end">
          <div className="text-right text-xs font-medium text-foreground">
            <p>Saturday 26 September 2026</p>
            <p className="text-[#6B7C93] dark:text-muted-foreground">09:05 IST</p>
          </div>
          <div className="mt-2 flex items-center gap-2">
            {pendingSync > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full border border-amber-300 bg-amber-50 px-2.5 py-0.5 text-[11px] font-medium text-amber-800 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                <Clock className="size-3" />
                {pendingSync} pending sync
              </span>
            )}
            <button
              type="button"
              onClick={() => setIsCreatingNew(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0176D3] px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#0B5CAB]"
            >
              <Plus className="size-3.5" />
              New Work Item
            </button>
          </div>
        </div>
      </div>

      {/* ── KPI Pill Bar (Segmented metric strip) ─────────────── */}
      <section
        aria-label="Key indicators"
        className="grid grid-cols-1 divide-y rounded-xl border border-[#E8E8E9] bg-white border-[#E8E8E9] shadow-sm dark:border-border sm:grid-cols-3 sm:divide-x sm:divide-y-0"
      >
        {/* Pill 1 */}
        <button
          type="button"
          onClick={() => setActiveKpiFilter(activeKpiFilter === "pilot" ? null : "pilot")}
          className={cn(
            "flex items-center gap-3.5 p-4 text-left transition-colors sm:px-5",
            activeKpiFilter === "pilot" ? "bg-[#EAF4FF]/60 dark:bg-primary/10" : "hover:bg-muted/40"
          )}
        >
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#EAF4FF] text-[#0176D3] dark:bg-primary/20 dark:text-primary">
            <Target className="size-5" />
          </span>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-[#032D60] dark:text-foreground">Pilot readiness</p>
            <p className="text-xs font-medium text-[#0176D3] dark:text-primary-foreground">
              {decisions.length} open work
            </p>
          </div>
        </button>

        {/* Pill 2 */}
        <button
          type="button"
          onClick={() => setActiveKpiFilter(activeKpiFilter === "renewal" ? null : "renewal")}
          className={cn(
            "flex items-center gap-3.5 p-4 text-left transition-colors sm:px-5",
            activeKpiFilter === "renewal" ? "bg-amber-50/80 dark:bg-amber-950/30" : "hover:bg-muted/40"
          )}
        >
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400">
            <Clock className="size-5" />
          </span>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-[#032D60] dark:text-foreground">Renewal decisions</p>
            <p className="text-xs font-medium text-[#6B7C93] dark:text-muted-foreground">
              {decisions.filter((d) => d.state === "AWAITING_APPROVAL" || d.state === "PREPARED").length} pending
            </p>
          </div>
        </button>

        {/* Pill 3 */}
        <div className="flex items-center gap-3.5 p-4 sm:px-5">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-[#1BA784] dark:bg-emerald-950/60 dark:text-emerald-400">
            <Layers className="size-5" />
          </span>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-[#032D60] dark:text-foreground">Onboarding time</p>
            <p className="text-xs font-medium text-[#6B7C93] dark:text-muted-foreground">
              14 min / 10 min target
            </p>
          </div>
        </div>
      </section>

      {/* ── "Needs your decision" Hero Card ───────────────────── */}
      <section aria-labelledby="needs-decision-heading" className="space-y-3">
        <div className="flex items-center justify-between">
          <h2
            id="needs-decision-heading"
            className="text-base font-semibold tracking-tight text-[#032D60] dark:text-foreground"
          >
            Needs your decision
          </h2>
          <button
            type="button"
            onClick={() => setIsEditingHero(!isEditingHero)}
            className="inline-flex items-center gap-1 text-xs font-medium text-[#0176D3] hover:underline"
          >
            <Pencil className="size-3.5" />
            {isEditingHero ? "Close edit" : "Edit card"}
          </button>
        </div>

        <div className="rounded-xl border border-[#E8E8E9] bg-white border-[#E8E8E9] p-5 shadow-sm dark:border-border sm:p-6">
          {/* Top Row: Icon + Eyebrows */}
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#EAF4FF] text-[#0176D3] dark:bg-primary/20 dark:text-primary">
                <FileText className="size-6" />
              </span>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded bg-[#F3F4F6] px-2 py-0.5 text-xs font-semibold text-[#374151] dark:bg-muted dark:text-muted-foreground">
                  {heroDecision.id}
                </span>
                <span
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium",
                    decisionBadgeClass(heroDecision.state)
                  )}
                >
                  <span className="size-1.5 rounded-full bg-current" />
                  {DECISION_STATE_LABELS[heroDecision.state]}
                </span>
              </div>
            </div>

            {/* Quick state switcher (UI Bakery editable style) */}
            <div className="flex items-center gap-2">
              <select
                aria-label="Update decision state"
                value={heroDecision.state}
                onChange={(e) => updateDecision(heroDecision.id, { state: e.target.value as DecisionState })}
                className="cursor-pointer rounded-lg border border-[#E8E8E9] bg-background px-2.5 py-1 text-xs font-medium text-[#032D60] shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary dark:border-border dark:text-foreground"
              >
                {STATUS_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Title & Subtitle (Inline editable if isEditingHero is true) */}
          <div className="mt-4">
            {isEditingHero ? (
              <div className="space-y-3">
                <input
                  type="text"
                  value={heroDecision.title}
                  onChange={(e) => updateDecision(heroDecision.id, { title: e.target.value })}
                  placeholder="Decision title"
                  className="w-full rounded-lg border border-[#E8E8E9] bg-background px-3 py-1.5 text-lg font-bold text-[#032D60] dark:border-border dark:text-foreground"
                />
                <textarea
                  value={heroDecision.summary ?? ""}
                  onChange={(e) => updateDecision(heroDecision.id, { summary: e.target.value })}
                  placeholder="Summary of decision context and safeguards..."
                  rows={3}
                  className="w-full rounded-lg border border-[#E8E8E9] bg-background p-3 text-sm text-[#032D60] dark:border-border dark:text-foreground"
                />
              </div>
            ) : (
              <>
                <h3 className="font-display text-xl font-bold tracking-tight text-[#032D60] dark:text-foreground sm:text-2xl">
                  {heroDecision.title}
                </h3>
                <p className="mt-1 text-xs text-[#6B7C93] dark:text-muted-foreground">
                  {heroDecision.goal || "Launch the customer pilot"} · Owner:{" "}
                  <span className="font-medium text-foreground">{heroDecision.owner || "Nirmal"}</span>
                </p>
                <p className="mt-3 text-sm leading-relaxed text-[#425466] dark:text-muted-foreground">
                  {heroDecision.summary ||
                    "Define and approve the pilot access plan so we can invite the pilot team and start the engagement with the right permissions and safeguards."}
                </p>
              </>
            )}
          </div>

          {/* Next decision action box */}
          <div className="mt-5 flex flex-col justify-between gap-4 rounded-xl border border-[#E8E8E9] bg-[#F8F9FA] p-4 dark:border-border dark:bg-muted/30 sm:flex-row sm:items-center">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6B7C93] dark:text-muted-foreground">
                Next decision
              </p>
              <p className="mt-0.5 text-sm font-semibold text-[#032D60] dark:text-foreground">
                Review pilot access plan
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => setReviewModalOpen(true)}
                className="inline-flex min-h-9 items-center justify-center rounded-lg bg-[#0176D3] px-4 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#0B5CAB] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                Review plan
              </button>
              <button
                type="button"
                onClick={() => setEvidenceModalOpen(true)}
                className="inline-flex min-h-9 items-center justify-center rounded-lg border border-[#E8E8E9] bg-white border-[#E8E8E9] px-3.5 py-2 text-xs font-semibold text-[#0176D3] shadow-xs transition-colors hover:bg-muted/50 dark:border-border"
              >
                View evidence
              </button>
            </div>
          </div>

          {/* Attached Evidence Chips */}
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setEvidenceModalOpen(true)}
              className="group inline-flex items-center gap-2.5 rounded-lg border border-[#E8E8E9] bg-white border-[#E8E8E9] px-3 py-2 text-left shadow-xs transition-colors hover:border-[#0176D3]/40 dark:border-border"
            >
              <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-[#EAF4FF] text-[#0176D3] dark:bg-primary/20 dark:text-primary">
                <FileText className="size-4" />
              </span>
              <div className="min-w-0">
                <p className="text-xs font-medium text-[#032D60] group-hover:text-[#0176D3] dark:text-foreground">
                  Pilot brief
                </p>
                <p className="text-[10px] text-muted-foreground">Updated 09:05 · Google Docs</p>
              </div>
              <ExternalLink className="size-3.5 text-muted-foreground group-hover:text-[#0176D3]" />
            </button>

            <button
              type="button"
              onClick={() => setEvidenceModalOpen(true)}
              className="group inline-flex items-center gap-2.5 rounded-lg border border-[#E8E8E9] bg-white border-[#E8E8E9] px-3 py-2 text-left shadow-xs transition-colors hover:border-[#0176D3]/40 dark:border-border"
            >
              <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-[#EAF4FF] text-[#0176D3] dark:bg-primary/20 dark:text-primary">
                <FileCheck className="size-4" />
              </span>
              <div className="min-w-0">
                <p className="text-xs font-medium text-[#032D60] group-hover:text-[#0176D3] dark:text-foreground">
                  Access review
                </p>
                <p className="text-[10px] text-muted-foreground">Updated 08:52 · Drive</p>
              </div>
              <ExternalLink className="size-3.5 text-muted-foreground group-hover:text-[#0176D3]" />
            </button>
          </div>
        </div>
      </section>

      {/* ── Active Work Table Section ─────────────────────────── */}
      <section aria-labelledby="active-work-heading" className="space-y-3">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            <h2
              id="active-work-heading"
              className="text-base font-semibold tracking-tight text-[#032D60] dark:text-foreground"
            >
              Active work
            </h2>
            <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
              {activeWorkList.length}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search active work…"
                className="h-8 w-44 rounded-lg border border-[#E8E8E9] bg-white border-[#E8E8E9] pl-8 pr-2.5 text-xs text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary dark:border-border sm:w-56"
              />
            </div>
            <button
              type="button"
              onClick={() => setIsCreatingNew(true)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#0176D3] hover:underline"
            >
              <Plus className="size-3.5" />
              Add row
            </button>
          </div>
        </div>

        {/* The Table */}
        <div className="overflow-hidden rounded-xl border border-[#E8E8E9] bg-white border-[#E8E8E9] shadow-sm dark:border-border">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#E8E8E9] bg-[#F8F9FA] text-[11px] font-semibold uppercase tracking-wider text-[#6B7C93] dark:border-border dark:bg-muted/40 dark:text-muted-foreground">
                <tr>
                  <th scope="col" className="px-4 py-3 sm:px-6">
                    Work
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Owner
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Status
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Due date
                  </th>
                  <th scope="col" className="px-4 py-3 text-right">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8E8E9] dark:divide-border">
                {activeWorkList.map((item, index) => {
                  const isSelected = item.id === heroDecision.id;
                  const isRowEditing = editingRowId === item.id;

                  // Choose icon based on index or title
                  const RowIcon =
                    index === 0 ? AlertCircle : index === 1 ? FileText : Target;
                  const iconColor =
                    index === 0
                      ? "text-amber-500"
                      : index === 1
                        ? "text-muted-foreground"
                        : "text-[#0176D3]";

                  return (
                    <tr
                      key={item.id}
                      onClick={() => setSelectedId(item.id)}
                      className={cn(
                        "group cursor-pointer transition-colors hover:bg-muted/40",
                        isSelected && "bg-[#EAF4FF]/40 dark:bg-primary/5"
                      )}
                    >
                      {/* Work column: Icon + Title + Subtitle */}
                      <td className="px-4 py-3.5 sm:px-6">
                        <div className="flex items-start gap-3">
                          <span className={cn("mt-0.5 shrink-0", iconColor)}>
                            <RowIcon className="size-4" />
                          </span>
                          <div className="min-w-0">
                            {isRowEditing ? (
                              <div className="space-y-1.5" onClick={(e) => e.stopPropagation()}>
                                <input
                                  type="text"
                                  value={item.title}
                                  onChange={(e) => updateDecision(item.id, { title: e.target.value })}
                                  className="w-full rounded border border-[#E8E8E9] px-2 py-1 text-xs font-semibold text-foreground dark:border-border"
                                />
                                <input
                                  type="text"
                                  value={item.summary ?? ""}
                                  onChange={(e) => updateDecision(item.id, { summary: e.target.value })}
                                  placeholder="Subtitle / description"
                                  className="w-full rounded border border-[#E8E8E9] px-2 py-0.5 text-[11px] text-muted-foreground dark:border-border"
                                />
                              </div>
                            ) : (
                              <>
                                <p className="truncate font-semibold text-[#032D60] group-hover:text-[#0176D3] dark:text-foreground">
                                  {item.title}
                                </p>
                                <p className="truncate text-xs text-[#6B7C93] dark:text-muted-foreground">
                                  {item.summary || item.goal || "Work task details"}
                                </p>
                              </>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* Owner column: Avatar + Name (Interactive) */}
                      <td className="whitespace-nowrap px-4 py-3.5" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center gap-2">
                          <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-[#EAF4FF] text-[10px] font-bold text-[#0176D3] dark:bg-primary/20 dark:text-primary">
                            {(item.owner || "N").slice(0, 1).toUpperCase()}
                          </span>
                          <select
                            aria-label={`Change owner for ${item.title}`}
                            value={item.owner || "Nirmal"}
                            onChange={(e) => updateDecision(item.id, { owner: e.target.value })}
                            className="cursor-pointer appearance-none bg-transparent text-xs font-medium text-foreground focus-visible:outline-none"
                          >
                            {OWNERS.map((u) => (
                              <option key={u} value={u}>
                                {u}
                              </option>
                            ))}
                          </select>
                        </div>
                      </td>

                      {/* Status column: Interactive Pill Dropdown */}
                      <td className="whitespace-nowrap px-4 py-3.5" onClick={(e) => e.stopPropagation()}>
                        <select
                          aria-label={`Change status for ${item.title}`}
                          value={item.state}
                          onChange={(e) =>
                            updateDecision(item.id, { state: e.target.value as DecisionState })
                          }
                          className={cn(
                            "cursor-pointer rounded-full px-2.5 py-0.5 text-xs font-medium focus-visible:outline-none",
                            decisionBadgeClass(item.state)
                          )}
                        >
                          {STATUS_OPTIONS.map((opt) => (
                            <option key={opt.id} value={opt.id}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </td>

                      {/* Due date column (Interactive) */}
                      <td className="whitespace-nowrap px-4 py-3.5 text-xs text-muted-foreground" onClick={(e) => e.stopPropagation()}>
                        <input
                          type="date"
                          value={item.due_date ? item.due_date.split("T")[0] : ""}
                          onChange={(e) => updateDecision(item.id, { due_date: e.target.value })}
                          className="cursor-pointer bg-transparent text-xs text-foreground focus-visible:outline-none"
                        />
                      </td>

                      {/* Actions column */}
                      <td className="whitespace-nowrap px-4 py-3.5 text-right" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            title="Edit row"
                            onClick={() => setEditingRowId(isRowEditing ? null : item.id)}
                            className="rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
                          >
                            <Pencil className="size-3.5" />
                          </button>
                          <button
                            type="button"
                            title="Delete row"
                            onClick={() => deleteDecision(item.id)}
                            className="rounded p-1 text-muted-foreground hover:bg-muted hover:text-destructive"
                          >
                            <Trash2 className="size-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* ── Modal: Review Plan (Governed Proposal Review) ──────── */}
      {reviewModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-xl border border-[#E8E8E9] bg-white border-[#E8E8E9] p-6 shadow-xl dark:border-border">
            <div className="flex items-center justify-between border-b pb-3">
              <div className="flex items-center gap-2 text-primary font-semibold text-sm">
                <Sparkles className="size-4" />
                Twin prepared proposal · {heroDecision.id}
              </div>
              <button
                type="button"
                onClick={() => setReviewModalOpen(false)}
                className="rounded p-1 text-muted-foreground hover:bg-muted"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="mt-4 space-y-4">
              <div>
                <h4 className="font-bold text-lg text-[#032D60] dark:text-foreground">
                  Pilot access plan
                </h4>
                <p className="mt-1 text-sm text-muted-foreground">
                  The access plan is ready. Review the proposed permissions before inviting the pilot team.
                </p>
              </div>

              <div className="space-y-3 rounded-lg border bg-[#F8F9FA] p-4 text-xs dark:bg-muted/40">
                <div className="flex items-start gap-2.5">
                  <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-[#EAF4FF] font-bold text-[#0176D3]">
                    1
                  </span>
                  <div>
                    <p className="font-semibold text-foreground">Invite the pilot team</p>
                    <p className="text-muted-foreground">Send invitations to 6 team members from the customer.</p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-[#EAF4FF] font-bold text-[#0176D3]">
                    2
                  </span>
                  <div>
                    <p className="font-semibold text-foreground">Apply the reviewed permissions</p>
                    <p className="text-muted-foreground">Grant access based on the least-privilege plan.</p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-[#EAF4FF] font-bold text-[#0176D3]">
                    3
                  </span>
                  <div>
                    <p className="font-semibold text-foreground">Verify access after approval</p>
                    <p className="text-muted-foreground">Confirm the team can access the workspace and key resources.</p>
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setReviewModalOpen(false)}
                  className="rounded-lg border px-4 py-2 text-xs font-semibold text-foreground hover:bg-muted"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleApprovePlan}
                  className="rounded-lg bg-[#0176D3] px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-[#0B5CAB]"
                >
                  Approve & Execute Plan
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Modal: View Evidence ───────────────────────────────── */}
      {evidenceModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-xl border border-[#E8E8E9] bg-white border-[#E8E8E9] p-6 shadow-xl dark:border-border">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-semibold text-sm text-[#032D60] dark:text-foreground">
                Verified Evidence · {heroDecision.id}
              </h3>
              <button
                type="button"
                onClick={() => setEvidenceModalOpen(false)}
                className="rounded p-1 text-muted-foreground hover:bg-muted"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3">
              <div className="rounded-lg border p-3.5 transition-colors hover:bg-muted/40">
                <div className="flex items-center justify-between">
                  <p className="font-semibold text-sm text-foreground">Pilot brief</p>
                  <span className="text-[11px] text-muted-foreground">Google Docs</span>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  Customer scope, success criteria, and initial team member list.
                </p>
                <div className="mt-2 text-[10px] text-muted-foreground">
                  Updated 09:05 IST · SHA verified by Spine
                </div>
              </div>

              <div className="rounded-lg border p-3.5 transition-colors hover:bg-muted/40">
                <div className="flex items-center justify-between">
                  <p className="font-semibold text-sm text-foreground">Access review</p>
                  <span className="text-[11px] text-muted-foreground">Drive</span>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  Proposed permissions and least-privilege boundary for pilot team.
                </p>
                <div className="mt-2 text-[10px] text-muted-foreground">
                  Updated 08:52 IST · Signed off by Customer Success
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setEvidenceModalOpen(false)}
                  className="rounded-lg bg-[#0176D3] px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-[#0B5CAB]"
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Modal: Create New Work Item (UI Bakery Creation Form) ─ */}
      {isCreatingNew && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form
            onSubmit={handleCreateSubmit}
            className="w-full max-w-md rounded-xl border border-[#E8E8E9] bg-white border-[#E8E8E9] p-6 shadow-xl dark:border-border"
          >
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-semibold text-sm text-[#032D60] dark:text-foreground">
                Create new work item
              </h3>
              <button
                type="button"
                onClick={() => setIsCreatingNew(false)}
                className="rounded p-1 text-muted-foreground hover:bg-muted"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3.5 text-xs">
              <div>
                <label className="font-medium text-foreground">Work title</label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Schedule design partner retrospective"
                  className="mt-1 w-full rounded-lg border border-[#E8E8E9] bg-background px-3 py-2 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary dark:border-border"
                />
              </div>

              <div>
                <label className="font-medium text-foreground">Summary / Details</label>
                <textarea
                  value={newSummary}
                  onChange={(e) => setNewSummary(e.target.value)}
                  placeholder="Outline the steps and expected outcome..."
                  rows={2}
                  className="mt-1 w-full rounded-lg border border-[#E8E8E9] bg-background p-2.5 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary dark:border-border"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-medium text-foreground">Owner</label>
                  <select
                    value={newOwner}
                    onChange={(e) => setNewOwner(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-[#E8E8E9] bg-background px-2.5 py-1.5 text-xs text-foreground dark:border-border"
                  >
                    {OWNERS.map((o) => (
                      <option key={o} value={o}>
                        {o}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="font-medium text-foreground">Due date</label>
                  <input
                    type="date"
                    value={newDueDate}
                    onChange={(e) => setNewDueDate(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-[#E8E8E9] bg-background px-2.5 py-1.5 text-xs text-foreground dark:border-border"
                  >
                  </input>
                </div>
              </div>

              <div>
                <label className="font-medium text-foreground">Linked Goal</label>
                <input
                  type="text"
                  value={newGoal}
                  onChange={(e) => setNewGoal(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#E8E8E9] bg-background px-3 py-1.5 text-xs text-foreground dark:border-border"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setIsCreatingNew(false)}
                  className="rounded-lg border px-3 py-1.5 font-semibold text-foreground hover:bg-muted"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-[#0176D3] px-4 py-1.5 font-semibold text-white shadow-sm hover:bg-[#0B5CAB]"
                >
                  Add Work Item
                </button>
              </div>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
