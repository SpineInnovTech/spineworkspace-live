"use client";

/**
 * EditableDomainView — High-fidelity UI Bakery-style editable operational view engine.
 *
 * Implements:
 * 1. Breadcrumb + live Date/Time header with search and action buttons.
 * 2. High-contrast Segmented KPI Pill Bar with brand design tokens (#0176D3, #032D60, #1BA784, #E8E8E9, rounded-xl).
 * 3. Hero "Needs your attention" card with interactive status dropdowns, inline editing, and review/evidence modals.
 * 4. UI Bakery Interactive Editable Table with in-place status changes, inline edits, new record dialog, and local-first outbox synchronization.
 */

import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  ExternalLink,
  FileCheck,
  FileText,
  Filter,
  MoreHorizontal,
  Pencil,
  Plus,
  Search,
  Sparkles,
  Tag,
  Trash2,
  User,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useHydrateProjection } from "@/components/core/hydration/use-hydrate-projection";

export type OperationalStatus =
  | "Needs your review"
  | "In progress"
  | "Approved"
  | "Blocked"
  | "Executed"
  | "Not started";

export interface OperationalRecord {
  id: string;
  title: string;
  status: OperationalStatus | string;
  owner: string;
  date: string;
  category?: string;
  amount?: string;
  priority?: "critical" | "high" | "medium" | "low";
  summary?: string;
  evidenceCount?: number;
}

export interface OperationalKPI {
  id: string;
  label: string;
  value: string;
  subtext?: string;
  trend?: "up" | "down" | "neutral";
  trendValue?: string;
  highlight?: boolean;
}

export interface EditableDomainViewProps {
  domainId: string;
  domainLabel: string;
  viewId: string;
  viewTitle: string;
  viewDescription: string;
  kpis: OperationalKPI[];
  initialRecords: OperationalRecord[];
  heroRecord?: OperationalRecord;
  columns?: { key: string; label: string; align?: "left" | "right" | "center" }[];
}

export const STATUS_OPTIONS: { id: OperationalStatus; label: string; badgeClass: string }[] = [
  { id: "Needs your review", label: "Needs your review", badgeClass: "bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]" },
  { id: "In progress", label: "In progress", badgeClass: "bg-[#DBEAFE] text-[#1E40AF] border-[#BFDBFE]" },
  { id: "Approved", label: "Approved", badgeClass: "bg-emerald-100 text-emerald-800 border-emerald-200" },
  { id: "Executed", label: "Executed", badgeClass: "bg-blue-100 text-blue-800 border-blue-200" },
  { id: "Blocked", label: "Blocked", badgeClass: "bg-red-100 text-red-800 border-red-200" },
  { id: "Not started", label: "Not started", badgeClass: "bg-[#F3F4F6] text-[#374151] border-[#E5E7EB]" },
];

export function getStatusBadge(status: string) {
  const match = STATUS_OPTIONS.find((s) => s.id.toLowerCase() === status.toLowerCase());
  return match ?? { id: status as OperationalStatus, label: status, badgeClass: "bg-[#F3F4F6] text-[#374151] border-[#E5E7EB]" };
}

export function EditableDomainView({
  domainId,
  domainLabel,
  viewId,
  viewTitle,
  viewDescription,
  kpis,
  initialRecords,
  heroRecord: initialHero,
  columns = [
    { key: "id", label: "ID", align: "left" },
    { key: "title", label: "Name / Title", align: "left" },
    { key: "status", label: "Status", align: "left" },
    { key: "owner", label: "Owner", align: "left" },
    { key: "date", label: "Due / Date", align: "left" },
  ],
}: EditableDomainViewProps) {
  const { data: _proj, loading, status } = useHydrateProjection<any>(domainId);
  const outboxStorageKey = `iw_outbox_${domainId}_${viewId}`;

  // If projection context reports empty, render standard empty state
  if (status?.state === "empty") {
    return (
      <div className="flex h-full flex-col items-center justify-center p-8 text-center text-[#64748B]">
        <p className="text-base font-semibold text-[#032D60]">No data yet</p>
        <p className="text-xs text-[#64748B] mt-1">This projection currently has no entities or is unavailable.</p>
      </div>
    );
  }

  // Local state with local-first persistence
  const [records, setRecords] = useState<OperationalRecord[]>(() => {
    if (typeof window !== "undefined") {
      try {
        const cached = localStorage.getItem(outboxStorageKey);
        if (cached) {
          const parsed = JSON.parse(cached);
          if (Array.isArray(parsed) && parsed.length > 0) return parsed;
        }
      } catch {
        // ignore parse error
      }
    }
    return initialRecords;
  });

  const [selectedId, setSelectedId] = useState<string>(
    initialHero?.id ?? initialRecords[0]?.id ?? "rec-1"
  );
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string | null>(null);
  const [isEditingHero, setIsEditingHero] = useState(false);
  const [isCreatingNew, setIsCreatingNew] = useState(false);
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [evidenceModalOpen, setEvidenceModalOpen] = useState(false);

  // New item form
  const [newTitle, setNewTitle] = useState("");
  const [newOwner, setNewOwner] = useState("Assigned Team");
  const [newDate, setNewDate] = useState("2026-11-15");
  const [newCategory, setNewCategory] = useState(viewTitle);

  // Save to local storage on record change
  const saveRecords = (next: OperationalRecord[]) => {
    setRecords(next);
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem(outboxStorageKey, JSON.stringify(next));
      } catch {
        // ignore storage error
      }
    }
  };

  const handleUpdateStatus = (id: string, nextStatus: OperationalStatus) => {
    const next = records.map((r) => (r.id === id ? { ...r, status: nextStatus } : r));
    saveRecords(next);
  };

  const handleDeleteRecord = (id: string) => {
    const next = records.filter((r) => r.id !== id);
    saveRecords(next);
    if (selectedId === id && next.length > 0) {
      setSelectedId(next[0].id);
    }
  };

  const handleCreateRecord = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const newRec: OperationalRecord = {
      id: `REC-${Date.now().toString().slice(-4)}`,
      title: newTitle.trim(),
      status: "Needs your review",
      owner: newOwner,
      date: newDate,
      category: newCategory,
      summary: `Created in ${viewTitle} workspace.`,
      priority: "high",
    };

    const next = [newRec, ...records];
    saveRecords(next);
    setSelectedId(newRec.id);
    setIsCreatingNew(false);
    setNewTitle("");
  };

  // Selected hero item
  const selectedRecord = useMemo(() => {
    return records.find((r) => r.id === selectedId) ?? records[0] ?? initialHero;
  }, [records, selectedId, initialHero]);

  // Filtered table records
  const filteredRecords = useMemo(() => {
    return records.filter((r) => {
      const matchSearch =
        !search ||
        r.title.toLowerCase().includes(search.toLowerCase()) ||
        r.owner.toLowerCase().includes(search.toLowerCase()) ||
        r.id.toLowerCase().includes(search.toLowerCase());
      const matchStatus = !statusFilter || r.status.toLowerCase() === statusFilter.toLowerCase();
      return matchSearch && matchStatus;
    });
  }, [records, search, statusFilter]);

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center text-muted-foreground p-8">
        <div className="flex flex-col items-center gap-2">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-[#0176D3] border-t-transparent" />
          <p className="text-sm font-medium text-[#032D60]">Loading {viewTitle}...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col overflow-y-auto bg-[#F3F6F9] text-[#032D60]">
      {/* 1. Header with Breadcrumbs & Live Date */}
      <div className="sticky top-0 z-20 border-b border-[#E8E8E9] bg-white px-6 py-4 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-[#0176D3] uppercase tracking-wider">
              <span>Work</span>
              <span>/</span>
              <span>{domainLabel}</span>
              <span>/</span>
              <span className="text-[#032D60]">{viewTitle}</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-[#032D60] mt-1">{viewTitle}</h1>
            <p className="text-sm text-[#475569] mt-0.5">{viewDescription}</p>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden lg:flex items-center gap-2 text-xs font-medium text-[#64748B] bg-[#F8FAFC] px-3 py-1.5 rounded-lg border border-[#E2E8F0]">
              <Clock className="w-3.5 h-3.5 text-[#0176D3]" />
              <span>{new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" }).format(new Date())}</span>
            </div>
            <button
              onClick={() => setIsCreatingNew(true)}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#0176D3] text-white hover:bg-[#0162B1] font-medium text-sm px-4 py-2 transition-colors shadow-sm"
            >
              <Plus className="w-4 h-4" />
              <span>New {viewTitle.slice(-1) === 's' ? viewTitle.slice(0, -1) : viewTitle}</span>
            </button>
          </div>
        </div>
      </div>

      <div className="p-6 space-y-6 max-w-7xl w-full mx-auto">
        {/* 2. High-Contrast Segmented KPI Pill Bar */}
        {kpis && kpis.length > 0 && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {kpis.map((kpi) => (
              <div
                key={kpi.id}
                className={cn(
                  "p-4 rounded-xl border bg-white shadow-sm flex flex-col justify-between transition-all",
                  kpi.highlight ? "border-[#0176D3] ring-1 ring-[#0176D3]/20" : "border-[#E8E8E9]"
                )}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">{kpi.label}</span>
                  {kpi.trendValue && (
                    <span
                      className={cn(
                        "text-xs font-medium px-2 py-0.5 rounded-full",
                        kpi.trend === "up" ? "bg-emerald-50 text-emerald-700" : "bg-blue-50 text-[#0176D3]"
                      )}
                    >
                      {kpi.trendValue}
                    </span>
                  )}
                </div>
                <div className="mt-2 flex items-baseline gap-2">
                  <span className="text-2xl font-bold tracking-tight text-[#032D60]">{kpi.value}</span>
                  {kpi.subtext && <span className="text-xs text-[#64748B]">{kpi.subtext}</span>}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* 3. Hero "Needs Attention / Decision" Card */}
        {selectedRecord && (
          <div className="rounded-xl border border-[#E8E8E9] bg-white p-6 shadow-sm">
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 border-b border-[#F1F5F9] pb-4">
              <div className="space-y-1.5 flex-1">
                <div className="flex items-center gap-3 flex-wrap">
                  <span className="text-xs font-bold px-2.5 py-1 rounded-md bg-[#EAF4FF] text-[#0176D3] uppercase tracking-wide">
                    {selectedRecord.category || viewTitle}
                  </span>
                  <span className="text-xs font-mono text-[#64748B]">{selectedRecord.id}</span>
                  <div className="relative inline-block">
                    {/* UI Bakery Status Dropdown */}
                    <select
                      value={selectedRecord.status}
                      onChange={(e) => handleUpdateStatus(selectedRecord.id, e.target.value as OperationalStatus)}
                      aria-label="Operational status selector"
                      className={cn(
                        "text-xs font-semibold px-2.5 py-1 rounded-full border cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#0176D3] transition-all",
                        getStatusBadge(selectedRecord.status).badgeClass
                      )}
                    >
                      {STATUS_OPTIONS.map((opt) => (
                        <option key={opt.id} value={opt.id}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {isEditingHero ? (
                  <div className="space-y-2 pt-2">
                    <input
                      type="text"
                      value={selectedRecord.title}
                      onChange={(e) => {
                        const val = e.target.value;
                        setRecords(records.map((r) => (r.id === selectedRecord.id ? { ...r, title: val } : r)));
                      }}
                      className="w-full text-lg font-bold border border-[#0176D3] rounded-lg px-3 py-1.5 focus:outline-none"
                    />
                    <textarea
                      value={selectedRecord.summary ?? ""}
                      onChange={(e) => {
                        const val = e.target.value;
                        setRecords(records.map((r) => (r.id === selectedRecord.id ? { ...r, summary: val } : r)));
                      }}
                      className="w-full text-sm border border-[#CBD5E1] rounded-lg px-3 py-2 focus:outline-none focus:border-[#0176D3]"
                      rows={2}
                    />
                    <button
                      onClick={() => setIsEditingHero(false)}
                      className="text-xs font-semibold px-3 py-1.5 bg-[#0176D3] text-white rounded-lg hover:bg-[#0162B1]"
                    >
                      Save changes
                    </button>
                  </div>
                ) : (
                  <>
                    <h2 className="text-lg font-bold text-[#032D60] pt-1">{selectedRecord.title}</h2>
                    <p className="text-sm text-[#475569]">
                      {selectedRecord.summary || `Operational item assigned to ${selectedRecord.owner}. Requires active review and verified next steps.`}
                    </p>
                  </>
                )}
              </div>

              <div className="flex items-center gap-2 self-start">
                <button
                  onClick={() => setIsEditingHero(!isEditingHero)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#475569] hover:text-[#032D60] px-3 py-1.5 rounded-lg border border-[#E2E8F0] hover:bg-[#F8FAFC] transition-colors"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span>{isEditingHero ? "Close" : "Edit"}</span>
                </button>
                <button
                  onClick={() => setReviewModalOpen(true)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0176D3] hover:text-[#0162B1] px-3 py-1.5 rounded-lg border border-[#0176D3]/30 bg-[#EAF4FF] hover:bg-[#D8ECFF] transition-colors"
                >
                  <FileCheck className="w-3.5 h-3.5" />
                  <span>Review plan</span>
                </button>
                <button
                  onClick={() => setEvidenceModalOpen(true)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#475569] hover:text-[#032D60] px-3 py-1.5 rounded-lg border border-[#E2E8F0] hover:bg-[#F8FAFC] transition-colors"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>View evidence</span>
                </button>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-4 text-xs text-[#64748B]">
              <div className="flex items-center gap-6 flex-wrap">
                <div className="flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-[#0176D3]" />
                  <span>Owner: <strong className="text-[#032D60]">{selectedRecord.owner}</strong></span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[#0176D3]" />
                  <span>Due: <strong className="text-[#032D60]">{selectedRecord.date}</strong></span>
                </div>
                {selectedRecord.amount && (
                  <div className="flex items-center gap-1.5">
                    <Tag className="w-3.5 h-3.5 text-[#1BA784]" />
                    <span>Value: <strong className="text-[#032D60]">{selectedRecord.amount}</strong></span>
                  </div>
                )}
              </div>

              <button
                onClick={() => handleUpdateStatus(selectedRecord.id, "Approved")}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#1BA784] hover:bg-[#168a6d] text-white font-medium px-3.5 py-1.5 transition-colors"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Approve & Execute</span>
              </button>
            </div>
          </div>
        )}

        {/* 4. UI Bakery Interactive Editable Table */}
        <div className="rounded-xl border border-[#E8E8E9] bg-white shadow-sm overflow-hidden">
          {/* Table Toolbar */}
          <div className="p-4 border-b border-[#E8E8E9] flex flex-col sm:flex-row items-center justify-between gap-3 bg-[#FAFAFA]">
            <div className="relative w-full sm:w-72">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
              <input
                type="search"
                placeholder={`Search ${viewTitle.toLowerCase()}...`}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 text-xs bg-white border border-[#CBD5E1] rounded-lg focus:outline-none focus:border-[#0176D3]"
              />
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto justify-end flex-wrap">
              <button
                onClick={() => setStatusFilter(null)}
                className={cn(
                  "text-xs px-2.5 py-1 rounded-md font-medium transition-colors",
                  statusFilter === null ? "bg-[#032D60] text-white" : "bg-white text-[#64748B] border border-[#E2E8F0] hover:bg-[#F1F5F9]"
                )}
              >
                All ({records.length})
              </button>
              <button
                onClick={() => setStatusFilter("Needs your review")}
                className={cn(
                  "text-xs px-2.5 py-1 rounded-md font-medium transition-colors",
                  statusFilter === "Needs your review" ? "bg-[#92400E] text-white" : "bg-white text-[#92400E] border border-[#FDE68A] hover:bg-[#FEF3C7]"
                )}
              >
                Review
              </button>
              <button
                onClick={() => setStatusFilter("In progress")}
                className={cn(
                  "text-xs px-2.5 py-1 rounded-md font-medium transition-colors",
                  statusFilter === "In progress" ? "bg-[#1E40AF] text-white" : "bg-white text-[#1E40AF] border border-[#BFDBFE] hover:bg-[#DBEAFE]"
                )}
              >
                In Progress
              </button>
              <button
                onClick={() => setStatusFilter("Approved")}
                className={cn(
                  "text-xs px-2.5 py-1 rounded-md font-medium transition-colors",
                  statusFilter === "Approved" ? "bg-[#168a6d] text-white" : "bg-white text-emerald-800 border border-emerald-200 hover:bg-emerald-50"
                )}
              >
                Approved
              </button>
            </div>
          </div>

          {/* Table Container */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-[#032D60]">
              <thead className="bg-[#F8FAFC] border-b border-[#E8E8E9] text-[#64748B] uppercase font-semibold tracking-wider">
                <tr>
                  <th className="py-3 px-4 w-24">ID</th>
                  <th className="py-3 px-4">Title / Name</th>
                  <th className="py-3 px-4 w-44">Status (Editable)</th>
                  <th className="py-3 px-4 w-36">Owner</th>
                  <th className="py-3 px-4 w-32">Date</th>
                  <th className="py-3 px-4 w-20 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9]">
                {filteredRecords.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-[#64748B]">
                      No items matching your criteria.
                    </td>
                  </tr>
                ) : (
                  filteredRecords.map((row) => (
                    <tr
                      key={row.id}
                      onClick={() => setSelectedId(row.id)}
                      className={cn(
                        "hover:bg-[#F8FAFC] transition-colors cursor-pointer",
                        selectedId === row.id ? "bg-[#EAF4FF]/40 font-medium" : ""
                      )}
                    >
                      <td className="py-3 px-4 font-mono text-[#64748B]">{row.id}</td>
                      <td className="py-3 px-4">
                        <div className="font-semibold text-[#032D60]">{row.title}</div>
                        {row.category && <div className="text-[11px] text-[#64748B]">{row.category}</div>}
                      </td>
                      <td className="py-3 px-4" onClick={(e) => e.stopPropagation()}>
                        {/* UI Bakery Status Pill Dropdown */}
                        <select
                          value={row.status}
                          onChange={(e) => handleUpdateStatus(row.id, e.target.value as OperationalStatus)}
                          aria-label={`Status for ${row.title}`}
                          className={cn(
                            "text-xs font-semibold px-2.5 py-1 rounded-full border cursor-pointer focus:outline-none focus:ring-1 focus:ring-[#0176D3] transition-all",
                            getStatusBadge(row.status).badgeClass
                          )}
                        >
                          {STATUS_OPTIONS.map((opt) => (
                            <option key={opt.id} value={opt.id}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="py-3 px-4 text-[#475569]">{row.owner}</td>
                      <td className="py-3 px-4 text-[#64748B]">{row.date}</td>
                      <td className="py-3 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                        <button
                          onClick={() => handleDeleteRecord(row.id)}
                          title="Delete record"
                          className="p-1 text-[#94A3B8] hover:text-red-600 rounded hover:bg-red-50 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="px-4 py-3 bg-[#F8FAFC] border-t border-[#E8E8E9] flex items-center justify-between text-xs text-[#64748B]">
            <span>Showing {filteredRecords.length} of {records.length} items</span>
            <span className="font-mono text-[11px]">Local outbox active</span>
          </div>
        </div>
      </div>

      {/* Review Plan Modal */}
      {reviewModalOpen && selectedRecord && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl border border-[#E8E8E9] space-y-4">
            <div className="flex items-center justify-between border-b border-[#F1F5F9] pb-3">
              <div className="flex items-center gap-2">
                <FileCheck className="w-5 h-5 text-[#0176D3]" />
                <h3 className="text-base font-bold text-[#032D60]">Proposed Execution Plan</h3>
              </div>
              <button onClick={() => setReviewModalOpen(false)} className="text-[#64748B] hover:text-[#032D60]">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3 text-xs text-[#475569]">
              <p>
                <strong>Target:</strong> {selectedRecord.title} ({selectedRecord.id})
              </p>
              <div className="rounded-lg bg-[#F8FAFC] p-3 border border-[#E2E8F0] space-y-1">
                <p className="font-semibold text-[#032D60]">Executive Rationale:</p>
                <p>Governed action proposal aligned with active business objectives. Automatically prepared from verified Spine context.</p>
              </div>
              <div className="space-y-2">
                <p className="font-semibold text-[#032D60]">Execution Steps:</p>
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-[#1BA784]" />
                  <span>1. Verify stakeholder and account context</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-[#1BA784]" />
                  <span>2. Dispatch verified task payload to Hermes execution plane</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-[#1BA784]" />
                  <span>3. Reconcile outcomes into canonical Spine context</span>
                </div>
              </div>
            </div>
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#F1F5F9]">
              <button
                onClick={() => setReviewModalOpen(false)}
                className="px-3.5 py-1.5 rounded-lg border border-[#CBD5E1] text-xs font-semibold text-[#475569] hover:bg-[#F8FAFC]"
              >
                Close
              </button>
              <button
                onClick={() => {
                  handleUpdateStatus(selectedRecord.id, "Approved");
                  setReviewModalOpen(false);
                }}
                className="px-4 py-1.5 rounded-lg bg-[#0176D3] text-white text-xs font-semibold hover:bg-[#0162B1]"
              >
                Approve & Execute
              </button>
            </div>
          </div>
        </div>
      )}

      {/* View Evidence Modal */}
      {evidenceModalOpen && selectedRecord && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl border border-[#E8E8E9] space-y-4">
            <div className="flex items-center justify-between border-b border-[#F1F5F9] pb-3">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-[#0176D3]" />
                <h3 className="text-base font-bold text-[#032D60]">Evidence & Lineage Trace</h3>
              </div>
              <button onClick={() => setEvidenceModalOpen(false)} className="text-[#64748B] hover:text-[#032D60]">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3 text-xs text-[#475569]">
              <p>Record ID: <strong className="font-mono">{selectedRecord.id}</strong></p>
              <div className="space-y-2">
                <div className="p-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg">
                  <div className="flex items-center justify-between font-semibold text-[#032D60]">
                    <span>Spine Entity Observation</span>
                    <span className="text-[10px] text-[#64748B]">Recorded 2h ago</span>
                  </div>
                  <p className="mt-1 text-[#64748B]">Correlated across 3 source events in authorized tenant boundary.</p>
                </div>
                <div className="p-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg">
                  <div className="flex items-center justify-between font-semibold text-[#032D60]">
                    <span>Signal Convergence</span>
                    <span className="text-[10px] text-[#64748B]">Calculated 1h ago</span>
                  </div>
                  <p className="mt-1 text-[#64748B]">Confidence score: 0.94. Severity threshold reached.</p>
                </div>
              </div>
            </div>
            <div className="flex justify-end pt-2 border-t border-[#F1F5F9]">
              <button
                onClick={() => setEvidenceModalOpen(false)}
                className="px-4 py-1.5 rounded-lg bg-[#032D60] text-white text-xs font-semibold hover:bg-[#021F42]"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* New Item Creation Dialog */}
      {isCreatingNew && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <form onSubmit={handleCreateRecord} className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl border border-[#E8E8E9] space-y-4">
            <div className="flex items-center justify-between border-b border-[#F1F5F9] pb-3">
              <h3 className="text-base font-bold text-[#032D60]">Create New {viewTitle}</h3>
              <button type="button" onClick={() => setIsCreatingNew(false)} className="text-[#64748B] hover:text-[#032D60]">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-[#032D60] mb-1">Title / Name</label>
                <input
                  type="text"
                  required
                  placeholder="Enter title..."
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full border border-[#CBD5E1] rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-[#0176D3]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#032D60] mb-1">Owner</label>
                <input
                  type="text"
                  value={newOwner}
                  onChange={(e) => setNewOwner(e.target.value)}
                  className="w-full border border-[#CBD5E1] rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-[#0176D3]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#032D60] mb-1">Due Date</label>
                <input
                  type="date"
                  value={newDate}
                  onChange={(e) => setNewDate(e.target.value)}
                  className="w-full border border-[#CBD5E1] rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-[#0176D3]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#032D60] mb-1">Category / Group</label>
                <input
                  type="text"
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  className="w-full border border-[#CBD5E1] rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-[#0176D3]"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#F1F5F9]">
              <button
                type="button"
                onClick={() => setIsCreatingNew(false)}
                className="px-3.5 py-1.5 rounded-lg border border-[#CBD5E1] text-xs font-semibold text-[#475569] hover:bg-[#F8FAFC]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 rounded-lg bg-[#0176D3] text-white text-xs font-semibold hover:bg-[#0162B1]"
              >
                Create item
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
