/**
 * Account 360 — WorkbenchProjection synthesis surface (maturation-gated).
 *
 * Engineering reference for the browser projection contract — not the default
 * day-1 Work entry. Render a full story only when
 * `context.entitySynthesis.storyReady` is true; otherwise show blockers/coverage
 * (ADR-2026-10-06-02). This component renders ONLY from WorkbenchProjection; it
 * does not make component-specific API calls or read raw tables.
 *
 * Page anatomy (standard Workbench grammar):
 *   Context header → KPI/pulse strip → Main surface (signals/work/evidence)
 *   + Twin rail → Contextual action bar → Action outcome timeline
 *
 * Doctrine: the screen must let a user answer, within five seconds — what needs
 * attention, why it matters, whether the data is fresh/partial/restricted/stale,
 * what the evidence is, who owns the work, what action is available, and whether
 * an outcome is proposed/executing/acknowledged/verified/unresolved.
 */

"use client";

import type {
  WorkbenchProjection,
  KPIViewModel,
  SignalCard,
  WorkViewModel,
  ActionViewModel,
  ApprovalCard,
  ActionLifecycleState,
  EntitySynthesisReadiness,
  DomainCoverage,
} from "@spineworkspace/contracts";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  FileText,
  Loader2,
  ShieldAlert,
  Sparkles,
  User,
} from "lucide-react";

// ─── Status presentation ─────────────────────────────────────────────────────

const kpiStatusColor: Record<KPIViewModel["status"], string> = {
  healthy: "var(--iw-success)",
  at_risk: "var(--iw-warning)",
  critical: "var(--iw-danger)",
  unknown: "var(--muted-foreground)",
};

/* Text on card surfaces needs AA contrast — the accent tokens are for the
   status dot/borders; these foreground variants clear 4.5:1. */
const kpiStatusTextColor: Record<KPIViewModel["status"], string> = {
  healthy: "var(--iw-success-fg)",
  at_risk: "var(--iw-warning-fg)",
  critical: "var(--iw-danger-fg)",
  unknown: "var(--muted-foreground)",
};

const kpiStatusLabel: Record<KPIViewModel["status"], string> = {
  healthy: "Healthy",
  at_risk: "Needs attention",
  critical: "Critical",
  unknown: "Unknown",
};

/**
 * Action lifecycle states must NEVER be inferred from color alone. Each uses a
 * readable label + status icon + next-step explanation. Provider acknowledged is
 * NOT verified completion.
 */
const actionStatePresentation: Record<
  ActionLifecycleState,
  { label: string; icon: React.ReactNode; tone: string }
> = {
  proposed: {
    label: "Draft prepared — review before sending",
    icon: <FileText className="w-3.5 h-3.5" />,
    tone: "text-muted-foreground",
  },
  awaiting_approval: {
    label: "Waiting for approval",
    icon: <Clock className="w-3.5 h-3.5" />,
    tone: "text-iw-gold-light",
  },
  executing: {
    label: "Executing…",
    icon: <Loader2 className="w-3.5 h-3.5 animate-spin" />,
    tone: "text-iw-slate-mid",
  },
  provider_acknowledged: {
    label: "Provider received — checking result",
    icon: <CheckCircle2 className="w-3.5 h-3.5" />,
    tone: "text-iw-slate-mid",
  },
  verified: {
    label: "Verified",
    icon: <CheckCircle2 className="w-3.5 h-3.5" />,
    tone: "text-iw-forest-bright",
  },
  unresolved: {
    label: "Could not confirm the result yet",
    icon: <ShieldAlert className="w-3.5 h-3.5" />,
    tone: "text-iw-gold-light",
  },
};

const freshnessLabel: Record<string, string> = {
  current: "Fresh",
  stale: "Stale",
  partial: "Partial",
  unknown: "Unknown",
};

const freshnessTone: Record<string, string> = {
  current: "text-iw-forest-bright",
  stale: "text-iw-gold-light",
  partial: "text-iw-gold-light",
  unknown: "text-muted-foreground",
};

// ─── Maturation gate (ADR-2026-10-06-02) ─────────────────────────────────────

function coverageSummary(coverage: DomainCoverage[]): {
  gaps: DomainCoverage[];
  conflicts: DomainCoverage[];
} {
  const gaps = coverage.filter((c) => c.coverage !== "met");
  const conflicts = coverage.filter((c) => c.coverage === "unresolved");
  return { gaps, conflicts };
}

export function EntitySynthesisReadinessPanel({
  synthesis,
  freshness,
  coverage,
  accountName,
  surfaceLabel = "Account Overview",
  coverageReason,
}: {
  synthesis?: EntitySynthesisReadiness;
  freshness: WorkbenchProjection["context"]["freshness"];
  coverage: DomainCoverage[];
  accountName?: string;
  surfaceLabel?: string;
  coverageReason?: string;
}) {
  const { gaps, conflicts } = coverageSummary(coverage);
  const pct =
    synthesis?.bindingCoverage != null
      ? Math.round(synthesis.bindingCoverage * 100)
      : gaps.length === 0
        ? 100
        : Math.max(
            0,
            Math.round(
              ((coverage.length - gaps.length) / Math.max(coverage.length, 1)) * 100
            )
          );

  return (
    <div
      role="region"
      aria-label="Account story building context"
      data-testid="entity-synthesis-readiness"
      className="h-full overflow-y-auto p-6 max-w-3xl mx-auto space-y-6"
    >
      <header className="border-b border-border pb-4">
        <h1 className="text-xl font-semibold">{surfaceLabel}</h1>
        <p className="text-sm text-muted-foreground mt-1">
          {accountName
            ? `Cross-domain context for ${accountName} is not substantiated yet.`
            : "Cross-domain context is not substantiated yet."}
          {coverageReason ??
            " Connect sources and resolve gaps before treating this view as Account 360."}
        </p>
        <p className="text-xs text-muted-foreground mt-2">
          Stage: <span className="font-medium text-foreground">{synthesis?.stage ?? "visibility"}</span>
          {" · "}
          Freshness:{" "}
          <span className={`font-medium ${freshnessTone[freshness] ?? ""}`}>
            {freshnessLabel[freshness] ?? freshness}
          </span>
        </p>
      </header>

      <div className="rounded-xl border border-border bg-card p-4">
        <p className="text-sm font-medium">Account story readiness</p>
        <p className="text-2xl font-semibold mt-1" data-testid="binding-coverage-pct">
          {pct}%
        </p>
        <p className="text-xs text-muted-foreground mt-1">
          {synthesis?.storyReady
            ? "Ready for synthesis"
            : "Partial — operational views (CS Today, lists, My Work) remain the day-1 entry."}
        </p>
      </div>

      {(synthesis?.blockers.length ?? 0) > 0 && (
        <section>
          <h2 className="text-sm font-semibold mb-2">What is missing</h2>
          <ul className="space-y-2">
            {(synthesis?.blockers ?? []).map((b) => (
              <li
                key={b.code}
                className="rounded-lg border border-border bg-muted/30 px-3 py-2 text-sm"
              >
                <p className="font-medium">{b.message}</p>
                {b.remediationHref ? (
                  <a href={b.remediationHref} className="text-xs text-primary hover:underline mt-1 inline-block">
                    Remediate
                  </a>
                ) : null}
              </li>
            ))}
          </ul>
        </section>
      )}

      {coverage.length > 0 && (
        <section>
          <h2 className="text-sm font-semibold mb-2">Coverage by domain</h2>
          <ul className="space-y-1.5 text-sm">
            {coverage.map((row) => (
              <li
                key={row.domain}
                className="flex justify-between gap-4 rounded-md border border-border/60 px-2 py-1.5"
              >
                <span>{row.domain}</span>
                <span className="text-muted-foreground capitalize">{row.coverage.replaceAll("_", " ")}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {conflicts.length > 0 && (
        <section data-testid="synthesis-conflicts">
          <h2 className="text-sm font-semibold mb-2">Unresolved conflicts</h2>
          <p className="text-xs text-muted-foreground mb-2">
            {conflicts.length} domain(s) need reconciliation before a trusted synthesis.
          </p>
        </section>
      )}

      {gaps.length > 0 && (synthesis?.blockers.length ?? 0) === 0 && (
        <p className="text-sm text-muted-foreground">
          {gaps.length} coverage gap(s) — connect or refresh sources in Platform → Connected Ecosystem.
        </p>
      )}
    </div>
  );
}

// ─── Component ───────────────────────────────────────────────────────────────

export function Account360View({ projection }: { projection: WorkbenchProjection }) {
  const synthesis = projection.context.entitySynthesis;
  const coverage = projection.context.projectionCoverage;
  const surfaceLabel = coverage?.displayLabel ?? "Account Overview";
  const claimSubstantiated = coverage?.claimSubstantiated ?? synthesis?.storyReady ?? false;

  if (!claimSubstantiated) {
    const account = projection.entities.find((e) => e.entityType === "account");
    return (
      <EntitySynthesisReadinessPanel
        synthesis={synthesis}
        freshness={projection.context.freshness}
        coverage={projection.context.coverage}
        accountName={account?.displayName}
        surfaceLabel={surfaceLabel}
        coverageReason={coverage?.reason}
      />
    );
  }

  const account = projection.entities.find((e) => e.entityType === "account");
  const pendingApprovals = projection.approvals.filter((a) => a.status === "pending");

  return (
    <div
      role="region"
      aria-label={`${surfaceLabel} workbench`}
      tabIndex={0}
      className="h-full overflow-y-auto p-6 space-y-6 max-w-7xl mx-auto"
    >
      {/* Context header */}
      <div data-testid="workbench-context-header" className="border-b border-border pb-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-wider text-muted-foreground mb-1">{surfaceLabel}</p>
            <h1 className="text-xl font-semibold">{account?.displayName ?? "Account"}</h1>
            <p className="text-sm text-muted-foreground">
              {String(account?.fields?.industry ?? "")} · Owner:{" "}
              {String(account?.fields?.owner ?? "—")} · Renewal:{" "}
              {String(account?.fields?.daysToRenewal ?? "—")} days
            </p>
          </div>
          <div className="text-right">
            <span
              data-testid="freshness-indicator"
              className={`text-xs font-medium ${freshnessTone[projection.context.freshness] ?? "text-muted-foreground"}`}
            >
              {freshnessLabel[projection.context.freshness] ?? projection.context.freshness}
            </span>
            <p className="text-[11px] text-muted-foreground">
              {projection.context.coverage.filter((c) => c.coverage !== "met").length > 0
                ? `${projection.context.coverage.filter((c) => c.coverage !== "met").length} coverage gap(s)`
                : "Full coverage"}
            </p>
          </div>
        </div>
      </div>

      {/* KPI / pulse strip */}
      <div data-testid="kpi-strip" className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {projection.kpis.map((kpi) => (
          <div
            key={kpi.kpiId}
            data-testid={`kpi-card-${kpi.kpiId}`}
            className="rounded-xl border border-border bg-card p-4"
          >
            <div className="flex items-center justify-between mb-1">
              <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
                {kpi.name}
              </span>
              <span
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: kpiStatusColor[kpi.status] }}
              />
            </div>
            <p className="text-sm font-semibold" style={{ color: kpiStatusTextColor[kpi.status] }}>
              {String(kpi.value)}
            </p>
            <p
              className="text-[11px] font-medium mt-0.5"
              style={{ color: kpiStatusTextColor[kpi.status] }}
            >
              {kpiStatusLabel[kpi.status]}
            </p>
            {kpi.explanation && (
              <p className="text-[11px] text-muted-foreground mt-1">{kpi.explanation}</p>
            )}
            {kpi.coverageOrLimitation && (
              <p className="text-[11px] text-iw-gold-light mt-1">⚠ {kpi.coverageOrLimitation}</p>
            )}
            {kpi.evidenceRef && (
              <button
                data-testid="evidence-link"
                className="text-[11px] text-primary mt-1 hover:underline"
              >
                View evidence
              </button>
            )}
          </div>
        ))}
        {projection.kpis.length === 0 && (
          <div className="col-span-3 rounded-xl border border-dashed border-border p-4 text-center text-sm text-muted-foreground">
            No KPIs in this context.
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main operational surface */}
        <div data-testid="work-surface" className="lg:col-span-2 space-y-6">
          {/* Signals */}
          {projection.signals.length > 0 && (
            <section>
              <h2 className="text-sm font-semibold flex items-center gap-2 mb-2">
                <AlertTriangle className="w-4 h-4 text-iw-gold-light" /> Signals
              </h2>
              <div className="space-y-2">
                {projection.signals.map((s) => (
                  <div
                    key={s.signalId}
                    data-testid="signal-card"
                    className="rounded-lg border border-border bg-card p-3"
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium">{s.title}</p>
                      <div className="flex items-center gap-2">
                        {s.lifecycle && (
                          <span
                            data-testid="signal-lifecycle"
                            className="text-[10px] uppercase font-medium text-muted-foreground"
                          >
                            {s.lifecycle.replaceAll("_", " ")}
                          </span>
                        )}
                        <span className="text-[10px] uppercase font-semibold text-iw-red">
                          {s.severity}
                        </span>
                      </div>
                    </div>
                    {s.description && (
                      <p className="text-xs text-muted-foreground mt-1">{s.description}</p>
                    )}
                    {(s.coverage || s.quality) && (
                      <p
                        data-testid="signal-evidence-basis"
                        className="text-[10px] text-muted-foreground mt-1"
                      >
                        Evidence: {[s.coverage, s.quality].filter(Boolean).join(" · ")}
                      </p>
                    )}
                    {s.linkedWork && (
                      <div
                        data-testid="signal-linked-work"
                        className="mt-2 rounded border border-border/60 bg-muted/30 px-2 py-1.5"
                      >
                        <p className="text-xs font-medium">{s.linkedWork.title ?? "Linked work"}</p>
                        <p className="text-[10px] text-muted-foreground">
                          {s.linkedWork.ownerId ? `Owner: ${s.linkedWork.ownerId}` : "Unassigned"}
                          {s.linkedWork.status ? ` · ${s.linkedWork.status}` : ""}
                          {s.linkedWork.verificationState
                            ? ` · ${s.linkedWork.verificationState.replaceAll("_", " ")}`
                            : ""}
                        </p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Current Work */}
          <section>
            <h2 className="text-sm font-semibold flex items-center gap-2 mb-2">
              <User className="w-4 h-4" /> Current Work
            </h2>
            {projection.work.length === 0 ? (
              <div className="rounded-lg border border-dashed border-border p-4 text-sm text-muted-foreground">
                No open work for this account.
              </div>
            ) : (
              <div className="space-y-2">
                {projection.work.map((w) => (
                  <div
                    key={w.workId}
                    data-testid="work-item"
                    className="rounded-lg border border-border bg-card p-3 flex items-center justify-between"
                  >
                    <div>
                      <p className="text-sm font-medium">{w.title}</p>
                      <p className="text-[11px] text-muted-foreground">
                        <span data-testid="owner-label">Owner: {w.owner}</span>
                        {w.dueDate ? ` · Due ${w.dueDate}` : ""}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-medium">{w.status}</p>
                      {w.approvalState && w.approvalState !== "none" && (
                        <p data-testid="approval-state" className="text-[10px] text-iw-gold-light">
                          {w.approvalState}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Evidence */}
          {projection.evidence.length > 0 && (
            <section>
              <h2 className="text-sm font-semibold flex items-center gap-2 mb-2">
                <FileText className="w-4 h-4" /> Evidence
              </h2>
              <div className="space-y-2">
                {projection.evidence.map((e) => (
                  <div key={e.evidenceId} className="rounded-lg border border-border bg-card p-3">
                    <p className="text-sm font-medium">{e.title}</p>
                    {e.summary && (
                      <p className="text-xs text-muted-foreground mt-0.5">{e.summary}</p>
                    )}
                    <p className="text-[10px] text-muted-foreground mt-1">
                      {e.source}
                      {e.observedAt ? ` · ${e.observedAt}` : ""}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>

        {/* Twin rail — contextual, not a detached chatbot */}
        <aside data-testid="twin-rail" className="space-y-4">
          <div className="rounded-xl border border-border bg-card p-4">
            <h2 className="text-sm font-semibold flex items-center gap-2 mb-2">
              <Sparkles className="w-4 h-4 text-iw-slate-mid" /> Twin
            </h2>
            {projection.twin.whatChanged && (
              <p className="text-xs mb-2">
                <span className="font-medium">What changed: </span>
                {projection.twin.whatChanged}
              </p>
            )}
            {projection.twin.whyItMatters && (
              <p className="text-xs text-muted-foreground mb-2">{projection.twin.whyItMatters}</p>
            )}
            {projection.twin.preparedNextStep && (
              <p className="text-xs mt-2 border-t border-border pt-2">
                {projection.twin.preparedNextStep}
              </p>
            )}
            {projection.twin.recommendationReady && (
              <button className="mt-3 w-full text-xs font-medium px-3 py-1.5 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90">
                Review plan
              </button>
            )}
          </div>
        </aside>
      </div>

      {/* Actions — permitted vs restricted must be visually distinct */}
      {projection.actions.length > 0 && (
        <section data-testid="action-bar" className="border-t border-border pt-4">
          <h2 className="text-sm font-semibold mb-2">Actions</h2>
          <div className="flex flex-wrap gap-2">
            {projection.actions.map((a) => (
              <button
                key={a.actionId}
                data-testid={a.permitted ? "action-allowed" : "action-restricted"}
                disabled={!a.permitted}
                title={a.restrictionReason}
                className={`flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg border ${
                  a.permitted
                    ? "bg-primary text-primary-foreground hover:bg-primary/90 border-primary"
                    : "bg-muted text-muted-foreground border-dashed border-border cursor-not-allowed"
                }`}
              >
                {a.label}
                {!a.permitted && <ShieldAlert className="w-3 h-3" />}
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Approval / execution / verification timeline */}
      {(projection.approvals.length > 0 || projection.actions.length > 0) && (
        <section data-testid="action-outcome-timeline" className="border-t border-border pt-4">
          <h2 className="text-sm font-semibold mb-2">Outcome timeline</h2>
          <div className="space-y-2">
            {projection.approvals.map((a) => (
              <ApprovalRow key={a.approvalId} approval={a} />
            ))}
            {projection.actions.map((a) => (
              <ActionRow key={a.actionId} action={a} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function ApprovalRow({ approval }: { approval: ApprovalCard }) {
  return (
    <div className="flex items-center justify-between rounded-lg border border-border bg-card p-3">
      <p className="text-xs font-medium">{approval.title}</p>
      <span className="text-[10px] uppercase font-semibold text-iw-gold-light">
        {approval.status === "pending" ? "Waiting for approval" : approval.status}
      </span>
    </div>
  );
}

function ActionRow({ action }: { action: ActionViewModel }) {
  const p = actionStatePresentation[action.lifecycleState];
  return (
    <div className="flex items-center justify-between rounded-lg border border-border bg-card p-3">
      <p className="text-xs font-medium">{action.label}</p>
      <span
        data-testid={`action-state-${action.lifecycleState}`}
        className={`flex items-center gap-1.5 text-[10px] font-semibold ${p.tone}`}
      >
        {p.icon}
        {action.executionStatus ?? p.label}
      </span>
    </div>
  );
}

export default Account360View;
