"use client";

/**
 * Work entity detail — Business Context hierarchy (ADR-2026-09-24-01).
 *
 * Renders the governed Work state in the canonical hierarchy:
 *   WHY THIS EXISTS  → Goal / Objective
 *   WHY IT MATTERS   → KPI / Target / Impact
 *   CURRENT STATE    → Resolved / Attention Required / Blocked
 *   ATTENTION        → Signal / deviation / risk
 *   WORK             → Finding, Owner, Progress, Dependencies, Next step
 *   TWIN             → Explanation, Proposal, Suggested action
 *   EVIDENCE         → Verification / observations
 *   SOURCE           → Native source system references
 *
 * Flow: POST /api/twin/propose {work_id} → render intent/rationale/
 * governance/uses → human confirms → POST the returned prepare_body to
 * /api/handoff/prepare → follow GET /api/handoff/{id}/state → on terminal
 * outcome, router.refresh() re-reads the authorized projection — Spine
 * (not the handoff response) is the UI authority for Work state.
 */

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Target,
  Activity,
  AlertTriangle,
  FileText,
  Bot,
  CheckCircle2,
  Clock,
  ArrowRight,
  ExternalLink,
  Shield,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { AuthorizedSpineEntity } from "./domain-view-shell";

interface TwinProposal {
  proposal_id: string;
  intent: string;
  rationale: string;
  capabilities: string[];
  resolved_routes: { capabilityId: string; provider: string; adapter: string }[];
  governance: { approval: "auto_read" | "requires_approval" | string; note: string };
  prepare_body: Record<string, unknown>;
}

interface HandoffState {
  package_id: string;
  state: string;
  adapter_target?: string;
}

type Phase =
  | { kind: "loading" }
  | { kind: "proposal"; proposal: TwinProposal }
  | { kind: "unavailable"; message: string }
  | { kind: "executing"; handoff: HandoffState }
  | { kind: "terminal"; handoff: HandoffState };

const TERMINAL = new Set(["COMPLETED", "FAILED", "CANCELLED"]);
const POLL_MS = 3000;

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function asStringArray(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((v): v is string => typeof v === "string") : [];
}

function Section({
  icon: Icon,
  label,
  children,
  className,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("space-y-2", className)}>
      <div className="flex items-center gap-2">
        <Icon className="h-4 w-4 text-muted-foreground" />
        <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          {label}
        </h3>
      </div>
      <div className="pl-6">{children}</div>
    </section>
  );
}

const STATUS_META: Record<string, { label: string; color: string; icon: typeof CheckCircle2 }> = {
  resolved: { label: "Resolved", color: "text-emerald-600 bg-emerald-500/10 border-emerald-500/20", icon: CheckCircle2 },
  in_progress: { label: "In Progress", color: "text-blue-600 bg-blue-500/10 border-blue-500/20", icon: Activity },
  attention_required: { label: "Attention Required", color: "text-amber-600 bg-amber-500/10 border-amber-500/20", icon: AlertTriangle },
  blocked: { label: "Blocked", color: "text-red-600 bg-red-500/10 border-red-500/20", icon: AlertTriangle },
};

export function WorkEntityDetail({
  entity,
  evidenceEntities,
}: {
  entity: AuthorizedSpineEntity;
  evidenceEntities: AuthorizedSpineEntity[];
}) {
  const router = useRouter();
  const [phase, setPhase] = useState<Phase>({ kind: "loading" });
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const data = entity.metadata;
  const objective = typeof data.objective === "string" ? data.objective : null;
  const finding = typeof data.finding === "string" ? data.finding : null;
  const status = typeof entity.status === "string" ? entity.status : null;
  const evidenceRefs = asStringArray(data.evidence_refs);
  const lastExecution = asRecord(data.last_execution);
  const lastVerification = asRecord(data.last_verification);
  const lastReconciledAt =
    typeof data.last_reconciled_at === "string" ? data.last_reconciled_at : null;
  const verificationState =
    lastVerification && typeof lastVerification.state === "string"
      ? lastVerification.state
      : null;
  const evidenceById = new Map(evidenceEntities.map((e) => [e.id, e]));

  // Fetch the Twin proposal for this Work entity.
  useEffect(() => {
    let cancelled = false;
    setPhase({ kind: "loading" });
    fetch("/api/twin/propose", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ work_id: entity.id }),
    })
      .then(async (res) => {
        const body = (await res.json().catch(() => null)) as {
          proposal?: TwinProposal;
          error?: string;
          detail?: string;
        } | null;
        if (cancelled) return;
        if (res.ok && body?.proposal) {
          setPhase({ kind: "proposal", proposal: body.proposal });
        } else {
          setPhase({
            kind: "unavailable",
            message:
              body?.error || body?.detail || `Twin proposal unavailable (${res.status})`,
          });
        }
      })
      .catch(() => {
        if (!cancelled) setPhase({ kind: "unavailable", message: "Twin proposal unavailable." });
      });
    return () => {
      cancelled = true;
    };
  }, [entity.id]);

  // Follow the handoff state machine while a package is executing.
  const executingPackageId = phase.kind === "executing" ? phase.handoff.package_id : null;
  useEffect(() => {
    if (!executingPackageId) return;
    const packageId = executingPackageId;
    const poll = async () => {
      try {
        const res = await fetch(`/api/handoff/${packageId}/state`, { cache: "no-store" });
        if (!res.ok) return;
        const body = (await res.json()) as { state?: string; adapter_target?: string };
        if (!body.state) return;
        if (TERMINAL.has(body.state)) {
          if (pollRef.current) clearInterval(pollRef.current);
          pollRef.current = null;
          setPhase({
            kind: "terminal",
            handoff: {
              package_id: packageId,
              state: body.state,
              adapter_target: body.adapter_target,
            },
          });
          router.refresh();
        } else {
          setPhase({
            kind: "executing",
            handoff: {
              package_id: packageId,
              state: body.state,
              adapter_target: body.adapter_target,
            },
          });
        }
      } catch {
        // Transient poll failure — the next interval retries.
      }
    };
    pollRef.current = setInterval(poll, POLL_MS);
    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
      pollRef.current = null;
    };
  }, [executingPackageId, router]);

  const confirm = (proposal: TwinProposal) => {
    setPhase({
      kind: "executing",
      handoff: { package_id: "", state: "preparing" },
    });
    fetch("/api/handoff/prepare", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(proposal.prepare_body),
    })
      .then(async (res) => {
        const body = (await res.json().catch(() => null)) as {
          package_id?: string;
          state?: string;
          adapter_target?: string;
          error?: string;
        } | null;
        if (res.ok && body?.package_id) {
          setPhase({
            kind: "executing",
            handoff: {
              package_id: body.package_id,
              state: body.state || "PROPOSED",
              adapter_target: body.adapter_target,
            },
          });
        } else {
          setPhase({
            kind: "unavailable",
            message: body?.error || `Handoff prepare failed (${res.status})`,
          });
        }
      })
      .catch(() => setPhase({ kind: "unavailable", message: "Handoff prepare unavailable." }));
  };

  const host =
    phase.kind === "executing" || phase.kind === "terminal"
      ? phase.handoff.adapter_target?.replace(/^host:/, "")
      : undefined;

  const statusKey = status?.toLowerCase().replace(/\s+/g, "_") ?? "";
  const statusInfo = STATUS_META[statusKey] ?? STATUS_META["in_progress"];
  const StatusIcon = statusInfo.icon;

  return (
    <div className="space-y-6 border-t pt-6" data-testid="work-entity-detail">
      {/* WHY THIS EXISTS */}
      {objective && (
        <Section icon={Target} label="Why this exists">
          <p className="text-sm text-foreground leading-relaxed">{objective}</p>
        </Section>
      )}

      {/* CURRENT STATE */}
      <Section icon={Activity} label="Current state">
        <div className="flex items-center gap-3">
          <span
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium",
              statusInfo.color
            )}
          >
            <StatusIcon className="h-3 w-3" />
            {statusInfo.label}
          </span>
          {lastReconciledAt && (
            <span className="text-xs text-muted-foreground">
              Last reconciled {new Date(lastReconciledAt).toLocaleString()}
            </span>
          )}
        </div>
      </Section>

      {/* WORK */}
      <Section icon={FileText} label="Work">
        <div className="space-y-2">
          {finding && (
            <div>
              <p className="text-xs text-muted-foreground">Finding</p>
              <p className="text-sm text-foreground">{finding}</p>
            </div>
          )}
          {!finding && (
            <p className="text-sm text-muted-foreground">No finding recorded.</p>
          )}
        </div>
      </Section>

      {/* TWIN — contextual, embedded in Work */}
      <section
        aria-label="Twin"
        className="space-y-3 rounded-lg border bg-primary/[0.02] p-4"
        data-testid="twin-proposal"
      >
        <div className="flex items-center gap-2">
          <Bot className="h-4 w-4 text-primary" />
          <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Twin
          </h3>
        </div>

        <div className="pl-6 space-y-3">
          {phase.kind === "loading" && (
            <p className="text-sm text-muted-foreground flex items-center gap-2">
              <Clock className="h-3 w-3 animate-spin" />
              Assembling proposal…
            </p>
          )}

          {phase.kind === "unavailable" && (
            <p className="text-sm text-muted-foreground">{phase.message}</p>
          )}

          {phase.kind === "proposal" && (
            <>
              <div>
                <p className="text-xs text-muted-foreground">Suggested action</p>
                <p className="text-sm font-medium text-foreground">{phase.proposal.intent}</p>
              </div>
              {phase.proposal.rationale && (
                <div>
                  <p className="text-xs text-muted-foreground">Explanation</p>
                  <p className="text-sm text-foreground">{phase.proposal.rationale}</p>
                </div>
              )}
              {phase.proposal.resolved_routes.length > 0 && (
                <div>
                  <p className="text-xs text-muted-foreground">Uses</p>
                  <p className="text-sm text-foreground">
                    {[...new Set(phase.proposal.resolved_routes.map((r) => r.provider))].join(
                      " · "
                    )}
                  </p>
                </div>
              )}
              <p className="text-xs text-muted-foreground">{phase.proposal.governance.note}</p>
              <button
                type="button"
                onClick={() => confirm(phase.proposal)}
                className="inline-flex items-center gap-2 rounded-md bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
              >
                <Shield className="h-3.5 w-3.5" />
                {phase.proposal.governance.approval === "auto_read"
                  ? "Verify"
                  : "Approve & run"}
              </button>
            </>
          )}

          {phase.kind === "executing" && (
            <div className="space-y-1">
              <p className="text-sm font-medium capitalize">
                {phase.handoff.state.toLowerCase().replace(/_/g, " ")}
                {host && <span className="text-muted-foreground"> via {host}</span>}
              </p>
              <p className="text-xs text-muted-foreground">
                Action sent — verifying outcome against observed provider state before this Work
                can complete.
              </p>
            </div>
          )}

          {phase.kind === "terminal" && (
            <div className="space-y-1">
              <p className="text-sm font-medium capitalize">
                {phase.handoff.state.toLowerCase()}
                {host && <span className="text-muted-foreground"> via {host}</span>}
              </p>
              <p className="text-xs text-muted-foreground">
                {verificationState === "reconciled" || verificationState === "promoted"
                  ? "Outcome verified and reconciled — refreshing projection…"
                  : verificationState === "partially_reconciled" ||
                      verificationState === "reconciliation_failed"
                    ? "Action acknowledged — expected outcome not confirmed. Needs reconciliation."
                    : phase.handoff.state === "COMPLETED"
                      ? "Handoff completed — verifying outcome before Work closure."
                      : "Outcome returned — awaiting independent verification."}
              </p>
            </div>
          )}
        </div>
      </section>

      {/* EVIDENCE */}
      <Section icon={CheckCircle2} label="Evidence">
        {evidenceRefs.length === 0 ? (
          <p className="text-sm text-muted-foreground">No verified executions yet.</p>
        ) : (
          <ul className="space-y-2">
            {evidenceRefs.map((ref) => {
              const ev = evidenceById.get(ref);
              const evData = ev ? asRecord(ev.metadata) : null;
              const evStatus =
                evData && typeof evData.status === "string" ? evData.status : null;
              const evHost =
                evData && typeof evData.host === "string" ? evData.host : null;
              const evObserved =
                evData && typeof evData.observed_at === "string"
                  ? evData.observed_at
                  : null;
              return (
                <li
                  key={ref}
                  className="flex items-center gap-3 rounded-md border bg-card p-2.5 text-sm"
                >
                  <CheckCircle2 className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="font-medium truncate">{ev?.name ?? ref}</p>
                    <p className="text-xs text-muted-foreground">
                      {[evHost, evObserved].filter(Boolean).join(" · ")}
                    </p>
                  </div>
                  {evStatus && (
                    <span
                      className={cn(
                        "shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium border",
                        evStatus === "host_reported_success"
                          ? "bg-blue-500/10 text-blue-600 border-blue-500/20"
                          : evStatus === "verified"
                            ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20"
                            : "bg-muted text-muted-foreground border-border"
                      )}
                    >
                      {evStatus.replace(/_/g, " ")}
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </Section>

      {/* SOURCE */}
      {lastExecution && (
        <Section icon={ExternalLink} label="Source">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            {lastExecution.host && (
              <span className="font-medium text-foreground">
                {String(lastExecution.host)}
              </span>
            )}
            {typeof lastExecution.status === "string" && (
              <>
                <ArrowRight className="h-3 w-3" />
                <span>{lastExecution.status}</span>
              </>
            )}
            {typeof lastExecution.observed_at === "string" && (
              <>
                <span>·</span>
                <span>{lastExecution.observed_at}</span>
              </>
            )}
          </div>
        </Section>
      )}
    </div>
  );
}
