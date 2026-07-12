"use client";

import React, { useState, useMemo } from "react";
import {
  Check,
  X,
  Clock,
  Shield,
  Brain,
  AlertTriangle,
  ChevronDown,
  Filter,
  RefreshCw,
  User,
  Building2,
  Mail,
  Tag,
  FileText,
  Headphones,
  Zap,
  CheckCircle2,
  XCircle,
  Search,
  BarChart3,
  MoreHorizontal,
  Eye,
  MessageSquare,
  Calendar,
  ArrowUpRight,
  Minus,
  Layers,
} from "lucide-react";

// ────────────────────────────────────────────────────────────────
// Inline helpers (no @/lib/anything)
// ────────────────────────────────────────────────────────────────

type ApprovalStatus = "pending" | "approved" | "rejected";

type EntityType = "contact" | "company" | "deal" | "ticket" | "content" | "campaign";

type ApprovalRequest = {
  id: string;
  title: string;
  description: string;
  entityType: EntityType;
  entityName: string;
  status: ApprovalStatus;
  confidence: number; // 0-100
  aiProposedValue: string;
  currentValue: string;
  crossToolData: {
    source: string;
    icon: React.ReactNode;
    snippet: string;
  }[];
  requestedAt: string;
  requestedBy: string;
  priority: "low" | "medium" | "high" | "critical";
  aiReasoning: string;
  tags: string[];
};

function cn(...classes: Array<string | false | undefined | null>) {
  return classes.filter(Boolean).join(" ");
}

function formatDate(iso: string) {
  const d = new Date(iso);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
}

function confidenceDotColor(score: number) {
  if (score >= 85) return "bg-[#10B981]";
  if (score >= 65) return "bg-[#F59E0B]";
  return "bg-[#EF4444]";
}

function confidenceLabel(score: number) {
  if (score >= 85) return "High";
  if (score >= 65) return "Medium";
  return "Low";
}

function priorityBadge(priority: ApprovalRequest["priority"]) {
  switch (priority) {
    case "critical":
      return { label: "Critical", classes: "bg-[#FEF2F2] text-[#EF4444] border-[#FECACA]" };
    case "high":
      return { label: "High", classes: "bg-[#FFFBEB] text-[#F59E0B] border-[#FEF3C7]" };
    case "medium":
      return { label: "Medium", classes: "bg-[#EFF6FF] text-[#2563EB] border-[#BFDBFE]" };
    case "low":
      return { label: "Low", classes: "bg-[#F9FAFB] text-[#6B7280] border-[#E5E7EB]" };
  }
}

function entityIcon(type: EntityType) {
  switch (type) {
    case "contact":
      return <User className="w-4 h-4" />;
    case "company":
      return <Building2 className="w-4 h-4" />;
    case "deal":
      return <Tag className="w-4 h-4" />;
    case "ticket":
      return <Headphones className="w-4 h-4" />;
    case "content":
      return <FileText className="w-4 h-4" />;
    case "campaign":
      return <Zap className="w-4 h-4" />;
  }
}

function entityTypeLabel(type: EntityType) {
  switch (type) {
    case "contact":
      return "Contact";
    case "company":
      return "Company";
    case "deal":
      return "Deal";
    case "ticket":
      return "Support Ticket";
    case "content":
      return "Content";
    case "campaign":
      return "Campaign";
  }
}

// ────────────────────────────────────────────────────────────────
// Mock Data
// ────────────────────────────────────────────────────────────────

const MOCK_APPROVALS: ApprovalRequest[] = [
  {
    id: "apr-001",
    title: "Merge duplicate contact records",
    description: "AI detected 2 contact records for Sarah Chen across HubSpot and Salesforce. Propose merging into a single master record.",
    entityType: "contact",
    entityName: "Sarah Chen",
    status: "pending",
    confidence: 92,
    aiProposedValue: "Single merged contact with unified activity history",
    currentValue: "2 duplicate contacts (HubSpot ID: 1024, Salesforce ID: 4096)",
    crossToolData: [
      { source: "HubSpot CRM", icon: <Building2 className="w-3 h-3" />, snippet: "Last activity: Demo call on Jun 28, 2025 — Open deal: $24K" },
      { source: "Salesforce", icon: <Tag className="w-3 h-3" />, snippet: "Account owner: Alex Rivera — Stage: Proposal — Close date: Jul 15" },
      { source: "Email", icon: <Mail className="w-3 h-3" />, snippet: "3 threads in last 7 days: pricing negotiation, implementation timeline" },
      { source: "Support", icon: <Headphones className="w-3 h-3" />, snippet: "Ticket #4821: API integration question — resolved Jun 25" },
    ],
    requestedAt: "2025-07-04T10:30:00Z",
    requestedBy: "AI Merge Engine",
    priority: "high",
    aiReasoning: "Email signatures match, phone numbers identical, overlapping deal history. 92% match confidence based on 14 shared attributes.",
    tags: ["merge", "deduplication", "crm"],
  },
  {
    id: "apr-002",
    title: "Auto-classify support ticket priority",
    description: "Ticket language sentiment detected urgency. AI recommends escalating from Low to High priority.",
    entityType: "ticket",
    entityName: "Ticket #4829 — Production outage report",
    status: "pending",
    confidence: 78,
    aiProposedValue: "Priority: High — Escalate to L2 engineering",
    currentValue: "Priority: Low — Assigned to general queue",
    crossToolData: [
      { source: "Zendesk", icon: <Headphones className="w-3 h-3" />, snippet: "Created: Jul 4, 09:15 — 'Our checkout API is returning 503s since 8am'" },
      { source: "PagerDuty", icon: <AlertTriangle className="w-3 h-3" />, snippet: "Incident #PD-2025-07-04-001: Fired at 08:03, resolved at 08:47" },
      { source: "Slack", icon: <MessageSquare className="w-3 h-3" />, snippet: "#incidents: Engineering acknowledged fix deployed at 08:52" },
    ],
    requestedAt: "2025-07-04T09:45:00Z",
    requestedBy: "AI Priority Classifier",
    priority: "critical",
    aiReasoning: "Sentiment analysis flagged urgency words: 'outage', 'down', 'since 8am'. Correlated PagerDuty incident confirms severity. Related Slack thread shows active response.",
    tags: ["classification", "escalation", "support"],
  },
  {
    id: "apr-003",
    title: "Update deal stage based on email signals",
    description: "Email thread indicates verbal agreement. AI suggests moving from 'Proposal' to 'Negotiation'.",
    entityType: "deal",
    entityName: "Acme Corp — Enterprise License",
    status: "pending",
    confidence: 87,
    aiProposedValue: "Stage: Negotiation — 65% probability",
    currentValue: "Stage: Proposal — 40% probability",
    crossToolData: [
      { source: "Gmail", icon: <Mail className="w-3 h-3" />, snippet: "Re: Pricing proposal — 'This looks good, let's discuss contract terms next week'" },
      { source: "Calendar", icon: <Calendar className="w-3 h-3" />, snippet: "Meeting scheduled: Jul 8, 2025 — Contract review with Legal (Acme Corp)" },
      { source: "HubSpot", icon: <Building2 className="w-3 h-3" />, snippet: "Deal value: $156,000 — Last contact: Jun 30, 2025" },
    ],
    requestedAt: "2025-07-04T08:15:00Z",
    requestedBy: "AI Pipeline Intelligence",
    priority: "medium",
    aiReasoning: "Email contains affirmative language ('looks good', 'discuss contract terms'). Calendar event confirms next-step intent. Historical pattern: 87% of deals with similar signal convert to Negotiation within 48h.",
    tags: ["pipeline", "deal-stage", "email-signals"],
  },
  {
    id: "apr-004",
    title: "Draft content personalization for campaign",
    description: "AI generated personalized email variant for Segment C prospects based on firmographic data.",
    entityType: "content",
    entityName: "Q3 Enterprise Outreach — Segment C",
    status: "pending",
    confidence: 74,
    aiProposedValue: "Use AI-drafted personalization with industry-specific pain points",
    currentValue: "Generic template: 'We help companies like yours...'",
    crossToolData: [
      { source: "Clearbit", icon: <Building2 className="w-3 h-3" />, snippet: "Segment C: 500+ employees, Series C+, SaaS vertical, using competitor tools" },
      { source: "Salesforce", icon: <Tag className="w-3 h-3" />, snippet: "Campaign open rate baseline: 18% — Goal: 28% with personalization" },
      { source: "Contentful", icon: <FileText className="w-3 h-3" />, snippet: "Template: enterprise-outreach-v3 — Last updated: Jun 20, 2025" },
    ],
    requestedAt: "2025-07-03T16:00:00Z",
    requestedBy: "AI Content Engine",
    priority: "low",
    aiReasoning: "Firmographic data matches 3 persona dimensions. A/B test history shows personalized variants outperform generic by 34% in this segment. Confidence tempered by limited recent engagement data.",
    tags: ["content", "personalization", "campaign"],
  },
  {
    id: "apr-005",
    title: "Create company record from inbound lead",
    description: "New inbound form submission. AI enriched data and proposes creating a new company record.",
    entityType: "company",
    entityName: "Nexus Dynamics, Inc.",
    status: "approved",
    confidence: 95,
    aiProposedValue: "Create company with enriched firmographics and auto-link to contact",
    currentValue: "No company record exists",
    crossToolData: [
      { source: "Clearbit", icon: <Building2 className="w-3 h-3" />, snippet: "Enriched: 340 employees, Series B, $42M funding, Infrastructure SaaS" },
      { source: "HubSpot", icon: <User className="w-3 h-3" />, snippet: "Contact: Jordan Lee (VP Engineering) — Source: 'Request Demo' form" },
      { source: "LinkedIn", icon: <ArrowUpRight className="w-3 h-3" />, snippet: "2nd-degree connection to 3 existing customers in network" },
    ],
    requestedAt: "2025-07-03T14:20:00Z",
    requestedBy: "AI Ingestion Pipeline",
    priority: "medium",
    aiReasoning: "Domain verified, firmographic enrichment complete, no duplicate detected. High confidence due to direct form submission with work email.",
    tags: ["enrichment", "inbound", "auto-create"],
  },
  {
    id: "apr-006",
    title: "Route lead to SDR based on territory + intent",
    description: "AI detected high intent signals. Proposes routing to specialized enterprise SDR instead of general queue.",
    entityType: "contact",
    entityName: "Maria Gonzalez",
    status: "rejected",
    confidence: 62,
    aiProposedValue: "Assign to Enterprise SDR (West Coast) — 2-hour SLA",
    currentValue: "Assigned to general inbound queue — 24-hour SLA",
    crossToolData: [
      { source: "HubSpot", icon: <Building2 className="w-3 h-3" />, snippet: "Company: 1,200+ employees — Annual revenue: $180M — Territory: West" },
      { source: "G2", icon: <BarChart3 className="w-3 h-3" />, snippet: "Visited pricing page 4 times, downloaded RFP template" },
      { source: "Drift", icon: <MessageSquare className="w-3 h-3" />, snippet: "Chatbot interaction: Asked about enterprise support SLAs" },
    ],
    requestedAt: "2025-07-03T11:10:00Z",
    requestedBy: "AI Routing Engine",
    priority: "high",
    aiReasoning: "Company size qualifies for enterprise tier. Pricing page visits and RFP download indicate high intent. However, 62% confidence because territory data is ambiguous (remote workforce, no HQ address).",
    tags: ["routing", "sdr", "lead-assignment"],
  },
  {
    id: "apr-007",
    title: "Pause campaign segment due to low performance",
    description: "AI detected statistically significant underperformance in Segment D. Proposes pausing to preserve budget.",
    entityType: "campaign",
    entityName: "Q3 Product Launch — Paid Social",
    status: "pending",
    confidence: 89,
    aiProposedValue: "Pause Segment D (healthcare), reallocate budget to Segment A (tech)",
    currentValue: "All segments active — $12K daily spend",
    crossToolData: [
      { source: "Meta Ads", icon: <Zap className="w-3 h-3" />, snippet: "Segment D: CTR 0.4%, CPA $340 (vs. target $80) — 7-day trend: declining" },
      { source: "Google Analytics", icon: <BarChart3 className="w-3 h-3" />, snippet: "Segment D landing page: Bounce rate 78%, Avg. session 12s" },
      { source: "Amplitude", icon: <Layers className="w-3 h-3" />, snippet: "Segment D: 0 signups in 7 days, 3 cart abandons" },
    ],
    requestedAt: "2025-07-02T09:00:00Z",
    requestedBy: "AI Campaign Optimizer",
    priority: "medium",
    aiReasoning: "Segment D CPA is 4.25x target with 7-day negative trend. A/B creative test completed with no winner. Statistical significance: p<0.01. Reallocation to Segment A (CTR 2.1%, CPA $65) expected to improve ROAS by 31%.",
    tags: ["campaign", "optimization", "budget"],
  },
  {
    id: "apr-008",
    title: "Sync deal close date with calendar commitment",
    description: "AI detected a calendar event for contract signing that differs from the deal close date by 11 days.",
    entityType: "deal",
    entityName: "GlobalTech — Annual Renewal",
    status: "approved",
    confidence: 97,
    aiProposedValue: "Close date: Jul 15, 2025 (matches calendar commitment)",
    currentValue: "Close date: Jul 26, 2025",
    crossToolData: [
      { source: "Google Calendar", icon: <Calendar className="w-3 h-3" />, snippet: "Jul 15, 10:00 AM: 'GlobalTech contract signing — Legal + Procurement'" },
      { source: "Gmail", icon: <Mail className="w-3 h-3" />, snippet: "Thread: 'Confirming July 15th for contract execution' — sent by GlobalTech CFO" },
      { source: "Salesforce", icon: <Tag className="w-3 h-3" />, snippet: "Deal: $420,000 ARR — Stage: Contracting — Forecast: Commit" },
    ],
    requestedAt: "2025-07-01T16:45:00Z",
    requestedBy: "AI Data Sync Monitor",
    priority: "low",
    aiReasoning: "Calendar event and email thread explicitly confirm July 15th. Salesforce close date is stale (last updated June 10). 97% confidence — near-certain mismatch.",
    tags: ["sync", "data-quality", "forecast"],
  },
];

// ────────────────────────────────────────────────────────────────
// Component
// ────────────────────────────────────────────────────────────────

export default function GovernanceApprovalsPage() {
  const [statusFilter, setStatusFilter] = useState<ApprovalStatus | "all">("all");
  const [entityFilter, setEntityFilter] = useState<EntityType | "all">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [requests, setRequests] = useState<ApprovalRequest[]>(MOCK_APPROVALS);
  const [showReasoningId, setShowReasoningId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return requests
      .filter((r) => (statusFilter === "all" ? true : r.status === statusFilter))
      .filter((r) => (entityFilter === "all" ? true : r.entityType === entityFilter))
      .filter((r) => {
        if (!searchQuery) return true;
        const q = searchQuery.toLowerCase();
        return (
          r.title.toLowerCase().includes(q) ||
          r.entityName.toLowerCase().includes(q) ||
          r.tags.some((t) => t.toLowerCase().includes(q))
        );
      })
      .sort((a, b) => {
        // Sort: pending first, then by priority, then by date
        const statusOrder = { pending: 0, approved: 1, rejected: 2 };
        const priorityOrder = { critical: 0, high: 1, medium: 2, low: 3 };
        if (statusOrder[a.status] !== statusOrder[b.status]) {
          return statusOrder[a.status] - statusOrder[b.status];
        }
        if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {
          return priorityOrder[a.priority] - priorityOrder[b.priority];
        }
        return new Date(b.requestedAt).getTime() - new Date(a.requestedAt).getTime();
      });
  }, [requests, statusFilter, entityFilter, searchQuery]);

  const stats = useMemo(() => {
    const pending = requests.filter((r) => r.status === "pending");
    const approvedToday = requests.filter(
      (r) => r.status === "approved" && new Date(r.requestedAt).toDateString() === new Date().toDateString()
    );
    const rejectedToday = requests.filter(
      (r) => r.status === "rejected" && new Date(r.requestedAt).toDateString() === new Date().toDateString()
    );
    const avgConfidence = pending.length
      ? Math.round(pending.reduce((s, r) => s + r.confidence, 0) / pending.length)
      : 0;
    return {
      pending: pending.length,
      avgConfidence,
      approvedToday: approvedToday.length,
      rejectedToday: rejectedToday.length,
    };
  }, [requests]);

  function handleApprove(id: string) {
    setRequests((prev) => prev.map((r) => (r.id === id ? { ...r, status: "approved" } : r)));
    setSelectedId(null);
  }

  function handleReject(id: string) {
    setRequests((prev) => prev.map((r) => (r.id === id ? { ...r, status: "rejected" } : r)));
    setSelectedId(null);
  }

  function handleReset() {
    setRequests(MOCK_APPROVALS);
    setStatusFilter("all");
    setEntityFilter("all");
    setSearchQuery("");
    setSelectedId(null);
  }

  return (
    <div className="min-h-[calc(100vh-56px)] bg-[#F8F9FA]">
      {/* Page Header */}
      <div className="px-6 pt-6 pb-4">
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#EFF6FF] border border-[#BFDBFE] flex items-center justify-center">
              <Shield className="w-5 h-5 text-[#2563EB]" />
            </div>
            <div>
              <h1 className="text-[18px] font-semibold text-[#1F2937] leading-tight">Governance & Approvals</h1>
              <p className="text-[13px] text-[#6B7280] mt-0.5">
                Human-in-the-loop review for AI proposals, data merges, and automated actions
              </p>
            </div>
          </div>
          <button
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#6B7280] hover:text-[#1F2937] px-3 py-1.5 rounded-md hover:bg-[#F3F4F6] transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Reset
          </button>
        </div>
      </div>

      {/* Stats Bar */}
      <div className="px-6 mb-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-xl border border-[#E5E7EB] shadow-[0_1px_3px_rgba(0,0,0,0.04)] p-5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[12px] font-medium text-[#6B7280] uppercase tracking-wide">Pending</span>
              <Clock className="w-4 h-4 text-[#9CA3AF]" />
            </div>
            <div className="text-[28px] font-bold text-[#1F2937] leading-none">{stats.pending}</div>
            <div className="text-[12px] text-[#6B7280] mt-1.5">awaiting human review</div>
          </div>

          <div className="bg-white rounded-xl border border-[#E5E7EB] shadow-[0_1px_3px_rgba(0,0,0,0.04)] p-5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[12px] font-medium text-[#6B7280] uppercase tracking-wide">Avg Confidence</span>
              <Brain className="w-4 h-4 text-[#9CA3AF]" />
            </div>
            <div className="text-[28px] font-bold text-[#1F2937] leading-none">{stats.avgConfidence}%</div>
            <div className="text-[12px] text-[#6B7280] mt-1.5">across pending proposals</div>
          </div>

          <div className="bg-white rounded-xl border border-[#E5E7EB] shadow-[0_1px_3px_rgba(0,0,0,0.04)] p-5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[12px] font-medium text-[#6B7280] uppercase tracking-wide">Approved Today</span>
              <CheckCircle2 className="w-4 h-4 text-[#10B981]" />
            </div>
            <div className="text-[28px] font-bold text-[#10B981] leading-none">{stats.approvedToday}</div>
            <div className="text-[12px] text-[#6B7280] mt-1.5">actions executed</div>
          </div>

          <div className="bg-white rounded-xl border border-[#E5E7EB] shadow-[0_1px_3px_rgba(0,0,0,0.04)] p-5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[12px] font-medium text-[#6B7280] uppercase tracking-wide">Rejected Today</span>
              <XCircle className="w-4 h-4 text-[#EF4444]" />
            </div>
            <div className="text-[28px] font-bold text-[#EF4444] leading-none">{stats.rejectedToday}</div>
            <div className="text-[12px] text-[#6B7280] mt-1.5">actions blocked</div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="px-6 mb-4">
        <div className="bg-white rounded-xl border border-[#E5E7EB] shadow-[0_1px_3px_rgba(0,0,0,0.04)] p-4">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            {/* Search */}
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9CA3AF]" />
              <input
                type="text"
                placeholder="Search approvals, entities, tags..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full h-9 pl-9 pr-3 text-[13px] bg-[#F9FAFB] border border-[#E5E7EB] rounded-md text-[#1F2937] placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/10 transition-all"
              />
            </div>

            {/* Status Filter */}
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-[#9CA3AF]" />
              <div className="flex items-center gap-1">
                {(["all", "pending", "approved", "rejected"] as const).map((s) => (
                  <button
                    key={s}
                    onClick={() => setStatusFilter(s)}
                    className={cn(
                      "px-3 py-1.5 text-[12px] font-medium rounded-md border transition-all",
                      statusFilter === s
                        ? "bg-[#1F2937] text-white border-[#1F2937]"
                        : "bg-white text-[#6B7280] border-[#E5E7EB] hover:border-[#D1D5DB] hover:text-[#374151]"
                    )}
                  >
                    {s === "all" ? "All" : s.charAt(0).toUpperCase() + s.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            {/* Entity Type Filter */}
            <div className="flex items-center gap-1">
              <span className="text-[12px] text-[#9CA3AF] mr-1">Entity:</span>
              <select
                value={entityFilter}
                onChange={(e) => setEntityFilter(e.target.value as EntityType | "all")}
                className="h-9 px-3 text-[12px] font-medium bg-white border border-[#E5E7EB] rounded-md text-[#1F2937] focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/10 transition-all appearance-none pr-8 cursor-pointer"
                style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%239CA3AF' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E")`, backgroundRepeat: "no-repeat", backgroundPosition: "right 8px center" }}
              >
                <option value="all">All types</option>
                <option value="contact">Contact</option>
                <option value="company">Company</option>
                <option value="deal">Deal</option>
                <option value="ticket">Ticket</option>
                <option value="content">Content</option>
                <option value="campaign">Campaign</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Approval List */}
      <div className="px-6 pb-10">
        <div className="space-y-4">
          {filtered.length === 0 ? (
            <div className="bg-white rounded-xl border border-[#E5E7EB] shadow-[0_1px_3px_rgba(0,0,0,0.04)] p-12 text-center">
              <div className="w-12 h-12 rounded-full bg-[#F3F4F6] flex items-center justify-center mx-auto mb-3">
                <Shield className="w-6 h-6 text-[#9CA3AF]" />
              </div>
              <h3 className="text-[15px] font-medium text-[#1F2937] mb-1">No approvals match your filters</h3>
              <p className="text-[13px] text-[#6B7280]">Try adjusting your search or filter criteria.</p>
            </div>
          ) : (
            filtered.map((req) => {
              const isExpanded = selectedId === req.id;
              const priorityInfo = priorityBadge(req.priority);
              const statusClasses = {
                pending: "bg-[#FFFBEB] text-[#F59E0B] border-[#FEF3C7]",
                approved: "bg-[#F0FDF4] text-[#10B981] border-[#BBF7D0]",
                rejected: "bg-[#FEF2F2] text-[#EF4444] border-[#FECACA]",
              };

              return (
                <div
                  key={req.id}
                  className={cn(
                    "bg-white rounded-xl border shadow-[0_1px_3px_rgba(0,0,0,0.04)] transition-all",
                    isExpanded ? "border-[#2563EB] ring-1 ring-[#2563EB]/10" : "border-[#E5E7EB] hover:border-[#D1D5DB]"
                  )}
                >
                  {/* Card Header */}
                  <div className="p-5">
                    <div className="flex items-start gap-4">
                      {/* Entity Icon */}
                      <div className="w-9 h-9 rounded-lg bg-[#F9FAFB] border border-[#E5E7EB] flex items-center justify-center text-[#6B7280] shrink-0">
                        {entityIcon(req.entityType)}
                      </div>

                      {/* Title & Meta */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap mb-1">
                          <h3 className="text-[14px] font-semibold text-[#1F2937] truncate">{req.title}</h3>
                          <span className={cn("inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full border", statusClasses[req.status])}>
                            {req.status === "pending" && <Clock className="w-3 h-3" />}
                            {req.status === "approved" && <Check className="w-3 h-3" />}
                            {req.status === "rejected" && <X className="w-3 h-3" />}
                            {req.status.charAt(0).toUpperCase() + req.status.slice(1)}
                          </span>
                          <span className={cn("text-[11px] font-medium px-2 py-0.5 rounded-full border", priorityInfo.classes)}>
                            {priorityInfo.label}
                          </span>
                        </div>

                        <div className="flex items-center gap-3 text-[12px] text-[#6B7280] mb-2">
                          <span className="flex items-center gap-1">
                            {entityIcon(req.entityType)}
                            {entityTypeLabel(req.entityType)}: <span className="font-medium text-[#374151]">{req.entityName}</span>
                          </span>
                          <span className="text-[#E5E7EB]">|</span>
                          <span>{formatDate(req.requestedAt)}</span>
                          <span className="text-[#E5E7EB]">|</span>
                          <span className="flex items-center gap-1">
                            <Brain className="w-3 h-3" />
                            {req.requestedBy}
                          </span>
                        </div>

                        <p className="text-[13px] text-[#6B7280] leading-relaxed">{req.description}</p>

                        {/* Tags */}
                        <div className="flex items-center gap-1.5 mt-2">
                          {req.tags.map((tag) => (
                            <span key={tag} className="text-[11px] font-medium text-[#6B7280] bg-[#F9FAFB] border border-[#E5E7EB] px-2 py-0.5 rounded-full">
                              #{tag}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Right Side: Confidence + Actions */}
                      <div className="flex flex-col items-end gap-3 shrink-0">
                        {/* Confidence Score */}
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] text-[#6B7280] font-medium">AI Confidence</span>
                          <span className={cn("w-2 h-2 rounded-full", confidenceDotColor(req.confidence))} />
                          <span className={cn("text-[13px] font-bold", req.confidence >= 85 ? "text-[#10B981]" : req.confidence >= 65 ? "text-[#F59E0B]" : "text-[#EF4444]")}>
                            {req.confidence}%
                          </span>
                          <span className="text-[11px] text-[#9CA3AF]">({confidenceLabel(req.confidence)})</span>
                        </div>

                        {/* Action Buttons */}
                        {req.status === "pending" ? (
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => handleReject(req.id)}
                              className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#EF4444] hover:text-white hover:bg-[#EF4444] px-3 py-1.5 rounded-md border border-[#EF4444] hover:border-[#EF4444] transition-all"
                            >
                              <X className="w-3.5 h-3.5" />
                              Reject
                            </button>
                            <button
                              onClick={() => handleApprove(req.id)}
                              className="inline-flex items-center gap-1.5 text-[13px] font-medium text-white bg-[#2563EB] hover:bg-[#1D4ED8] px-3 py-1.5 rounded-md transition-all shadow-sm"
                            >
                              <Check className="w-3.5 h-3.5" />
                              Approve
                            </button>
                          </div>
                        ) : (
                          <span className={cn("text-[12px] font-medium", req.status === "approved" ? "text-[#10B981]" : "text-[#EF4444]")}>
                            {req.status === "approved" ? "Approved and executed" : "Rejected by user"}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Change Summary */}
                    <div className="mt-4 bg-[#F9FAFB] rounded-lg border border-[#E5E7EB] p-3">
                      <div className="flex items-center gap-6 text-[13px]">
                        <div className="flex items-center gap-2">
                          <span className="text-[#6B7280]">Current:</span>
                          <span className="font-medium text-[#1F2937]">{req.currentValue}</span>
                        </div>
                        <ArrowUpRight className="w-4 h-4 text-[#9CA3AF]" />
                        <div className="flex items-center gap-2">
                          <span className="text-[#6B7280]">Proposed:</span>
                          <span className="font-medium text-[#2563EB]">{req.aiProposedValue}</span>
                        </div>
                      </div>
                    </div>

                    {/* Expand/Cross-tool Data */}
                    <div className="mt-3">
                      <button
                        onClick={() => setSelectedId(isExpanded ? null : req.id)}
                        className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#2563EB] hover:text-[#1D4ED8] transition-colors"
                      >
                        <ChevronDown className={cn("w-3.5 h-3.5 transition-transform", isExpanded && "rotate-180")} />
                        {isExpanded ? "Hide cross-tool context" : "Show cross-tool context"}
                      </button>
                    </div>
                  </div>

                  {/* Expanded Cross-Tool Data */}
                  {isExpanded && (
                    <div className="border-t border-[#E5E7EB] px-5 py-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                        {req.crossToolData.map((source, idx) => (
                          <div
                            key={idx}
                            className="bg-[#F9FAFB] rounded-lg border border-[#E5E7EB] p-3 hover:border-[#D1D5DB] transition-colors"
                          >
                            <div className="flex items-center gap-2 mb-1.5">
                              <div className="w-6 h-6 rounded-md bg-white border border-[#E5E7EB] flex items-center justify-center text-[#6B7280]">
                                {source.icon}
                              </div>
                              <span className="text-[11px] font-semibold text-[#374151] uppercase tracking-wide">{source.source}</span>
                            </div>
                            <p className="text-[12px] text-[#6B7280] leading-relaxed">{source.snippet}</p>
                          </div>
                        ))}
                      </div>

                      {/* AI Reasoning */}
                      <div className="mt-4">
                        <button
                          onClick={() => setShowReasoningId(showReasoningId === req.id ? null : req.id)}
                          className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#6B7280] hover:text-[#1F2937] transition-colors"
                        >
                          <Brain className="w-3.5 h-3.5" />
                          <ChevronDown className={cn("w-3 h-3 transition-transform", showReasoningId === req.id && "rotate-180")} />
                          {showReasoningId === req.id ? "Hide AI reasoning" : "View AI reasoning"}
                        </button>
                        {showReasoningId === req.id && (
                          <div className="mt-2 bg-[#EFF6FF] border border-[#BFDBFE] rounded-lg p-3">
                            <p className="text-[13px] text-[#1F2937] leading-relaxed">{req.aiReasoning}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
