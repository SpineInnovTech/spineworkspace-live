/**
 * Entity Detail Primitives
 *
 * Canonical composition for any entity detail surface:
 *   EntityHeader → EntityState → EntityActivity → EntityIntelligence → EntityActions
 *
 * All primitives are domain-agnostic. The same components compose Leads,
 * Accounts, Contacts, Opportunities, Customers, Work Items.
 */

import { useEffect, useState } from "react";
import {
  ArrowLeft,
  Mail,
  Phone,
  Clock,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  ShieldCheck,
  ShieldX,
  ChevronDown,
  ChevronRight,
  Link2,
} from "lucide-react";
import { TwinPlacement } from "@/components/l1/workbench/twin-placement";
import { workbenchSurfaceForEntity } from "@integratewise/types";
import { stageBadge } from "./EntityCollection";
import type {
  Entity,
  Activity,
  Intelligence,
  Proposal,
  EvidenceItem,
  CapabilityState,
} from "@/lib/platform";

// ─── 1. Entity Header ─────────────────────────────────────────────────────────

export function EntityHeader({
  entity,
  pendingSync,
  onBack,
  backLabel = "Back",
}: {
  entity: Entity;
  pendingSync?: number;
  onBack: () => void;
  backLabel?: string;
}) {
  return (
    <div className="space-y-4">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        {backLabel}
      </button>

      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0">
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-primary/10 text-lg font-semibold text-primary">
            {entity.avatarInitials ?? entity.name.slice(0, 2).toUpperCase()}
          </span>
          <div className="min-w-0">
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-2xl font-bold text-foreground text-balance">{entity.name}</h1>
              <span
                className={`rounded-md px-2 py-1 text-xs font-medium ${stageBadge(entity.stage)}`}
              >
                {entity.stageLabel}
              </span>
            </div>
            {entity.subtext && (
              <p className="mt-1 text-sm text-muted-foreground">{entity.subtext}</p>
            )}
            {entity.tags && entity.tags.length > 0 && (
              <div className="mt-2 flex items-center gap-1.5 flex-wrap">
                {entity.tags.map((t) => (
                  <span
                    key={t}
                    className="rounded-md bg-muted px-2 py-0.5 text-xs text-muted-foreground"
                  >
                    {t}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {pendingSync !== undefined && pendingSync > 0 && (
            <span className="flex items-center gap-1 text-xs text-muted-foreground">
              <Clock className="w-3.5 h-3.5" />
              {pendingSync} pending sync
            </span>
          )}
          {entity.email && (
            <a
              href={`mailto:${entity.email}`}
              className="rounded-lg border border-border bg-card p-2 text-muted-foreground hover:text-foreground transition-colors"
              aria-label="Send email"
            >
              <Mail className="w-4 h-4" />
            </a>
          )}
          {entity.phone && (
            <a
              href={`tel:${entity.phone}`}
              className="rounded-lg border border-border bg-card p-2 text-muted-foreground hover:text-foreground transition-colors"
              aria-label="Call"
            >
              <Phone className="w-4 h-4" />
            </a>
          )}
          {entity.connectedSystems && entity.connectedSystems.length > 0 && (
            <div className="flex items-center gap-1">
              {entity.connectedSystems.slice(0, 3).map((s) => (
                <span
                  key={s}
                  className="rounded-md bg-muted px-2 py-1 text-xs font-medium text-muted-foreground capitalize"
                >
                  {s}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── 2. Entity State (score + lifecycle actions) ──────────────────────────────

export interface LifecycleAction {
  label: string;
  toStage: string;
  disabled?: boolean;
  primary?: boolean;
}

export function EntityState({
  entity,
  actions,
  onAction,
}: {
  entity: Entity;
  actions: LifecycleAction[];
  onAction: (toStage: string) => void;
}) {
  const score = entity.score;

  return (
    <section className="rounded-xl border border-border bg-card p-4">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        {/* Score */}
        <div className="flex items-center gap-3">
          {score ? (
            <>
              <div className="h-2 w-40 rounded-full bg-muted overflow-hidden">
                <div
                  className="h-full rounded-full bg-primary transition-all"
                  style={{ width: `${Math.min(100, Math.max(0, score.value))}%` }}
                />
              </div>
              <span className="text-sm font-medium text-foreground tabular-nums">
                {score.value} {score.label ?? "score"}
              </span>
              {score.trend === "up" && (
                <span className="text-xs text-emerald-600 dark:text-emerald-400">+</span>
              )}
              {score.trend === "down" && (
                <span className="text-xs text-red-600 dark:text-red-400">-</span>
              )}
            </>
          ) : (
            <span className="text-sm text-muted-foreground">No score available</span>
          )}
        </div>

        {/* Lifecycle actions */}
        <div className="flex flex-wrap items-center gap-2">
          {actions.map((action) =>
            action.primary ? (
              <button
                key={action.toStage}
                type="button"
                onClick={() => onAction(action.toStage)}
                disabled={action.disabled}
                className="inline-flex items-center gap-2 rounded-lg bg-primary px-3 py-2 text-sm font-medium text-primary-foreground hover:opacity-90 disabled:opacity-40"
              >
                <CheckCircle2 className="w-4 h-4" />
                {action.label}
              </button>
            ) : (
              <button
                key={action.toStage}
                type="button"
                onClick={() => onAction(action.toStage)}
                disabled={action.disabled}
                className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-sm font-medium text-foreground hover:bg-muted disabled:opacity-40"
              >
                {action.label}
              </button>
            )
          )}
        </div>
      </div>
    </section>
  );
}

// ─── 3. Operational Activity ──────────────────────────────────────────────────

const ACTIVITY_ICONS: Record<string, React.ElementType> = {
  note: Clock,
  email: Mail,
  call: Phone,
  "ai-observation": Sparkles,
  "stage-change": CheckCircle2,
  "connector-event": Link2,
  system: Link2,
};

function activitySourceLabel(source?: string): string {
  if (!source || source === "you") return "You";
  if (source === "twin") return "Twin";
  return source.charAt(0).toUpperCase() + source.slice(1);
}

export function EntityActivity({
  activities,
  onLog,
}: {
  activities: Activity[];
  onLog: (summary: string) => void;
}) {
  const [note, setNote] = useState("");

  const submit = () => {
    const t = note.trim();
    if (!t) return;
    onLog(t);
    setNote("");
  };

  return (
    <section className="rounded-xl border border-border bg-card p-4 space-y-4">
      <h2 className="text-sm font-semibold text-foreground flex items-center gap-2">
        <Clock className="w-4 h-4" />
        Activity
      </h2>

      <div className="flex gap-2">
        <input
          value={note}
          onChange={(e) => setNote(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.nativeEvent.isComposing && e.keyCode !== 229) {
              submit();
            }
          }}
          placeholder="Log a note, call, or interaction..."
          className="flex-1 rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
        />
        <button
          type="button"
          onClick={submit}
          disabled={!note.trim()}
          className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-40"
        >
          Log
        </button>
      </div>

      {activities.length === 0 ? (
        <p className="text-sm text-muted-foreground">No activity yet.</p>
      ) : (
        <ul className="space-y-3">
          {activities.map((a) => {
            const Icon = ACTIVITY_ICONS[a.type] ?? Clock;
            const isAI = a.type === "ai-observation" || a.source === "twin";
            return (
              <li key={a.id} className="flex items-start gap-3 text-sm">
                <span
                  className={`mt-0.5 rounded-md p-1.5 ${
                    isAI ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-foreground text-pretty">{a.summary}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {activitySourceLabel(a.source)} ·{" "}
                    {new Date(a.timestamp).toLocaleString(undefined, {
                      month: "short",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

// ─── 4. Contextual Intelligence ───────────────────────────────────────────────

function EvidencePanel({ evidence, gaps }: { evidence: EvidenceItem[]; gaps: string[] }) {
  const [open, setOpen] = useState(false);
  const hasContent = evidence.length > 0 || gaps.length > 0;
  if (!hasContent) return null;

  return (
    <div className="border-t border-border pt-3 mt-3">
      <button
        type="button"
        onClick={() => setOpen((p) => !p)}
        className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
      >
        {open ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
        {evidence.length} evidence source{evidence.length !== 1 ? "s" : ""}
        {gaps.length > 0 && ` · ${gaps.length} gap${gaps.length !== 1 ? "s" : ""}`}
      </button>
      {open && (
        <div className="mt-3 space-y-2">
          {evidence.map((e) => (
            <div key={e.id} className="flex items-start justify-between gap-2 text-xs">
              <span className="text-muted-foreground">{e.label}</span>
              <div className="flex items-center gap-2 text-right">
                <span className="text-foreground font-medium">{e.value}</span>
                <span className="text-muted-foreground">{e.source}</span>
              </div>
            </div>
          ))}
          {gaps.map((g, i) => (
            <div
              key={i}
              className="flex items-start gap-2 text-xs text-amber-600 dark:text-amber-400"
            >
              <AlertTriangle className="w-3.5 h-3.5 mt-0.5 shrink-0" />
              {g}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const STATE_LABELS: Record<CapabilityState, string> = {
  "context-assembling": "Context assembling",
  "awaiting-data": "Waiting for connected data",
  unavailable: "Intelligence unavailable",
  ready: "Ready",
  "missing-evidence": "More evidence required",
  "high-confidence": "Ready",
  "risk-detected": "Risk detected",
  proposed: "Action proposed",
  "approval-required": "Ready for review",
  executing: "Execution in progress",
  complete: "Complete",
};

export function EntityIntelligence({ intelligence }: { intelligence: Intelligence }) {
  const { state } = intelligence;
  const isPending =
    state === "context-assembling" || state === "awaiting-data" || state === "unavailable";
  const isRisk = state === "risk-detected";

  if (isPending) {
    return (
      <section className="rounded-xl border border-border bg-card p-4">
        <h2 className="text-sm font-semibold text-foreground flex items-center gap-2 mb-3">
          <Sparkles className="w-4 h-4 text-primary" />
          Intelligence
        </h2>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          {state === "unavailable" ? (
            <span>{STATE_LABELS[state]}</span>
          ) : (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>{STATE_LABELS[state]}</span>
            </>
          )}
        </div>
      </section>
    );
  }

  return (
    <section
      className={`rounded-xl border bg-card p-4 space-y-3 ${
        isRisk ? "border-red-500/30" : "border-border"
      }`}
    >
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-foreground flex items-center gap-2">
          <Sparkles className={`w-4 h-4 ${isRisk ? "text-red-500" : "text-primary"}`} />
          Intelligence
        </h2>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5">
            <div className="h-1 w-16 rounded-full bg-muted overflow-hidden">
              <div
                className="h-full rounded-full bg-primary"
                style={{ width: `${Math.round(intelligence.confidence * 100)}%` }}
              />
            </div>
            <span className="text-xs text-muted-foreground tabular-nums">
              {Math.round(intelligence.confidence * 100)}% confidence
            </span>
          </div>
          {isRisk && (
            <span className="flex items-center gap-1 rounded-md bg-red-500/10 px-2 py-0.5 text-xs font-medium text-red-600 dark:text-red-400">
              <AlertTriangle className="w-3 h-3" />
              Risk
            </span>
          )}
        </div>
      </div>

      <div className="space-y-2 text-sm">
        {intelligence.qualification && (
          <div>
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
              Qualification
            </span>
            <p className="mt-0.5 text-foreground text-pretty">{intelligence.qualification}</p>
          </div>
        )}
        {intelligence.problem && (
          <div>
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
              Problem
            </span>
            <p className="mt-0.5 text-foreground text-pretty">{intelligence.problem}</p>
          </div>
        )}
        {intelligence.currentSolution && (
          <div>
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
              Current solution
            </span>
            <p className="mt-0.5 text-muted-foreground text-pretty">
              {intelligence.currentSolution}
            </p>
          </div>
        )}
        {intelligence.nextBestAction && (
          <div className="rounded-lg bg-primary/5 border border-primary/20 px-3 py-2">
            <span className="text-xs font-medium text-primary uppercase tracking-wide">
              Next best action
            </span>
            <p className="mt-0.5 text-foreground text-pretty">{intelligence.nextBestAction}</p>
          </div>
        )}
      </div>

      <EvidencePanel evidence={intelligence.evidence} gaps={intelligence.gaps} />
    </section>
  );
}

// ─── 5. Governed Actions ──────────────────────────────────────────────────────

function ProposalCard({
  proposal,
  onApprove,
  onReject,
}: {
  proposal: Proposal;
  onApprove: () => void;
  onReject: () => void;
}) {
  const isExecuting = proposal.status === "executing";
  const isComplete = proposal.status === "complete";
  const isRejected = proposal.status === "rejected";
  const isPending = proposal.status === "pending";

  return (
    <div
      className={`rounded-xl border p-4 space-y-3 ${
        proposal.requiresApproval && isPending
          ? "border-amber-500/30 bg-amber-500/5"
          : "border-border bg-card"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-semibold text-foreground text-sm text-balance">{proposal.title}</p>
          <p className="mt-1 text-sm text-muted-foreground text-pretty">{proposal.description}</p>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <div className="flex items-center gap-1.5">
            <div className="h-1 w-12 rounded-full bg-muted overflow-hidden">
              <div
                className="h-full rounded-full bg-primary"
                style={{ width: `${Math.round(proposal.confidence * 100)}%` }}
              />
            </div>
            <span className="text-xs text-muted-foreground tabular-nums">
              {Math.round(proposal.confidence * 100)}%
            </span>
          </div>
        </div>
      </div>

      {proposal.policyLabel && (
        <div className="flex items-center gap-1.5 text-xs text-amber-600 dark:text-amber-400">
          <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
          {proposal.policyLabel}
        </div>
      )}

      {/* State display */}
      {isExecuting && (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
          Execution in progress
        </div>
      )}
      {isComplete && (
        <div className="flex items-center gap-2 text-sm text-emerald-600 dark:text-emerald-400">
          <CheckCircle2 className="w-3.5 h-3.5" />
          Complete
        </div>
      )}
      {isRejected && (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <ShieldX className="w-3.5 h-3.5" />
          Rejected
        </div>
      )}

      {/* Actions */}
      {isPending && (
        <div className="flex items-center gap-2">
          {proposal.requiresApproval ? (
            <>
              <button
                type="button"
                onClick={onApprove}
                className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-2 text-sm font-medium text-primary-foreground hover:opacity-90"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                Approve
              </button>
              <button
                type="button"
                onClick={onReject}
                className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-2 text-sm font-medium text-foreground hover:bg-muted"
              >
                <ShieldX className="w-3.5 h-3.5" />
                Reject
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={onApprove}
              className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-2 text-sm font-medium text-primary-foreground hover:opacity-90"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              Execute
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export function EntityActions({
  proposals,
  onApprove,
  onReject,
}: {
  proposals: Proposal[];
  onApprove: (proposalId: string) => void;
  onReject: (proposalId: string) => void;
}) {
  if (proposals.length === 0) return null;

  return (
    <section className="rounded-xl border border-border bg-card p-4 space-y-3">
      <h2 className="text-sm font-semibold text-foreground flex items-center gap-2">
        <CheckCircle2 className="w-4 h-4" />
        Proposed Actions
        {proposals.some((p) => p.requiresApproval && p.status === "pending") && (
          <span className="rounded-full bg-amber-500/10 px-2 py-0.5 text-xs font-medium text-amber-600 dark:text-amber-400">
            Requires approval
          </span>
        )}
      </h2>
      {proposals.map((p) => (
        <ProposalCard
          key={p.id}
          proposal={p}
          onApprove={() => onApprove(p.id)}
          onReject={() => onReject(p.id)}
        />
      ))}
    </section>
  );
}

// ─── Contextual Continuity ───────────────────────────────────────────────────

/**
 * Shared entity details predate the workspace shell, so this compatibility
 * surface uses the provider's public focus event rather than assuming every
 * historical consumer is already wrapped in React context. A Cognitive Canvas
 * host receives it and resolves the authoritative context server-side.
 */
function entityGuidanceSurface(entity: Entity): string {
  return workbenchSurfaceForEntity(entity.type);
}

/**
 * The legacy preview can render these primitives outside the new workspace
 * shell. Delay mounting TwinPlacement until the provider has announced an
 * active Cognitive Canvas, keeping that preview usable while new shells get
 * the same inline guidance as every other domain.
 */
function useCognitiveCanvasAvailability(): boolean {
  const [available, setAvailable] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const syncAvailability = () => {
      setAvailable(document.documentElement.dataset.iwCognitiveCanvas === "active");
    };

    syncAvailability();
    const frame = window.requestAnimationFrame(syncAvailability);
    return () => window.cancelAnimationFrame(frame);
  }, []);

  return available;
}

/**
 * Compatibility export for existing entity compositions. It no longer creates
 * a persistent "Your Twin" control surface. It publishes focused work and
 * renders only Bridge-grounded guidance at the entity detail location.
 */
export function TwinVerbs({ entity }: { entity: Entity }) {
  const cognitiveCanvasAvailable = useCognitiveCanvasAvailability();

  useEffect(() => {
    if (typeof window === "undefined") return;

    const frame = window.requestAnimationFrame(() => {
      window.dispatchEvent(
        new CustomEvent("iw:workspace-focus", {
          detail: {
            route: window.location.pathname,
            viewId: `entity.${entity.type}`,
            contextType: entity.type,
            contextId: entity.id,
            entityType: entity.type,
            entityId: entity.id,
            eventType: "entity.focused",
            metadata: {
              entityName: entity.name,
              workState: entity.stage,
              source: entity.source,
              fitScore: entity.type === "lead" ? entity.score?.value : undefined,
            },
          },
        })
      );
    });

    return () => window.cancelAnimationFrame(frame);
  }, [entity.id, entity.name, entity.score?.value, entity.source, entity.stage, entity.type]);

  if (!cognitiveCanvasAvailable) return null;

  return <TwinPlacement surface={entityGuidanceSurface(entity)} anchor={entity.id} maxItems={1} />;
}

// ─── Re-export Proposal type for consumers ────────────────────────────────────
export type { Proposal };
