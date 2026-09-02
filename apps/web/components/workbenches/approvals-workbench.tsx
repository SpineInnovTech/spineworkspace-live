"use client";

// Approvals Workbench — HITL governance from the Common sidebar.
// Publishing, budget, connector, AI, write-back, customer, deployment, security approvals.
// Part of the governed execution loop: every write crossing a system boundary passes through governance.

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import type { ProjectionDestination } from "@/lib/projections";
import { ProjectionShell } from "@/components/projections/projection-shell";
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCheck,
  ChevronRight,
  Clock,
  Filter,
  Link2,
  MessageSquare,
  RotateCcw,
  Shield,
  Sparkles,
  Timer,
  TrendingUp,
  UserCheck,
  X,
  XCircle,
} from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────

type ApprovalStatus = "pending" | "approved" | "rejected" | "delegated" | "expired";
type ApprovalCategory = "memory" | "budget" | "policy" | "capability" | "deal" | "tier";
type ApprovalRisk = "low" | "medium" | "high" | "critical";

interface ApprovalItem {
  id: string;
  category: ApprovalCategory;
  status: ApprovalStatus;
  title: string;
  subtitle: string;
  proposedBy: string;
  proposedByRole: string;
  proposedAt: string;
  expiresIn: string;
  entity: string;
  entityType: string;

  // The 5-part anatomy
  what: string;
  why: string;
  evidence: string[];
  ifApproved: string[];
  ifRejected: string[];

  risk: ApprovalRisk;
  confidence: number;

  linkedEntities: { id: string; name: string; type: string }[];

  twinReasoning: string;
}

// ─── Mock Data ────────────────────────────────────────────────────────────────

const APPROVALS: ApprovalItem[] = [
  {
    id: "APR-001",
    category: "memory",
    status: "pending",
    title: "Promote interaction pattern to persistent memory",
    subtitle:
      "Twin proposes storing the AE deal-qualification framework as a reusable memory object",
    proposedBy: "Twin Co-worker",
    proposedByRole: "AI Agent · Spine",
    proposedAt: "28 min ago",
    expiresIn: "23h 32m",
    entity: "Memory · Knowledge Base",
    entityType: "memory",
    what: "Store the deal qualification framework used by Marcus Webb (AE) as a persistent memory object. This pattern has been applied to 3 deals this quarter with a 78% win rate.",
    why: "The framework emerged from observed behavior across multiple deal cycles. Encoding it would allow Twin to reapply it automatically to future deal reviews without re-deriving the logic each time.",
    evidence: [
      "Applied in Bravo Industries, Nexus Dynamics, and Pinnacle Group",
      "Win rate: 78% vs 52% company average on deals where it was used",
      "Saves ~2h per deal qualification cycle",
      "Pattern is stable — 3 consistent applications",
    ],
    ifApproved: [
      "Framework stored in Spine knowledge base as 'AE Deal Qualification Pattern v1'",
      "Twin will reference it on all future deal qualification tasks",
      "AE team notified of new shared resource",
    ],
    ifRejected: [
      "Pattern discarded from memory candidates",
      "Twin will not re-derive this pattern until 30-day cooldown expires",
    ],
    risk: "low",
    confidence: 87,
    linkedEntities: [
      { id: "DEA-771", name: "Bravo Industries", type: "Deal" },
      { id: "DEA-644", name: "Nexus Dynamics", type: "Deal" },
      { id: "DEA-667", name: "Pinnacle Group", type: "Deal" },
    ],
    twinReasoning:
      "This pattern was derived from consistent observed behavior across 3 deals with a statistically significant win rate improvement. The risk of encoding this memory is low — it does not override any existing policy and can be revoked at any time. I recommend approval.",
  },
  {
    id: "APR-002",
    category: "budget",
    status: "pending",
    title: "Approve $12,000 sponsorship: SaaStr Annual 2026",
    subtitle: "Marketing team requests conference sponsorship for pipeline generation",
    proposedBy: "Arun Rivera",
    proposedByRole: "Head of Marketing · IntegrateWise",
    proposedAt: "1h 15m ago",
    expiresIn: "6h 45m",
    entity: "Budget · Q4 Marketing",
    entityType: "budget",
    what: "Approve $12,000 sponsorship package at SaaStr Annual 2026 (Feb 25–27). Includes a booth, 5 speaking slots consideration, and 8 attendee passes.",
    why: "SaaStr is the highest-density enterprise SaaS buyer event. Last year's attendance generated 34 qualified leads at an average CPL of $290. The $12k sponsorship is at the base tier with highest ROI historically.",
    evidence: [
      "SaaStr 2025: 34 qualified leads, 4 closed ($420k ARR)",
      "CPL of $290 — vs $680 average for paid digital",
      "3 of 5 AEs confirmed availability to attend",
      "Early bird deadline closes in 6 hours",
    ],
    ifApproved: [
      "Payment processed to SaaStr Events LLC ($12,000)",
      "Marketing calendar updated with event dates",
      "AE travel approvals triggered",
      "Booth design brief started",
    ],
    ifRejected: [
      "Sponsorship opportunity lapses",
      "Marketing team will re-route budget to digital campaigns",
      "Q4 event pipeline will likely decrease by ~$80–120k ARR estimate",
    ],
    risk: "medium",
    confidence: 82,
    linkedEntities: [
      { id: "RPT-441", name: "Q4 Marketing Budget", type: "Budget" },
      { id: "RPT-221", name: "SaaStr 2025 Report", type: "Report" },
    ],
    twinReasoning:
      "Historical data strongly supports this sponsorship. The CPL is significantly below digital averages and the event has produced closed revenue in prior years. The time constraint (early bird deadline) is real — delaying increases cost by ~$4k. I recommend prompt approval.",
  },
  {
    id: "APR-003",
    category: "policy",
    status: "pending",
    title: "Update data retention policy: extend to 24 months",
    subtitle: "Legal team proposes extending default customer data retention from 12 to 24 months",
    proposedBy: "Sofia Patel",
    proposedByRole: "General Counsel · IntegrateWise",
    proposedAt: "3h ago",
    expiresIn: "Awaiting legal review",
    entity: "Policy · Data Governance",
    entityType: "policy",
    what: "Amend the default data retention period for customer interaction records from 12 months to 24 months, with customer opt-out available on request.",
    why: "Three enterprise clients (Acme, Meridian, Pinnacle) have requested longer retention for compliance audit purposes. The current 12-month window causes issues during multi-year contract renewals.",
    evidence: [
      "3 customer requests for extended retention received in Q3",
      "GDPR compliant if opt-out mechanism is available",
      "Retention cost increase: ~$2,400/year on current data volume",
      "Legal review complete — no blocking issues",
    ],
    ifApproved: [
      "Policy document updated and published",
      "All existing customers notified via in-app notice",
      "Storage costs increase by ~$200/month",
      "Opt-out flow added to customer settings",
    ],
    ifRejected: [
      "Current 12-month policy remains",
      "Customer requests handled manually via exceptions",
      "Risk of losing renewal conversations for 3 named accounts",
    ],
    risk: "low",
    confidence: 91,
    linkedEntities: [
      { id: "POL-012", name: "Data Retention Policy v3", type: "Policy" },
      { id: "ACC-441", name: "Acme Corp", type: "Account" },
    ],
    twinReasoning:
      "This policy change is low risk, legally reviewed, and directly supports three high-value customer relationships. The cost impact is minimal. I recommend approval.",
  },
  {
    id: "APR-004",
    category: "capability",
    status: "pending",
    title: "Grant Twin full Spine write access for customer communication",
    subtitle: "Enable Twin to send pre-approved emails and update CRM records autonomously",
    proposedBy: "Twin Co-worker",
    proposedByRole: "AI Agent · Spine",
    proposedAt: "5h ago",
    expiresIn: "48h",
    entity: "Capability · AI Permissions",
    entityType: "capability",
    what: "Upgrade Twin's Spine access from read + propose to read + write (scoped to: email drafts, CRM status fields, task creation). All writes remain logged and reversible.",
    why: "Current flow requires human approval for every individual CRM update and email draft. With write access, Twin could close out routine tasks (mark contacts as contacted, update deal stages) without creating bottlenecks.",
    evidence: [
      "Current: ~14 routine approval requests per day from Twin",
      "Projected time saved: 45min/day on routine CRM hygiene",
      "Write scope is limited — no financial or policy records",
      "Full audit trail maintained; all writes reversible",
    ],
    ifApproved: [
      "Twin write capabilities enabled for scoped fields",
      "All writes logged to Audit trail",
      "Human retains override and revoke at any time",
      "Weekly capability review report generated",
    ],
    ifRejected: [
      "Twin remains in read + propose mode",
      "Routine approval queue continues at current volume",
      "No change to current operational flow",
    ],
    risk: "high",
    confidence: 63,
    linkedEntities: [
      { id: "CAP-009", name: "Twin Write Permissions", type: "Capability" },
      { id: "AUD-001", name: "Audit Trail", type: "System" },
    ],
    twinReasoning:
      "I recognise this request is self-referential — I'm asking for expanded capabilities. I recommend the user review this carefully. The operational benefits are real, but the decision to expand AI autonomy should be made deliberately. Consider approving with a 30-day trial period and weekly review.",
  },
  {
    id: "APR-005",
    category: "tier",
    status: "pending",
    title: "Promote Meridian Financial to Tier 1 support",
    subtitle: "Account health and ARR trajectory meet Tier 1 threshold. Promotion recommended.",
    proposedBy: "Twin Co-worker",
    proposedByRole: "AI Agent · Spine",
    proposedAt: "7h ago",
    expiresIn: "72h",
    entity: "Account · Meridian Financial",
    entityType: "account",
    what: "Change Meridian Financial's support tier from Tier 2 to Tier 1. Entitlements: dedicated CSM, 4-hour SLA, QBRs, and access to Tier 1 product roadmap previews.",
    why: "Meridian's current ARR of $320k combined with the in-progress $95k expansion puts them above the $400k Tier 1 threshold. Their health score of 87 and 3 executive sponsors indicate strong engagement.",
    evidence: [
      "Current ARR: $320k; projected: $415k post-expansion",
      "Health score: 87/100 (Tier 1 threshold: 75)",
      "Executive sponsor count: 3 (required: 2)",
      "Comparable accounts at Tier 1: 2x lower churn rate",
    ],
    ifApproved: [
      "Meridian added to Tier 1 account list",
      "Dedicated CSM assigned within 48 hours",
      "SLA updated to 4-hour response",
      "QBR scheduled for next quarter",
    ],
    ifRejected: [
      "Meridian remains Tier 2 until ARR threshold met post-expansion close",
      "No change to current CSM assignment",
    ],
    risk: "low",
    confidence: 85,
    linkedEntities: [
      { id: "ACC-517", name: "Meridian Financial", type: "Account" },
      { id: "DEA-644", name: "Expansion $95k", type: "Deal" },
    ],
    twinReasoning:
      "This is a clear-cut promotion based on objective criteria. All Tier 1 thresholds are met or will be met within the expansion close. Early tier upgrade strengthens the relationship and increases retention probability by an estimated 22%.",
  },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

const CATEGORY_META: Record<ApprovalCategory, { label: string; color: string }> = {
  memory: { label: "Memory", color: "text-violet-400" },
  budget: { label: "Budget", color: "text-emerald-400" },
  policy: { label: "Policy", color: "text-blue-400" },
  capability: { label: "Capability", color: "text-amber-400" },
  deal: { label: "Deal", color: "text-indigo-400" },
  tier: { label: "Tier Change", color: "text-cyan-400" },
};

const RISK_META: Record<ApprovalRisk, { label: string; className: string }> = {
  low: { label: "Low risk", className: "bg-emerald-500/15 text-emerald-400 border-emerald-500/20" },
  medium: { label: "Medium risk", className: "bg-amber-500/15 text-amber-400 border-amber-500/20" },
  high: { label: "High risk", className: "bg-orange-500/15 text-orange-400 border-orange-500/20" },
  critical: { label: "Critical", className: "bg-red-500/15 text-red-400 border-red-500/20" },
};

const STATUS_META: Record<ApprovalStatus, { label: string; className: string }> = {
  pending: { label: "Pending", className: "bg-amber-500/15 text-amber-400 border-amber-500/20" },
  approved: {
    label: "Approved",
    className: "bg-emerald-500/15 text-emerald-400 border-emerald-500/20",
  },
  rejected: { label: "Rejected", className: "bg-red-500/15 text-red-400 border-red-500/20" },
  delegated: { label: "Delegated", className: "bg-blue-500/15 text-blue-400 border-blue-500/20" },
  expired: { label: "Expired", className: "bg-muted text-muted-foreground border-border" },
};

// ─── Approval Card ────────────────────────────────────────────────────────────

function ApprovalCard({
  item,
  selected,
  onSelect,
  onApprove,
  onReject,
}: {
  item: ApprovalItem;
  selected: boolean;
  onSelect: () => void;
  onApprove: (id: string) => void;
  onReject: (id: string) => void;
}) {
  const catMeta = CATEGORY_META[item.category];
  const riskMeta = RISK_META[item.risk];
  const statusMeta = STATUS_META[item.status];

  return (
    <div
      className={cn(
        "rounded-xl border bg-card transition-all",
        selected
          ? "border-primary/40 shadow-md shadow-primary/5"
          : "border-border hover:border-border/80"
      )}
    >
      {/* Card header */}
      <button onClick={onSelect} className="flex w-full items-start gap-4 p-5 text-left">
        <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-muted">
          <Shield className="h-4.5 w-4.5 text-muted-foreground" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className={cn("text-xs font-semibold", catMeta.color)}>{catMeta.label}</span>
            <Badge variant="outline" className={cn("text-[10px]", statusMeta.className)}>
              {statusMeta.label}
            </Badge>
            <Badge variant="outline" className={cn("text-[10px]", riskMeta.className)}>
              {riskMeta.label}
            </Badge>
          </div>
          <h3 className="mt-1.5 text-sm font-semibold leading-snug text-foreground">
            {item.title}
          </h3>
          <p className="mt-0.5 text-xs text-muted-foreground">{item.subtitle}</p>
          <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
            <span>
              Proposed by <span className="font-medium text-foreground">{item.proposedBy}</span>
            </span>
            <span className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {item.proposedAt}
            </span>
            <span className="flex items-center gap-1">
              <Timer className="h-3 w-3" />
              Expires: {item.expiresIn}
            </span>
          </div>
        </div>
        <div className="flex flex-shrink-0 items-center gap-1.5">
          <div className="flex flex-col items-center gap-0.5">
            <span className="text-lg font-bold text-foreground">{item.confidence}%</span>
            <span className="text-[10px] text-muted-foreground">confidence</span>
          </div>
        </div>
      </button>

      {/* Expanded detail */}
      {selected && (
        <div className="border-t border-border px-5 pb-5">
          <div className="mt-4 grid gap-3">
            {/* What */}
            <div className="rounded-lg bg-muted/40 p-3.5">
              <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                What is proposed
              </p>
              <p className="text-sm leading-relaxed text-foreground/90">{item.what}</p>
            </div>

            {/* Why */}
            <div className="rounded-lg bg-muted/40 p-3.5">
              <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                Why
              </p>
              <p className="text-sm leading-relaxed text-foreground/90">{item.why}</p>
            </div>

            {/* Evidence */}
            <div className="rounded-lg bg-muted/40 p-3.5">
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                Evidence
              </p>
              <ul className="flex flex-col gap-1.5">
                {item.evidence.map((ev, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-foreground/90">
                    <TrendingUp className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-primary/70" />
                    {ev}
                  </li>
                ))}
              </ul>
            </div>

            {/* If approved / rejected */}
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/5 p-3">
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-emerald-400">
                  If approved
                </p>
                <ul className="flex flex-col gap-1">
                  {item.ifApproved.map((a, i) => (
                    <li key={i} className="flex items-start gap-1.5 text-xs text-foreground/80">
                      <Check className="mt-0.5 h-3 w-3 flex-shrink-0 text-emerald-400" />
                      {a}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-lg border border-red-500/20 bg-red-500/5 p-3">
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-red-400">
                  If rejected
                </p>
                <ul className="flex flex-col gap-1">
                  {item.ifRejected.map((r, i) => (
                    <li key={i} className="flex items-start gap-1.5 text-xs text-foreground/80">
                      <X className="mt-0.5 h-3 w-3 flex-shrink-0 text-red-400" />
                      {r}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Twin reasoning */}
            <div className="rounded-lg border border-primary/20 bg-primary/5 p-3.5">
              <div className="mb-2 flex items-center gap-2">
                <Sparkles className="h-3.5 w-3.5 text-primary" />
                <p className="text-[11px] font-semibold uppercase tracking-wide text-primary">
                  Twin reasoning
                </p>
              </div>
              <p className="text-sm leading-relaxed text-foreground/90">{item.twinReasoning}</p>
            </div>

            {/* Linked entities */}
            {item.linkedEntities.length > 0 && (
              <div>
                <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                  Linked entities
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {item.linkedEntities.map((ent) => (
                    <button
                      key={ent.id}
                      className="flex items-center gap-1.5 rounded-md border border-border bg-muted/30 px-2 py-1 text-xs hover:bg-muted"
                    >
                      <Link2 className="h-3 w-3 text-muted-foreground" />
                      <span className="font-medium">{ent.name}</span>
                      <span className="text-muted-foreground">· {ent.type}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Action row */}
          {item.status === "pending" && (
            <div className="mt-4 flex items-center gap-2">
              <Button
                size="sm"
                className="gap-1.5 bg-emerald-600 text-white hover:bg-emerald-700"
                onClick={() => onApprove(item.id)}
              >
                <Check className="h-3.5 w-3.5" />
                Approve
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="gap-1.5 border-red-500/30 text-red-400 hover:bg-red-500/10"
                onClick={() => onReject(item.id)}
              >
                <X className="h-3.5 w-3.5" />
                Reject
              </Button>
              <Button size="sm" variant="outline" className="gap-1.5 text-xs">
                <UserCheck className="h-3.5 w-3.5" />
                Delegate
              </Button>
              <Button size="sm" variant="outline" className="gap-1.5 text-xs">
                <MessageSquare className="h-3.5 w-3.5" />
                Ask your Twin
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ─── Stats Strip ─────────────────────────────────────────────────────────────

function ApprovalStats({ items }: { items: ApprovalItem[] }) {
  const pending = items.filter((i) => i.status === "pending").length;
  const approved = items.filter((i) => i.status === "approved").length;
  const rejected = items.filter((i) => i.status === "rejected").length;
  return (
    <div className="flex items-center gap-4 rounded-xl border border-border bg-card/60 p-4 mb-4">
      <div className="flex items-center gap-2">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/15">
          <Clock className="h-4 w-4 text-amber-400" />
        </div>
        <div>
          <p className="text-xl font-bold">{pending}</p>
          <p className="text-[11px] text-muted-foreground">Pending</p>
        </div>
      </div>
      <Separator orientation="vertical" className="h-10" />
      <div className="flex items-center gap-2">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/15">
          <CheckCheck className="h-4 w-4 text-emerald-400" />
        </div>
        <div>
          <p className="text-xl font-bold">{approved}</p>
          <p className="text-[11px] text-muted-foreground">Approved today</p>
        </div>
      </div>
      <Separator orientation="vertical" className="h-10" />
      <div className="flex items-center gap-2">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-500/15">
          <XCircle className="h-4 w-4 text-red-400" />
        </div>
        <div>
          <p className="text-xl font-bold">{rejected}</p>
          <p className="text-[11px] text-muted-foreground">Rejected</p>
        </div>
      </div>
      <Separator orientation="vertical" className="h-10" />
      <div className="flex items-center gap-2">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-500/15">
          <Timer className="h-4 w-4 text-blue-400" />
        </div>
        <div>
          <p className="text-xl font-bold">38m</p>
          <p className="text-[11px] text-muted-foreground">Avg resolution</p>
        </div>
      </div>
      <div className="flex-1" />
      <Button size="sm" variant="outline" className="gap-1.5 text-xs">
        <Filter className="h-3.5 w-3.5" />
        Filter
      </Button>
      <Button size="sm" variant="outline" className="gap-1.5 text-xs">
        <RotateCcw className="h-3.5 w-3.5" />
        Refresh
      </Button>
    </div>
  );
}

// ─── Main ─────────────────────────────────────────────────────────────────────

export function ApprovalsWorkbench({ destination }: { destination: ProjectionDestination }) {
  const [items, setItems] = useState(APPROVALS);
  const [selectedId, setSelectedId] = useState<string | null>(APPROVALS[0].id);
  const [filter, setFilter] = useState<ApprovalStatus | "all">("all");

  const handleApprove = (id: string) => {
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, status: "approved" as const } : i)));
  };
  const handleReject = (id: string) => {
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, status: "rejected" as const } : i)));
  };

  const filteredItems = filter === "all" ? items : items.filter((i) => i.status === filter);

  const FILTERS: { key: typeof filter; label: string }[] = [
    { key: "all", label: "All" },
    { key: "pending", label: "Pending" },
    { key: "approved", label: "Approved" },
    { key: "rejected", label: "Rejected" },
  ];

  const selectedItem = items.find((i) => i.id === selectedId);

  return (
    <ProjectionShell
      breadcrumb={["My Work", "Approvals"]}
      title="Approvals"
      description="Review and act on proposals from your Twin Co-worker, automation agents, and team members."
      entity="approval"
      projection="table"
      projectionSwitcher={["table", "feed"]}
      activeProjection="table"
      savedViews={["All", "Pending", "Approved", "Rejected"]}
      selected={
        selectedItem
          ? {
              id: selectedItem.id,
              title: selectedItem.title,
              type: selectedItem.category,
              subtitle: selectedItem.subtitle,
            }
          : null
      }
    >
      {/* Stats */}
      <ApprovalStats items={items} />

      {/* Filter tabs */}
      <div className="mb-3 flex items-center gap-0.5">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={cn(
              "rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
              filter === f.key
                ? "bg-accent text-accent-foreground"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Cards */}
      <div className="flex flex-col gap-3">
        {filteredItems.map((item) => (
          <ApprovalCard
            key={item.id}
            item={item}
            selected={selectedId === item.id}
            onSelect={() => setSelectedId(selectedId === item.id ? null : item.id)}
            onApprove={handleApprove}
            onReject={handleReject}
          />
        ))}
      </div>
    </ProjectionShell>
  );
}
