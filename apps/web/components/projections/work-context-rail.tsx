"use client";

/**
 * Work context rail — the right-hand pane of the three-pane workbench.
 *
 * Everything rendered here comes from the authorized projection payload and
 * the active context bundle: the related goal, the KPIs this view answers to,
 * recent evidence, and Twin proposals awaiting decision. Sections render
 * honest empty states rather than disappearing, so a fresh workspace still
 * shows the shape of what will arrive.
 */

import type { ActiveContextBundle } from "@spineworkspace/context-contracts";
import { Sparkles, Clock3, FileText, Target, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import type {
  AuthorizedProjectionPayload,
  AuthorizedProposal,
} from "@/components/projections/domain-view-shell";
import type { ContextActionOwner } from "@/components/context-actions/context-action-slot";

function railDate(iso: string | undefined): string {
  if (!iso) return "";
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
}

function StatusPill({ tone, children }: { tone: "warn" | "info" | "neutral" | "ok"; children: React.ReactNode }) {
  const tones = {
    warn: "bg-[var(--iw-warning-fill)] text-[var(--iw-warning-text)]",
    info: "bg-[var(--iw-info-fill)] text-[var(--iw-info-text)]",
    neutral: "bg-muted text-muted-foreground",
    ok: "bg-[var(--iw-success-fill)] text-[var(--iw-success-text)]",
  } as const;
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium", tones[tone])}>
      {children}
    </span>
  );
}

function KpiStrip({ bundle }: { bundle: ActiveContextBundle }) {
  const kpis = bundle.businessContext?.kpis ?? [];
  if (kpis.length === 0) return null;
  return (
    <section aria-label="Key indicators" className="grid gap-3 border-y border-border py-4 sm:grid-cols-3">
      {kpis.slice(0, 3).map((kpi) => (
        <div key={kpi.label} className="flex items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--iw-info-fill)] text-primary" aria-hidden="true">
            <Target className="size-4" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-foreground">{kpi.label}</p>
            <p className="text-xs text-muted-foreground">
              <span className="font-display text-base font-semibold text-foreground">
                {String(kpi.currentValue)}
              </span>
              {kpi.unit ? ` ${kpi.unit}` : ""}
            </p>
          </div>
        </div>
      ))}
    </section>
  );
}

function ProposalSection({
  proposal,
  onApprove,
}: {
  proposal: AuthorizedProposal;
  onApprove?: (proposalId: string, owner: ContextActionOwner) => void;
}) {
  const pending = proposal.status === "pending";
  return (
    <section aria-label="Twin prepared" className="rounded-lg border border-border bg-[var(--iw-primary-soft)] p-4">
      <header className="flex items-center justify-between gap-2">
        <p className="flex items-center gap-1.5 text-sm font-semibold text-primary">
          <Sparkles aria-hidden="true" className="size-4" />
          Twin prepared
        </p>
        <StatusPill tone={pending ? "warn" : "neutral"}>
          {pending ? "Prepared for your review" : proposal.status}
        </StatusPill>
      </header>
      <h3 className="mt-3 font-display text-lg font-semibold tracking-tight text-foreground">
        {proposal.title}
      </h3>
      <p className="mt-1 text-sm leading-relaxed text-muted-foreground text-pretty">
        {proposal.description}
      </p>
      <p className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground">
        <Clock3 aria-hidden="true" className="size-3.5" />
        {pending
          ? `Approval required before execution — expires ${railDate(proposal.expires_at)}`
          : `Updated ${railDate(proposal.created_at)}`}
      </p>
      {pending && onApprove ? (
        <button
          type="button"
          onClick={() =>
            onApprove(proposal.id, { kind: proposal.owner.kind, id: proposal.owner.id } as ContextActionOwner)
          }
          className="mt-3 min-h-10 w-full rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          Review plan
        </button>
      ) : null}
    </section>
  );
}

export function WorkContextRail({
  payload,
  activeContext,
  onApproveProposal,
}: {
  payload: AuthorizedProjectionPayload;
  activeContext: ActiveContextBundle | null;
  onApproveProposal?: (proposalId: string, owner: ContextActionOwner) => void;
}) {
  const { workbench, metadata } = payload;
  const business = activeContext?.businessContext;
  const pendingProposal = workbench.twinContext?.recent_proposals?.find((p) => p.status === "pending");
  const signals = (workbench.signals ?? []).filter((s) => !s.acknowledged);
  const evidence = (workbench.timeline ?? []).slice(0, 3);

  return (
    <aside
      aria-label="Business context"
      className="hidden w-80 shrink-0 flex-col gap-5 overflow-y-auto border-l border-border bg-card px-5 py-6 xl:flex"
    >
      {pendingProposal ? (
        <ProposalSection proposal={pendingProposal} onApprove={onApproveProposal} />
      ) : null}

      <section aria-label="Related goal">
        <h2 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Business context
        </h2>
        {business?.goalLabel || business?.objectiveLabel ? (
          <div className="mt-3">
            <p className="font-display text-lg font-semibold tracking-tight text-foreground">
              {business.goalLabel ?? business.objectiveLabel}
            </p>
            {business.objectiveLabel && business.goalLabel ? (
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{business.objectiveLabel}</p>
            ) : null}
            {typeof business.priorityRank === "number" ? (
              <p className="mt-2">
                <StatusPill tone="info">Priority {business.priorityRank}</StatusPill>
              </p>
            ) : null}
          </div>
        ) : (
          <p className="mt-3 text-sm text-muted-foreground">
            No governed goal bound to this view yet — context assembles when work is linked to a goal.
          </p>
        )}
        <dl className="mt-4 space-y-2 border-t border-border pt-3 text-sm">
          <div className="flex items-baseline justify-between gap-3">
            <dt className="text-muted-foreground">Department</dt>
            <dd className="font-medium text-foreground">{workbench.department}</dd>
          </div>
          <div className="flex items-baseline justify-between gap-3">
            <dt className="text-muted-foreground">Projection</dt>
            <dd className="truncate font-medium text-foreground">{workbench.projection_id}</dd>
          </div>
          <div className="flex items-baseline justify-between gap-3">
            <dt className="text-muted-foreground">Assembled</dt>
            <dd className="font-medium text-foreground">{railDate(metadata.composed_at)}</dd>
          </div>
        </dl>
      </section>

      <section aria-label="Evidence">
        <h2 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Evidence</h2>
        {evidence.length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">No evidence attached to this work yet.</p>
        ) : (
          <ul className="mt-3 space-y-2">
            {evidence.map((event) => (
              <li key={event.id} className="flex items-start gap-2.5 rounded-md border border-border px-3 py-2">
                <FileText aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-foreground">{event.title}</p>
                  <p className="text-xs text-muted-foreground">
                    {event.type} · {railDate(event.timestamp)}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-label="Signals">
        <h2 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Signals{signals.length > 0 ? ` · ${signals.length}` : ""}
        </h2>
        {signals.length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">Nothing needs attention right now.</p>
        ) : (
          <ul className="mt-3 space-y-2">
            {signals.slice(0, 3).map((signal) => (
              <li key={signal.id} className="flex items-start gap-2.5 text-sm">
                <span
                  aria-hidden="true"
                  className={cn(
                    "mt-1.5 h-2 w-2 shrink-0 rounded-full",
                    signal.severity === "critical" || signal.severity === "high"
                      ? "bg-destructive"
                      : signal.severity === "medium"
                        ? "bg-[var(--iw-warning)]"
                        : "bg-muted-foreground/50"
                  )}
                />
                <span className="min-w-0 text-foreground">{signal.title}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-label="Verified outcome" className="mt-auto border-t border-border pt-4">
        <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          <ShieldCheck aria-hidden="true" className="size-4" />
          Verified outcome
        </p>
        <p className="mt-2 text-sm text-muted-foreground">
          No verified outcome yet. This updates after a governed decision completes.
        </p>
      </section>
    </aside>
  );
}

export { KpiStrip };
