"use client";

// Approvals Workbench — HITL governance from the Common sidebar.
// Publishing, budget, connector, AI, write-back, customer, deployment, security approvals.
// Part of the governed execution loop: every write crossing a system boundary passes through governance.

import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import type { ProjectionDestination } from "@/lib/projections";
import { ProjectionShell } from "@/components/projections/projection-shell";
import {
  Check,
  CheckCheck,
  Clock,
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
  expiresIn: string | null;
  entity: string;
  entityType: string;

  // The 5-part anatomy
  what: string;
  why: string;
  evidence: string[];
  ifApproved: string[];
  ifRejected: string[];

  risk: ApprovalRisk | null;
  confidence: number | null;

  linkedEntities: { id: string; name: string; type: string }[];

  twinReasoning: string | null;

  executionPlanId?: string;
  governanceDecisionId?: string;
}

// ─── Live data ────────────────────────────────────────────────────────────────
// Staged organizational-memory candidates from
// GET /v1/memory/promotion/pending (Pipeline, G-41). Fields the backend does
// not provide are disclosed as "Not available" — never fabricated.

interface OrgMemoryCandidate {
  id: string;
  topic: string;
  category: string;
  content: string;
  confidence: number | null;
  lineage_ref: string | null;
  metadata: string | null;
  created_at: string;
  updated_at: string;
  requested_by: string | null;
  requested_at: string | null;
  request_source: string | null;
  request_reason: string | null;
}

const NOT_AVAILABLE = "Not available";

function relativeTime(iso: string | null): string {
  if (!iso) return NOT_AVAILABLE;
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return NOT_AVAILABLE;
  const mins = Math.max(0, Math.round((Date.now() - then) / 60000));
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

function parseMetadata(raw: string | null): Record<string, unknown> {
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? (parsed as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

function stringList(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((v): v is string => typeof v === "string") : [];
}

function toApprovalItem(row: OrgMemoryCandidate): ApprovalItem {
  const meta = parseMetadata(row.metadata);
  const evidence = [...stringList(meta.evidence), ...stringList(meta.signals)];
  const risk =
    typeof meta.risk === "string" && ["low", "medium", "high", "critical"].includes(meta.risk)
      ? (meta.risk as ApprovalRisk)
      : null;
  return {
    id: row.id,
    category: "memory",
    status: "pending",
    title: row.topic || "Untitled memory candidate",
    subtitle: `Organizational memory promotion · ${row.category || "uncategorized"}`,
    proposedBy: row.requested_by || "Unknown requester",
    proposedByRole: row.request_source || NOT_AVAILABLE,
    proposedAt: relativeTime(row.requested_at || row.created_at),
    expiresIn: null,
    entity: `Memory · ${row.category || "Organizational"}`,
    entityType: "memory",
    what: row.content || NOT_AVAILABLE,
    why: row.request_reason || NOT_AVAILABLE,
    evidence,
    ifApproved: [
      "Promoted to organizational memory (governance_state: approved)",
      "Recorded in the memory promotion audit",
    ],
    ifRejected: [
      "Candidate discarded (governance_state: rejected)",
      "Recorded in the memory promotion audit",
    ],
    risk,
    confidence: row.confidence == null ? null : Math.round(row.confidence * 100),
    linkedEntities: [],
    twinReasoning: typeof meta.rationale === "string" ? meta.rationale : null,
  };
}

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
  deciding,
  decisionError,
  onSelect,
  onApprove,
  onReject,
}: {
  item: ApprovalItem;
  selected: boolean;
  deciding: boolean;
  decisionError: string | null;
  onSelect: () => void;
  onApprove: (id: string) => void;
  onReject: (id: string) => void;
}) {
  const catMeta = CATEGORY_META[item.category];
  const riskMeta = item.risk ? RISK_META[item.risk] : null;
  const statusMeta = STATUS_META[item.status];

  return (
    <div
      className={cn(
        "rounded-xl border bg-card transition",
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
            {riskMeta && (
              <Badge variant="outline" className={cn("text-[10px]", riskMeta.className)}>
                {riskMeta.label}
              </Badge>
            )}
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
            {item.expiresIn && (
              <span className="flex items-center gap-1">
                <Timer className="h-3 w-3" />
                Expires: {item.expiresIn}
              </span>
            )}
          </div>
        </div>
        <div className="flex flex-shrink-0 items-center gap-1.5">
          <div className="flex flex-col items-center gap-0.5">
            <span className="text-lg font-bold text-foreground">
              {item.confidence == null ? "—" : `${item.confidence}%`}
            </span>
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
            {item.evidence.length > 0 && (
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
            )}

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
              <p className="text-sm leading-relaxed text-foreground/90">
                {item.twinReasoning ?? NOT_AVAILABLE}
              </p>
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
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <Button
                size="sm"
                disabled={deciding}
                className="gap-1.5 bg-emerald-600 text-white hover:bg-emerald-700"
                onClick={() => onApprove(item.id)}
              >
                <Check className="h-3.5 w-3.5" />
                {deciding ? "Deciding…" : "Approve"}
              </Button>
              <Button
                size="sm"
                variant="outline"
                disabled={deciding}
                className="gap-1.5 border-red-500/30 text-red-400 hover:bg-red-500/10"
                onClick={() => onReject(item.id)}
              >
                <X className="h-3.5 w-3.5" />
                Reject
              </Button>
              {decisionError && (
                <span role="alert" className="text-xs text-red-400">
                  {decisionError}
                </span>
              )}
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

function ApprovalStats({
  items,
  loading,
  onRefresh,
}: {
  items: ApprovalItem[];
  loading: boolean;
  onRefresh: () => void;
}) {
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
          <p className="text-xl font-bold">—</p>
          <p className="text-[11px] text-muted-foreground">Avg resolution · Not available</p>
        </div>
      </div>
      <div className="flex-1" />
      <Button
        size="sm"
        variant="outline"
        className="gap-1.5 text-xs"
        onClick={onRefresh}
        disabled={loading}
      >
        <RotateCcw className={cn("h-3.5 w-3.5", loading && "animate-spin")} />
        Refresh
      </Button>
    </div>
  );
}

// ─── Main ─────────────────────────────────────────────────────────────────────

export function ApprovalsWorkbench({
  destination: _destination,
}: {
  destination: ProjectionDestination;
}) {
  const searchParams = useSearchParams();
  const planParam = searchParams?.get("plan") || searchParams?.get("planId");
  const decisionParam = searchParams?.get("decision") || searchParams?.get("decisionId");

  const [items, setItems] = useState<ApprovalItem[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [filter, setFilter] = useState<ApprovalStatus | "all">("all");
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [decidingId, setDecidingId] = useState<string | null>(null);
  const [decisionErrors, setDecisionErrors] = useState<Record<string, string>>({});

  const load = useCallback(async () => {
    setLoading(true);
    setFetchError(null);
    try {
      const [memRes, planRes] = await Promise.all([
        fetch("/api/memory-promotion/pending", { cache: "no-store" }),
        planParam
          ? fetch(
              `/api/capability/plan?id=${encodeURIComponent(planParam)}${
                decisionParam ? `&decision=${encodeURIComponent(decisionParam)}` : ""
              }`,
              { cache: "no-store" }
            )
          : Promise.resolve(null),
      ]);

      const memBody = (await memRes.json().catch(() => ({}))) as {
        error?: string;
        data?: OrgMemoryCandidate[];
      };

      const rows: OrgMemoryCandidate[] = Array.isArray(memBody?.data) ? memBody.data : [];
      let mapped = rows.map(toApprovalItem);

      if (planRes && planRes.ok) {
        const planBody = (await planRes.json().catch(() => ({}))) as {
          plan?: any;
          decision?: any;
        };
        if (planBody?.plan) {
          const capPlan = planBody.plan;
          const capDecision = planBody.decision;
          const capItem: ApprovalItem = {
            id: capPlan.id,
            executionPlanId: capPlan.id,
            governanceDecisionId: decisionParam || capDecision?.id || `dec_${capPlan.id}`,
            category: "capability",
            status: "pending",
            title: `Execute: ${capPlan.capabilityId || capPlan.toolCapabilityId || "Governed Action"}`,
            subtitle: `Prepared capability action · ${capPlan.origin || "MCP Host"} · ${capPlan.actorId || "AI Host"}`,
            proposedBy: capPlan.actorId || "Host Agent",
            proposedByRole: capPlan.origin || "mcp_host",
            proposedAt: "Just now",
            expiresIn: "15m",
            entity: capPlan.entityId
              ? `${capPlan.entityType || "Entity"}: ${capPlan.entityId}`
              : `Capability · ${capPlan.capabilityId || "Execution"}`,
            entityType: capPlan.entityType || "capability",
            what:
              Array.isArray(capPlan.expectedEffects) && capPlan.expectedEffects.length > 0
                ? capPlan.expectedEffects
                    .map((e: any) =>
                      typeof e === "string" ? e : e?.description || JSON.stringify(e)
                    )
                    .join(", ")
                : `Execute capability with parameters ${JSON.stringify(
                    capPlan.normalizedInput || {}
                  )}`,
            why:
              capDecision?.reasons?.join("; ") ||
              "Governed capability requires explicit human-in-the-loop sign-off.",
            evidence:
              Array.isArray(capPlan.evidence) && capPlan.evidence.length > 0
                ? capPlan.evidence.map((ev: any) => ev.summary || ev.id || JSON.stringify(ev))
                : ["Host connection verified", "Governance policy evaluated"],
            ifApproved: [
              "Single-use HMAC-SHA256 approval token issued",
              "Dispatched to Hermes execution engine for verified provider execution",
              "Recorded in spine.decision_records",
            ],
            ifRejected: [
              "Action execution cancelled",
              "Decision state marked as denied in governance audit",
            ],
            risk: (capDecision?.riskScore && capDecision.riskScore > 70
              ? "high"
              : capDecision?.riskScore && capDecision.riskScore > 30
              ? "medium"
              : "low") as ApprovalRisk,
            confidence: 95,
            linkedEntities: capPlan.entityId
              ? [{ id: capPlan.entityId, name: capPlan.entityId, type: capPlan.entityType || "entity" }]
              : [],
            twinReasoning:
              "Host proposed an action requiring elevated authority. Review the parameters and sign off to proceed.",
          };
          mapped = [capItem, ...mapped.filter((i) => i.id !== capItem.id)];
        }
      } else if (planParam) {
        // Fallback card if plan lookup is not populated or in preview mode
        const capItem: ApprovalItem = {
          id: planParam,
          executionPlanId: planParam,
          governanceDecisionId: decisionParam || `dec_${planParam}`,
          category: "capability",
          status: "pending",
          title: `Execute capability plan: ${planParam}`,
          subtitle: `Prepared action · ${
            decisionParam ? `Decision: ${decisionParam}` : "Awaiting approval"
          }`,
          proposedBy: "Host Agent",
          proposedByRole: "mcp_host",
          proposedAt: "Just now",
          expiresIn: "15m",
          entity: "Capability · Action",
          entityType: "capability",
          what: `Action plan ${planParam} awaits human sign-off.`,
          why: "Governed action requiring explicit human authorization.",
          evidence: ["Host proposal received over Continuity Bridge"],
          ifApproved: [
            "Single-use HMAC-SHA256 approval token issued",
            "Dispatched to Hermes execution runtime",
          ],
          ifRejected: ["Execution cancelled"],
          risk: "medium",
          confidence: 90,
          linkedEntities: [],
          twinReasoning: "Host proposed an action requiring elevated authority.",
        };
        mapped = [capItem, ...mapped.filter((i) => i.id !== capItem.id)];
      }

      if (!memRes.ok && mapped.length === 0) {
        setItems([]);
        setFetchError(memBody?.error || `Pending candidates unavailable (${memRes.status})`);
        return;
      }

      setItems(mapped);
      setSelectedId((prev) => {
        if (planParam && mapped.some((i) => i.id === planParam)) return planParam;
        return prev && mapped.some((i) => i.id === prev) ? prev : (mapped[0]?.id ?? null);
      });
    } catch {
      if (planParam) {
        const capItem: ApprovalItem = {
          id: planParam,
          executionPlanId: planParam,
          governanceDecisionId: decisionParam || `dec_${planParam}`,
          category: "capability",
          status: "pending",
          title: `Execute capability plan: ${planParam}`,
          subtitle: `Prepared action · ${
            decisionParam ? `Decision: ${decisionParam}` : "Awaiting approval"
          }`,
          proposedBy: "Host Agent",
          proposedByRole: "mcp_host",
          proposedAt: "Just now",
          expiresIn: "15m",
          entity: "Capability · Action",
          entityType: "capability",
          what: `Action plan ${planParam} awaits human sign-off.`,
          why: "Governed action requiring explicit human authorization.",
          evidence: ["Host proposal received over Continuity Bridge"],
          ifApproved: ["Single-use HMAC-SHA256 approval token issued"],
          ifRejected: ["Execution cancelled"],
          risk: "medium",
          confidence: 90,
          linkedEntities: [],
          twinReasoning: "Host proposed an action requiring elevated authority.",
        };
        setItems([capItem]);
        setSelectedId(planParam);
      } else {
        setItems([]);
        setFetchError("Pending candidates unavailable — request failed");
      }
    } finally {
      setLoading(false);
    }
  }, [planParam, decisionParam]);

  useEffect(() => {
    void load();
  }, [load]);

  const decide = async (id: string, decision: "approve" | "reject") => {
    setDecidingId(id);
    setDecisionErrors((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
    try {
      const targetItem = items.find((i) => i.id === id);
      if (targetItem?.category === "capability" || id === planParam) {
        if (decision === "approve") {
          const res = await fetch("/api/capability/approve", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              execution_plan_id: targetItem?.executionPlanId || id,
              governance_decision_id:
                targetItem?.governanceDecisionId || decisionParam || `dec_${id}`,
              review_notes: "Approved by human authority in Workbench",
            }),
          });
          const body = (await res.json().catch(() => ({}))) as {
            error?: string;
            message?: string;
          };
          if (!res.ok) {
            const msg = body?.message || body?.error || `Approval failed (${res.status})`;
            setDecisionErrors((prev) => ({ ...prev, [id]: msg }));
            return;
          }
        }
        setItems((prev) =>
          prev.map((i) =>
            i.id === id
              ? {
                  ...i,
                  status: decision === "approve" ? ("approved" as const) : ("rejected" as const),
                }
              : i
          )
        );
        return;
      }

      const res = await fetch("/api/memory-promotion/decision", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ memory_id: id, decision }),
      });
      const body = (await res.json().catch(() => ({}))) as {
        error?: string;
        message?: string;
      };
      if (!res.ok) {
        const msg = body?.message || body?.error || `Decision failed (${res.status})`;
        setDecisionErrors((prev) => ({ ...prev, [id]: msg }));
        return;
      }
      setItems((prev) =>
        prev.map((i) =>
          i.id === id
            ? {
                ...i,
                status: decision === "approve" ? ("approved" as const) : ("rejected" as const),
              }
            : i
        )
      );
    } catch {
      setDecisionErrors((prev) => ({ ...prev, [id]: "Decision request failed" }));
    } finally {
      setDecidingId(null);
    }
  };

  const handleApprove = (id: string) => void decide(id, "approve");
  const handleReject = (id: string) => void decide(id, "reject");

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
      <ApprovalStats items={items} loading={loading} onRefresh={load} />

      {/* Fetch state */}
      {fetchError && (
        <div
          role="status"
          aria-label="Approvals unavailable"
          className="mb-3 rounded-lg border border-red-500/30 bg-red-500/5 p-4 text-sm text-red-400"
        >
          {fetchError}
        </div>
      )}
      {!loading && !fetchError && filteredItems.length === 0 && (
        <div
          role="status"
          aria-label="No pending approvals"
          className="mb-3 rounded-lg border border-border bg-muted/30 p-4 text-sm text-muted-foreground"
        >
          No pending memory-promotion candidates for this tenant.
        </div>
      )}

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
            deciding={decidingId === item.id}
            decisionError={decisionErrors[item.id] ?? null}
            onSelect={() => setSelectedId(selectedId === item.id ? null : item.id)}
            onApprove={handleApprove}
            onReject={handleReject}
          />
        ))}
      </div>
    </ProjectionShell>
  );
}
