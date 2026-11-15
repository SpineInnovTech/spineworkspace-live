"use client";

// Approvals Workbench — HITL governance from the Common sidebar.
// Publishing, budget, connector, AI, write-back, customer, deployment, security approvals.
// Part of the governed execution loop: every write crossing a system boundary passes through governance.

import { useCallback, useEffect, useRef, useState } from "react";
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
  approvalExpiresAt?: number;
  sourceRecord?: { provider: string; id: string; host: string | null; observedAt: string | null; fields: string | null };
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
  const evidence = [...new Set([...stringList(meta.evidence), ...stringList(meta.signals), ...stringList(meta.evidence_refs)])];
  const hostRecord = row.category === "host_observation" && meta.source_type === "host_observation";
  const content = hostRecord ? parseMetadata(row.content) : {};
  const risk =
    typeof meta.risk === "string" && ["low", "medium", "high", "critical"].includes(meta.risk)
      ? (meta.risk as ApprovalRisk)
      : null;
  return {
    id: row.id,
    category: "memory",
    status: "pending",
    title: row.topic || "Untitled memory candidate",
    subtitle: hostRecord ? "Received source record · Pending review" : `Organizational memory promotion · ${row.category || "uncategorized"}`,
    proposedBy: row.requested_by || "Unknown requester",
    proposedByRole: row.request_source || NOT_AVAILABLE,
    proposedAt: relativeTime(row.requested_at || row.created_at),
    expiresIn: null,
    entity: `Memory · ${row.category || "Organizational"}`,
    entityType: "memory",
    what: hostRecord && typeof content.body === "string" ? content.body : row.content || NOT_AVAILABLE,
    why: hostRecord ? "Review the source and contents before sharing this record as workspace knowledge. Receiving it does not update business records." : row.request_reason || NOT_AVAILABLE,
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
    ...(hostRecord ? { sourceRecord: {
      provider: typeof meta.provider === "string" ? meta.provider : NOT_AVAILABLE,
      id: typeof meta.source_id === "string" ? meta.source_id : NOT_AVAILABLE,
      host: typeof meta.host === "string" ? meta.host : typeof meta.reported_host === "string" ? `${meta.reported_host} (reported)` : null,
      observedAt: typeof meta.observed_at === "string" ? meta.observed_at : null,
      fields: content.observation && typeof content.observation === "object" ? JSON.stringify(content.observation, null, 2) : null,
    } } : {}),
  };
}

function sourceLink(value: string): string | null {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password ? url.href : null;
  } catch { return null; }
}

function record(value: unknown): Record<string, unknown> | null {
  return value !== null && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : null;
}
function text(value: unknown): string | null { return typeof value === "string" && value.trim() ? value : null; }
function approvalFromPlan(body: unknown, requestedPlanId: string, requestedDecisionId: string | null): { item?: ApprovalItem; error?: string } {
  const envelope = record(body), plan = record(envelope?.plan), decision = record(envelope?.decision);
  if (envelope?.ok !== true || envelope?.found !== true || !plan || plan.id !== requestedPlanId ||
    !text(plan.capabilityId) || !record(plan.normalizedInput)) return { error: "The returned approval plan could not be verified. Refresh to try again." };
  if (!decision || !text(decision.id)) return { error: "This plan has no current approval decision. Open an updated approval link." };
  const linkedPlan = decision.executionPlanId ?? decision.execution_plan_id ?? record(decision.metadata)?.executionPlanId;
  if (linkedPlan !== plan.id || (requestedDecisionId && decision.id !== requestedDecisionId) ||
    ["tenantId", "workspaceId", "planHash"].some((key) => plan[key] !== undefined && decision[key] !== undefined && plan[key] !== decision[key])) {
    return { error: "The approval decision does not match this plan. Open an updated approval link." };
  }
  if (decision.decision === "denied" || decision.decision === "blocked") return { error: "Approval is not permitted for this plan." };
  if (decision.decision !== "approval_required" && decision.decision !== "approved") return { error: "This plan is not awaiting approval." };
  const expiryValues = [plan.expiresAt, decision.expiresAt].filter((value) => value !== undefined && value !== null);
  if (expiryValues.some((value) => !text(value) || !Number.isFinite(Date.parse(String(value))))) return { error: "The plan's approval expiry could not be verified. Refresh to try again." };
  const expiry = expiryValues.length ? Math.min(...expiryValues.map((value) => Date.parse(String(value)))) : undefined;
  if (expiry !== undefined && expiry <= Date.now()) return { error: "This approval plan has expired. Request a new proposal." };
  const effects = Array.isArray(plan.expectedEffects) ? plan.expectedEffects.map((effect) => text(effect) ?? text(record(effect)?.description)).filter((value): value is string => value !== null) : [];
  const evidence = Array.isArray(plan.evidence) ? plan.evidence.map((item) => text(item) ?? text(record(item)?.summary) ?? text(record(item)?.id)).filter((value): value is string => value !== null) : [];
  const score = typeof decision.riskScore === "number" && Number.isFinite(decision.riskScore) && decision.riskScore >= 0 && decision.riskScore <= 100 ? decision.riskScore : null;
  const risk = typeof plan.riskClass === "string" && ["low", "medium", "high", "critical"].includes(plan.riskClass) ? plan.riskClass as ApprovalRisk : score === null ? null : score > 70 ? "high" : score > 30 ? "medium" : "low";
  const entityId = text(plan.entityId), entityType = text(plan.entityType);
  return { item: {
    id: requestedPlanId, executionPlanId: requestedPlanId, governanceDecisionId: String(decision.id), approvalExpiresAt: expiry,
    category: "capability", status: decision.decision === "approved" ? "approved" : "pending",
    title: `Execute: ${plan.capabilityId}`, subtitle: "Prepared capability action",
    proposedBy: text(plan.actorId) ?? NOT_AVAILABLE, proposedByRole: text(plan.origin) ?? NOT_AVAILABLE,
    proposedAt: relativeTime(text(plan.createdAt) ?? text(decision.issuedAt)),
    expiresIn: expiry === undefined ? null : new Date(expiry).toLocaleString(),
    entity: entityId ? `${entityType ?? "Entity"}: ${entityId}` : `Capability · ${plan.capabilityId}`,
    entityType: entityType ?? "capability", what: effects.length ? effects.join(", ") : JSON.stringify(plan.normalizedInput),
    why: stringList(decision.reasons ?? decision.reasonCodes).join("; ") || NOT_AVAILABLE,
    evidence, ifApproved: ["Approval is recorded. Execution and outcome verification are separate."], ifRejected: [],
    risk, confidence: null,
    linkedEntities: entityId ? [{ id: entityId, name: entityId, type: entityType ?? "entity" }] : [],
    twinReasoning: null,
  } };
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
          <p className="mt-0.5 text-xs text-muted-foreground">{item.sourceRecord ? `Received source record · ${item.status === "pending" ? "Pending review" : statusMeta.label}` : item.subtitle}</p>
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
        {item.confidence !== null && <div className="flex flex-shrink-0 items-center gap-1.5">
          <div className="flex flex-col items-center gap-0.5">
            <span className="text-lg font-bold text-foreground">
              {item.confidence == null ? "—" : `${item.confidence}%`}
            </span>
            <span className="text-[10px] text-muted-foreground">confidence</span>
          </div>
        </div>}
      </button>

      {/* Expanded detail */}
      {selected && (
        <div className="border-t border-border px-5 pb-5">
          <div className="mt-4 grid gap-3">
            {item.sourceRecord && <section aria-label="Received source record" className="min-w-0 rounded-lg border p-3.5">
              <h4 className="text-sm font-semibold">Source reported by the host</h4>
              <dl className="mt-2 grid gap-2 text-sm">
                <div><dt className="text-xs text-muted-foreground">App</dt><dd className="break-words">{item.sourceRecord.provider}</dd></div>
                <div><dt className="text-xs text-muted-foreground">Record</dt><dd className="break-all">{item.sourceRecord.id}</dd></div>
                {item.sourceRecord.host && <div><dt className="text-xs text-muted-foreground">Host</dt><dd>{item.sourceRecord.host}</dd></div>}
                {item.sourceRecord.observedAt && <div><dt className="text-xs text-muted-foreground">Read at</dt><dd>{item.sourceRecord.observedAt}</dd></div>}
              </dl>
              {item.sourceRecord.fields && <details className="mt-3"><summary className="cursor-pointer text-sm font-medium">Record fields</summary><pre className="mt-2 max-h-64 overflow-auto whitespace-pre-wrap break-all rounded bg-muted/40 p-3 text-xs">{item.sourceRecord.fields}</pre></details>}
            </section>}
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
                      {sourceLink(ev) ? <a href={sourceLink(ev)!} target="_blank" rel="noopener noreferrer" className="break-all underline">{ev}</a> : <span className="break-words">{ev}</span>}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* If approved / rejected */}
            <div className={cn("grid gap-3", item.ifRejected.length > 0 && "grid-cols-2")}>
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
              {item.ifRejected.length > 0 && <div className="rounded-lg border border-red-500/20 bg-red-500/5 p-3">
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
              </div>}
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
                disabled={deciding || item.category === "capability"}
                title={item.category === "capability" ? "Rejection is unavailable from this view" : undefined}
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

  const [planError, setPlanError] = useState<string | null>(null);
  const [loadedKey, setLoadedKey] = useState<string | null>(null);
  const requestKey = JSON.stringify([planParam, decisionParam]);
  const loadVersion = useRef(0);
  const deciding = useRef(false);

  const load = useCallback(async () => {
    const version = ++loadVersion.current;
    setLoading(true);
    setFetchError(null);
    setPlanError(null);
    setItems([]);
    setSelectedId(null);
    setLoadedKey(null);
    const [memoryResult, planResult] = await Promise.allSettled([
      fetch("/api/memory-promotion/pending", { cache: "no-store" }).then(async (response) => ({ response, body: await response.json() })),
      planParam ? fetch(`/api/capability/plan?id=${encodeURIComponent(planParam)}${decisionParam ? `&decision=${encodeURIComponent(decisionParam)}` : ""}`, { cache: "no-store" })
        .then(async (response) => ({ response, body: await response.json().catch(() => null) })) : Promise.resolve(null),
    ]);
    if (version !== loadVersion.current) return;
    let mapped: ApprovalItem[] = [];
    const memoryBody = memoryResult.status === "fulfilled" ? record(memoryResult.value.body) : null;
    if (memoryResult.status === "fulfilled" && memoryResult.value.response.ok && Array.isArray(memoryBody?.data)) {
      try { mapped = memoryBody.data.map(toApprovalItem); }
      catch { setFetchError("Pending memory candidates are unavailable. Refresh to try again."); }
    } else {
      const status = memoryResult.status === "fulfilled" ? memoryResult.value.response.status : null;
      setFetchError(status === 403 ? "You do not have access to these approvals." :
        status === 401 ? "Sign in again to view pending approvals." :
        "Pending approvals are unavailable. Refresh to try again.");
    }
    if (planParam) {
      if (planResult.status !== "fulfilled" || !planResult.value) {
        setPlanError("This approval plan is unavailable. Refresh to try again.");
      } else {
        const { response, body } = planResult.value;
        if (!response.ok) {
          setPlanError(response.status === 404 ? "This approval plan was not found. Check the link or refresh." :
            response.status === 401 || response.status === 403 ? "You do not have access to this approval plan." :
            "This approval plan is unavailable. Refresh to try again.");
        } else {
          const result = approvalFromPlan(body, planParam, decisionParam);
          if (result.error) setPlanError(result.error);
          if (result.item) mapped = [result.item, ...mapped.filter((item) => item.id !== result.item!.id)];
        }
      }
    }
    setItems(mapped);
    setSelectedId(mapped[0]?.id ?? null);
    setLoadedKey(JSON.stringify([planParam, decisionParam]));
    setLoading(false);
  }, [planParam, decisionParam]);

  useEffect(() => {
    void load();
    return () => { loadVersion.current += 1; };
  }, [load]);

  const decide = async (id: string, decision: "approve" | "reject") => {
    const targetItem = items.find((item) => item.id === id);
    if (deciding.current || loading || loadedKey !== requestKey || !targetItem || targetItem.status !== "pending") return;
    if (targetItem.category === "capability" && (planError || decision !== "approve" ||
      targetItem.executionPlanId !== planParam || !targetItem.governanceDecisionId)) return;
    if (targetItem.approvalExpiresAt !== undefined && targetItem.approvalExpiresAt <= Date.now()) {
      setPlanError("This approval plan has expired. Request a new proposal.");
      setItems((current) => current.filter((item) => item.id !== targetItem.id));
      return;
    }
    deciding.current = true;
    const decisionVersion = loadVersion.current;
    setDecidingId(id);
    setDecisionErrors((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
    try {
      if (targetItem.category === "capability") {
        if (decision === "approve") {
          const res = await fetch("/api/capability/approve", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              execution_plan_id: targetItem.executionPlanId,
              governance_decision_id: targetItem.governanceDecisionId,
              review_notes: "Approved by human authority in Workbench",
            }),
          });
          const body = (await res.json().catch(() => ({}))) as {
            error?: string;
            message?: string;
            ok?: boolean;
            approval_token?: string;
            execution_plan_id?: string;
            governance_decision_id?: string;
          };
          if (decisionVersion !== loadVersion.current) return;
          if (!res.ok) {
            const msg = body?.message || body?.error || `Approval failed (${res.status})`;
            setDecisionErrors((prev) => ({ ...prev, [id]: msg }));
            return;
          }
          if (body.ok !== true || typeof body.approval_token !== "string" || !body.approval_token.trim() ||
            body.execution_plan_id !== targetItem.executionPlanId || body.governance_decision_id !== targetItem.governanceDecisionId) {
            setDecisionErrors((prev) => ({ ...prev, [id]: "Approval was not confirmed. Refresh the plan before trying again." }));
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
      if (decisionVersion !== loadVersion.current) return;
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
      if (decisionVersion === loadVersion.current) setDecisionErrors((prev) => ({ ...prev, [id]: "Decision request failed" }));
    } finally {
      deciding.current = false;
      setDecidingId(null);
    }
  };

  const handleApprove = (id: string) => void decide(id, "approve");
  const handleReject = (id: string) => void decide(id, "reject");

  const visibleItems = loadedKey === requestKey ? items : [];
  const filteredItems = filter === "all" ? visibleItems : visibleItems.filter((i) => i.status === filter);

  const FILTERS: { key: typeof filter; label: string }[] = [
    { key: "all", label: "All" },
    { key: "pending", label: "Pending" },
    { key: "approved", label: "Approved" },
    { key: "rejected", label: "Rejected" },
  ];

  const selectedItem = visibleItems.find((i) => i.id === selectedId);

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
      {!fetchError && !planError && <ApprovalStats items={visibleItems} loading={loading} onRefresh={load} />}

      {/* Fetch state */}
      {fetchError && (
        <div
          role="status"
          aria-label="Approvals unavailable"
          className="mb-3 flex items-center justify-between gap-3 rounded-lg border border-border bg-muted/30 p-4 text-sm"
        >
          <p>{fetchError}</p>
          <Button size="sm" variant="outline" onClick={() => void load()} disabled={loading}>Retry approvals</Button>
        </div>
      )}
      {planError && <div role="status" aria-label="Requested approval unavailable" className="mb-3 flex items-center justify-between gap-3 rounded-lg border border-border bg-muted/30 p-4 text-sm">
        <p>{planError}</p><Button size="sm" variant="outline" onClick={() => void load()} disabled={loading}>Retry plan</Button>
      </div>}
      {!loading && !fetchError && !planError && filteredItems.length === 0 && (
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
