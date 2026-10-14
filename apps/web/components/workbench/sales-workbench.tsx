"use client";

/**
 * Sales Workbench — L1 commercial & deal-execution surface.
 *
 * Implements the Spine InnovLabs marketing design system tokens
 * (#0176D3, #032D60, #1BA784, #E8E8E9, rounded-xl) and UI Bakery-style
 * editable table, status pills, inline editing, and deal proposal review.
 */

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
  DollarSign,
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
  Tag,
  Target,
  Trash2,
  TrendingUp,
  User,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

export type DealStatus =
  | "Needs your review"
  | "In progress"
  | "Approved"
  | "Blocked"
  | "Executed"
  | "Not started";

export interface DealRecord {
  id: string;
  title: string;
  account: string;
  amount: string;
  status: DealStatus;
  owner: string;
  closeDate: string;
  stage: string;
  summary: string;
  priority: "critical" | "high" | "medium" | "low";
}

const INITIAL_DEALS: DealRecord[] = [
  {
    id: "DEAL-501",
    title: "Global Enterprise Platform Pilot",
    account: "Vertex Financial Holdings",
    amount: "£140,000",
    status: "Needs your review",
    owner: "Nirmal",
    closeDate: "2026-10-31",
    stage: "Proposal Review",
    summary: "Customer Zero commercial expansion into European regulatory jurisdiction. Security review signed off.",
    priority: "critical",
  },
  {
    id: "DEAL-502",
    title: "Automated Continuity & Governance Suite",
    account: "OmniHealth Logistics",
    amount: "£85,000",
    status: "In progress",
    owner: "Sarah J.",
    closeDate: "2026-11-15",
    stage: "Contract Negotiation",
    summary: "HIPAA compliance integration tied to Spine data fabric retention policies.",
    priority: "high",
  },
  {
    id: "DEAL-503",
    title: "Twin Orchestrator Multi-Agent Tier",
    account: "Apex Aerospace Systems",
    amount: "£210,000",
    status: "Approved",
    owner: "Alex K.",
    closeDate: "2026-11-30",
    stage: "Legal Review",
    summary: "Multi-tenant autonomous workflow routing through governed Hermes execution plane.",
    priority: "high",
  },
  {
    id: "DEAL-504",
    title: "Cloud Native Edge Connector Bundle",
    account: "Nordic Telecom Group",
    amount: "£62,000",
    status: "Executed",
    owner: "Nirmal",
    closeDate: "2026-10-08",
    stage: "Closed Won",
    summary: "12 Cloudflare Worker service bindings active in production boundary.",
    priority: "medium",
  },
  {
    id: "DEAL-505",
    title: "Account Intelligence & Risk Signal Add-on",
    account: "Crestview Media Corp",
    amount: "£45,000",
    status: "Not started",
    owner: "Assigned Team",
    closeDate: "2026-12-05",
    stage: "Discovery",
    summary: "Evaluation of churn signal convergence and revenue forecasting modules.",
    priority: "low",
  },
];

const STATUS_OPTIONS: { id: DealStatus; label: string; badgeClass: string }[] = [
  { id: "Needs your review", label: "Needs your review", badgeClass: "bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]" },
  { id: "In progress", label: "In progress", badgeClass: "bg-[#DBEAFE] text-[#1E40AF] border-[#BFDBFE]" },
  { id: "Approved", label: "Approved", badgeClass: "bg-emerald-100 text-emerald-800 border-emerald-200" },
  { id: "Executed", label: "Executed", badgeClass: "bg-blue-100 text-blue-800 border-blue-200" },
  { id: "Blocked", label: "Blocked", badgeClass: "bg-red-100 text-red-800 border-red-200" },
  { id: "Not started", label: "Not started", badgeClass: "bg-[#F3F4F6] text-[#374151] border-[#E5E7EB]" },
];

function getStatusBadge(status: DealStatus) {
  const match = STATUS_OPTIONS.find((s) => s.id === status);
  return match ?? { id: status, label: status, badgeClass: "bg-[#F3F4F6] text-[#374151] border-[#E5E7EB]" };
}

export function SalesWorkbench() {
  const outboxStorageKey = "iw_sales_deals_outbox_v1";

  const [deals, setDeals] = useState<DealRecord[]>(() => {
    if (typeof window !== "undefined") {
      try {
        const cached = localStorage.getItem(outboxStorageKey);
        if (cached) {
          const parsed = JSON.parse(cached);
          if (Array.isArray(parsed) && parsed.length > 0) return parsed;
        }
      } catch {
        // ignore
      }
    }
    return INITIAL_DEALS;
  });

  const [selectedId, setSelectedId] = useState<string>("DEAL-501");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<DealStatus | null>(null);
  const [isEditingHero, setIsEditingHero] = useState(false);
  const [isCreatingNew, setIsCreatingNew] = useState(false);
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [evidenceModalOpen, setEvidenceModalOpen] = useState(false);

  // New Deal State
  const [newTitle, setNewTitle] = useState("");
  const [newAccount, setNewAccount] = useState("");
  const [newAmount, setNewAmount] = useState("£50,000");
  const [newOwner, setNewOwner] = useState("Nirmal");
  const [newDate, setNewDate] = useState("2026-11-20");

  const saveDeals = (next: DealRecord[]) => {
    setDeals(next);
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem(outboxStorageKey, JSON.stringify(next));
      } catch {
        // ignore
      }
    }
  };

  const handleUpdateStatus = (id: string, nextStatus: DealStatus) => {
    const next = deals.map((d) => (d.id === id ? { ...d, status: nextStatus } : d));
    saveDeals(next);
  };

  const handleDeleteDeal = (id: string) => {
    const next = deals.filter((d) => d.id !== id);
    saveDeals(next);
    if (selectedId === id && next.length > 0) {
      setSelectedId(next[0].id);
    }
  };

  const handleCreateDeal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newAccount.trim()) return;

    const newDeal: DealRecord = {
      id: `DEAL-${Date.now().toString().slice(-3)}`,
      title: newTitle.trim(),
      account: newAccount.trim(),
      amount: newAmount,
      status: "Needs your review",
      owner: newOwner,
      closeDate: newDate,
      stage: "Qualification",
      summary: `New sales opportunity for ${newAccount.trim()}.`,
      priority: "high",
    };

    const next = [newDeal, ...deals];
    saveDeals(next);
    setSelectedId(newDeal.id);
    setIsCreatingNew(false);
    setNewTitle("");
    setNewAccount("");
  };

  const selectedDeal = useMemo(() => {
    return deals.find((d) => d.id === selectedId) ?? deals[0];
  }, [deals, selectedId]);

  const filteredDeals = useMemo(() => {
    return deals.filter((d) => {
      const matchSearch =
        !search ||
        d.title.toLowerCase().includes(search.toLowerCase()) ||
        d.account.toLowerCase().includes(search.toLowerCase()) ||
        d.owner.toLowerCase().includes(search.toLowerCase()) ||
        d.id.toLowerCase().includes(search.toLowerCase());
      const matchStatus = !statusFilter || d.status === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [deals, search, statusFilter]);

  return (
    <div className="flex h-full flex-col overflow-y-auto bg-[#F3F6F9] text-[#032D60]">
      {/* 1. Header with Breadcrumb & Clock */}
      <div className="sticky top-0 z-20 border-b border-[#E8E8E9] bg-white px-6 py-4 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-[#0176D3] uppercase tracking-wider">
              <span>Work</span>
              <span>/</span>
              <span>Sales & Pipeline</span>
              <span>/</span>
              <span className="text-[#032D60]">Deals & Execution</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-[#032D60] mt-1">Sales Workbench</h1>
            <p className="text-sm text-[#475569] mt-0.5">
              Governed deal progression, pipeline health, and proposal approvals connected to Spine business context.
            </p>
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
              <span>New Opportunity</span>
            </button>
          </div>
        </div>
      </div>

      <div className="p-6 space-y-6 max-w-7xl w-full mx-auto">
        {/* 2. High-Contrast Segmented KPI Pill Bar */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-4 rounded-xl border border-[#0176D3] ring-1 ring-[#0176D3]/20 bg-white shadow-sm flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">Active Pipeline</span>
              <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">+14% MoM</span>
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl font-bold tracking-tight text-[#032D60]">£542,000</span>
              <span className="text-xs text-[#64748B]">5 deals</span>
            </div>
          </div>

          <div className="p-4 rounded-xl border border-[#E8E8E9] bg-white shadow-sm flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">Win Rate</span>
              <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-blue-50 text-[#0176D3]">+4.2%</span>
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl font-bold tracking-tight text-[#032D60]">68.4%</span>
              <span className="text-xs text-[#64748B]">Target: 65%</span>
            </div>
          </div>

          <div className="p-4 rounded-xl border border-[#E8E8E9] bg-white shadow-sm flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">Avg Deal Size</span>
              <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">Healthy</span>
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl font-bold tracking-tight text-[#032D60]">£108,400</span>
              <span className="text-xs text-[#64748B]">Enterprise tier</span>
            </div>
          </div>

          <div className="p-4 rounded-xl border border-[#E8E8E9] bg-white shadow-sm flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">Sales Cycle</span>
              <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">-6 days</span>
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl font-bold tracking-tight text-[#032D60]">22 days</span>
              <span className="text-xs text-[#64748B]">From qualified</span>
            </div>
          </div>
        </div>

        {/* 3. Hero "Needs Attention / Decision" Card */}
        {selectedDeal && (
          <div className="rounded-xl border border-[#E8E8E9] bg-white p-6 shadow-sm">
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 border-b border-[#F1F5F9] pb-4">
              <div className="space-y-1.5 flex-1">
                <div className="flex items-center gap-3 flex-wrap">
                  <span className="text-xs font-bold px-2.5 py-1 rounded-md bg-[#EAF4FF] text-[#0176D3] uppercase tracking-wide">
                    {selectedDeal.stage}
                  </span>
                  <span className="text-xs font-mono text-[#64748B]">{selectedDeal.id}</span>
                  <div className="relative inline-block">
                    <select
                      value={selectedDeal.status}
                      onChange={(e) => handleUpdateStatus(selectedDeal.id, e.target.value as DealStatus)}
                      aria-label="Deal status selector"
                      className={cn(
                        "text-xs font-semibold px-2.5 py-1 rounded-full border cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#0176D3] transition-all",
                        getStatusBadge(selectedDeal.status).badgeClass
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
                      value={selectedDeal.title}
                      onChange={(e) => {
                        const val = e.target.value;
                        setDeals(deals.map((d) => (d.id === selectedDeal.id ? { ...d, title: val } : d)));
                      }}
                      className="w-full text-lg font-bold border border-[#0176D3] rounded-lg px-3 py-1.5 focus:outline-none"
                    />
                    <textarea
                      value={selectedDeal.summary}
                      onChange={(e) => {
                        const val = e.target.value;
                        setDeals(deals.map((d) => (d.id === selectedDeal.id ? { ...d, summary: val } : d)));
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
                    <h2 className="text-lg font-bold text-[#032D60] pt-1">{selectedDeal.title}</h2>
                    <p className="text-sm text-[#475569]">{selectedDeal.summary}</p>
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
                  <Briefcase className="w-3.5 h-3.5 text-[#0176D3]" />
                  <span>Account: <strong className="text-[#032D60]">{selectedDeal.account}</strong></span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5 text-[#1BA784]" />
                  <span>Deal Size: <strong className="text-[#032D60]">{selectedDeal.amount}</strong></span>
                </div>
                <div className="flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-[#0176D3]" />
                  <span>Owner: <strong className="text-[#032D60]">{selectedDeal.owner}</strong></span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[#0176D3]" />
                  <span>Target Close: <strong className="text-[#032D60]">{selectedDeal.closeDate}</strong></span>
                </div>
              </div>

              <button
                onClick={() => handleUpdateStatus(selectedDeal.id, "Approved")}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#1BA784] hover:bg-[#168a6d] text-white font-medium px-3.5 py-1.5 transition-colors"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Approve & Move Next</span>
              </button>
            </div>
          </div>
        )}

        {/* 4. UI Bakery Interactive Table */}
        <div className="rounded-xl border border-[#E8E8E9] bg-white shadow-sm overflow-hidden">
          <div className="p-4 border-b border-[#E8E8E9] flex flex-col sm:flex-row items-center justify-between gap-3 bg-[#FAFAFA]">
            <div className="relative w-full sm:w-72">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
              <input
                type="search"
                placeholder="Search deals, accounts, owners..."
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
                All ({deals.length})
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

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-[#032D60]">
              <thead className="bg-[#F8FAFC] border-b border-[#E8E8E9] text-[#64748B] uppercase font-semibold tracking-wider">
                <tr>
                  <th className="py-3 px-4 w-24">Deal ID</th>
                  <th className="py-3 px-4">Opportunity & Account</th>
                  <th className="py-3 px-4 w-44">Status (Editable)</th>
                  <th className="py-3 px-4 w-32">Amount</th>
                  <th className="py-3 px-4 w-36">Owner</th>
                  <th className="py-3 px-4 w-32">Close Date</th>
                  <th className="py-3 px-4 w-20 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9]">
                {filteredDeals.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-[#64748B]">
                      No deals found matching your search.
                    </td>
                  </tr>
                ) : (
                  filteredDeals.map((deal) => (
                    <tr
                      key={deal.id}
                      onClick={() => setSelectedId(deal.id)}
                      className={cn(
                        "hover:bg-[#F8FAFC] transition-colors cursor-pointer",
                        selectedId === deal.id ? "bg-[#EAF4FF]/40 font-medium" : ""
                      )}
                    >
                      <td className="py-3 px-4 font-mono text-[#64748B]">{deal.id}</td>
                      <td className="py-3 px-4">
                        <div className="font-semibold text-[#032D60]">{deal.title}</div>
                        <div className="text-[11px] text-[#64748B]">{deal.account} · {deal.stage}</div>
                      </td>
                      <td className="py-3 px-4" onClick={(e) => e.stopPropagation()}>
                        <select
                          value={deal.status}
                          onChange={(e) => handleUpdateStatus(deal.id, e.target.value as DealStatus)}
                          aria-label={`Status for ${deal.title}`}
                          className={cn(
                            "text-xs font-semibold px-2.5 py-1 rounded-full border cursor-pointer focus:outline-none focus:ring-1 focus:ring-[#0176D3] transition-all",
                            getStatusBadge(deal.status).badgeClass
                          )}
                        >
                          {STATUS_OPTIONS.map((opt) => (
                            <option key={opt.id} value={opt.id}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="py-3 px-4 font-semibold text-[#1BA784]">{deal.amount}</td>
                      <td className="py-3 px-4 text-[#475569]">{deal.owner}</td>
                      <td className="py-3 px-4 text-[#64748B]">{deal.closeDate}</td>
                      <td className="py-3 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                        <button
                          onClick={() => handleDeleteDeal(deal.id)}
                          title="Delete opportunity"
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
            <span>Showing {filteredDeals.length} of {deals.length} opportunities</span>
            <span className="font-mono text-[11px]">Sales outbox active</span>
          </div>
        </div>
      </div>

      {/* Review Plan Modal */}
      {reviewModalOpen && selectedDeal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl border border-[#E8E8E9] space-y-4">
            <div className="flex items-center justify-between border-b border-[#F1F5F9] pb-3">
              <div className="flex items-center gap-2">
                <FileCheck className="w-5 h-5 text-[#0176D3]" />
                <h3 className="text-base font-bold text-[#032D60]">Commercial Plan Review</h3>
              </div>
              <button onClick={() => setReviewModalOpen(false)} className="text-[#64748B] hover:text-[#032D60]">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3 text-xs text-[#475569]">
              <p>
                <strong>Deal:</strong> {selectedDeal.title} ({selectedDeal.id})
              </p>
              <div className="rounded-lg bg-[#F8FAFC] p-3 border border-[#E2E8F0] space-y-1">
                <p className="font-semibold text-[#032D60]">Executive Summary:</p>
                <p>{selectedDeal.summary}</p>
              </div>
              <div className="space-y-2">
                <p className="font-semibold text-[#032D60]">Verification Checkpoints:</p>
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-[#1BA784]" />
                  <span>Account anchor confirmed in Neon Postgres spine.account</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-[#1BA784]" />
                  <span>Pricing terms conform to standard enterprise revenue schedule</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-[#1BA784]" />
                  <span>Stakeholder continuity recorded in Twin interaction history</span>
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
                  handleUpdateStatus(selectedDeal.id, "Approved");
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
      {evidenceModalOpen && selectedDeal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl border border-[#E8E8E9] space-y-4">
            <div className="flex items-center justify-between border-b border-[#F1F5F9] pb-3">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-[#0176D3]" />
                <h3 className="text-base font-bold text-[#032D60]">Deal Evidence & Source Lineage</h3>
              </div>
              <button onClick={() => setEvidenceModalOpen(false)} className="text-[#64748B] hover:text-[#032D60]">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3 text-xs text-[#475569]">
              <p>Deal Anchor: <strong className="font-mono">{selectedDeal.id}</strong></p>
              <div className="p-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg space-y-1">
                <div className="flex items-center justify-between font-semibold text-[#032D60]">
                  <span>CRM Source Synchronization</span>
                  <span className="text-[10px] text-[#64748B]">Synced 1h ago</span>
                </div>
                <p className="text-[#64748B]">Opportunity record matched across Salesforce bridge key and billing account.</p>
              </div>
              <div className="p-3 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg space-y-1">
                <div className="flex items-center justify-between font-semibold text-[#032D60]">
                  <span>Contract Signature Hash</span>
                  <span className="text-[10px] text-[#64748B]">Recorded</span>
                </div>
                <p className="text-[#64748B]">SHA-256 verified against DocuSign / PDF capability attachment.</p>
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

      {/* New Opportunity Modal */}
      {isCreatingNew && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <form onSubmit={handleCreateDeal} className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl border border-[#E8E8E9] space-y-4">
            <div className="flex items-center justify-between border-b border-[#F1F5F9] pb-3">
              <h3 className="text-base font-bold text-[#032D60]">Create New Opportunity</h3>
              <button type="button" onClick={() => setIsCreatingNew(false)} className="text-[#64748B] hover:text-[#032D60]">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-[#032D60] mb-1">Opportunity Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Enterprise Expansion Pilot"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full border border-[#CBD5E1] rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-[#0176D3]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#032D60] mb-1">Account Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Horizon Global Systems"
                  value={newAccount}
                  onChange={(e) => setNewAccount(e.target.value)}
                  className="w-full border border-[#CBD5E1] rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-[#0176D3]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#032D60] mb-1">Estimated Value</label>
                <input
                  type="text"
                  value={newAmount}
                  onChange={(e) => setNewAmount(e.target.value)}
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
                <label className="block font-semibold text-[#032D60] mb-1">Target Close Date</label>
                <input
                  type="date"
                  value={newDate}
                  onChange={(e) => setNewDate(e.target.value)}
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
                Create opportunity
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
export default SalesWorkbench;
