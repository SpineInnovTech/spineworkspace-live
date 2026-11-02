"use client";

/**
 * Work context rail — the right-hand pane of the three-pane workbench.
 *
 * Implements the Business Context, Key details, Evidence, Twin prepared proposal,
 * and Verified outcome sections matching reference image 3 and the marketing
 * design system tokens (var(--iw-primary), var(--iw-navy), var(--iw-primary-soft), var(--iw-border)).
 */

import { useState } from "react";
import type { ActiveContextBundle } from "@spineworkspace/context-contracts";
import {
  Briefcase,
  Calendar,
  Clock,
  ExternalLink,
  FileText,
  Sparkles,
  Target,
  User,
  X,
} from "lucide-react";
import type {
  AuthorizedProjectionPayload,
} from "@/components/projections/domain-view-shell";
import type { ContextActionOwner } from "@/components/context-actions/context-action-slot";

function railDate(iso: string | undefined): string {
  if (!iso) return "Today 09:05";
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? iso
    : d.toLocaleString(undefined, { dateStyle: "short", timeStyle: "short" });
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
  const { workbench } = payload;
  const business = activeContext?.businessContext;
  const pendingProposal = workbench.twinContext?.recent_proposals?.find((p) => p.status === "pending");
  const timeline = (workbench.timeline ?? []).slice(0, 3);

  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [evidenceModalOpen, setEvidenceModalOpen] = useState(false);

  const goalsSlice = activeContext?.goalsContext;
  const primaryEval = goalsSlice?.evaluations?.[0];

  // Active or truthful empty goal context (businessContext chain + goals canvas v2)
  const goalTitle =
    primaryEval?.goal_title ??
    business?.goalLabel ??
    (goalsSlice?.operating_profile_ref ? "Prepare next step" : "—");
  const goalDescription =
    primaryEval?.explanation ??
    business?.objectiveLabel ??
    goalsSlice?.coverage_explanation ??
    "No active goal linked to this operational context.";

  const workId =
    ((activeContext as unknown as { entityId?: string })?.entityId) ||
    activeContext?.contextId ||
    "—";
  const ownerName =
    (business as any)?.owner ||
    (activeContext as any)?.owner ||
    "—";
  const businessArea =
    (business as any)?.businessArea ||
    (business as any)?.business_area ||
    (activeContext as any)?.domain ||
    (workbench as any)?.domain ||
    "—";
  const targetTimeline =
    (business as any)?.timeline ||
    (business as any)?.targetTimeline ||
    "—";

  return (
    <aside
      aria-label="Business context rail"
      className="hidden w-80 shrink-0 flex-col gap-5 overflow-y-auto border-l border-[var(--iw-border)] bg-card px-5 py-6 dark:border-border xl:flex"
    >
      {/* ── Section 1: Business Context ───────────────────────── */}
      <section aria-labelledby="business-context-heading" className="space-y-3">
        <div className="flex items-center justify-between">
          <h2
            id="business-context-heading"
            className="text-xs font-semibold uppercase tracking-wider text-muted-foreground"
          >
            Business Context
          </h2>
          <a
            href="/workspace/home"
            className="inline-flex items-center gap-1 text-xs font-medium text-[var(--iw-primary)] hover:underline dark:text-blue-300"
          >
            View goal →
          </a>
        </div>

        <div className="rounded-xl border border-[var(--iw-border)] bg-card p-4 shadow-xs dark:border-border">
          <div className="flex items-start gap-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-[var(--iw-primary-soft)] text-[var(--iw-primary)] dark:bg-primary/20 dark:text-primary">
              <Target className="size-4" />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-muted-foreground">Related goal</p>
              <h3 className="text-sm font-semibold text-[var(--iw-text-primary)] dark:text-foreground">{goalTitle}</h3>
              <p className="mt-1 text-xs leading-relaxed text-[#425466] dark:text-muted-foreground">
                {goalDescription}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── Section 2: Key Details ────────────────────────────── */}
      <section aria-labelledby="key-details-heading" className="space-y-2.5">
        <h2
          id="key-details-heading"
          className="text-xs font-semibold uppercase tracking-wider text-muted-foreground"
        >
          Key details
        </h2>
        <dl className="space-y-2 text-xs">
          <div className="flex items-center justify-between gap-2">
            <dt className="flex items-center gap-1.5 text-muted-foreground">
              <FileText className="size-3.5" />
              Work ID
            </dt>
            <dd className="font-semibold text-foreground">{workId}</dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="flex items-center gap-1.5 text-muted-foreground">
              <User className="size-3.5" />
              Owner
            </dt>
            <dd className="font-semibold text-foreground">{ownerName}</dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="flex items-center gap-1.5 text-muted-foreground">
              <Briefcase className="size-3.5" />
              Business area
            </dt>
            <dd className="font-semibold text-foreground">{String(businessArea).replace(/_/g, " ").toLowerCase().replace(/\b\w/g, letter => letter.toUpperCase())}</dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="flex items-center gap-1.5 text-muted-foreground">
              <Calendar className="size-3.5" />
              Target timeline
            </dt>
            <dd className="font-semibold text-foreground">{targetTimeline}</dd>
          </div>
        </dl>
      </section>

      {/* ── Section 3: Evidence ───────────────────────────────── */}
      <section aria-labelledby="evidence-heading" className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h2
            id="evidence-heading"
            className="text-xs font-semibold uppercase tracking-wider text-muted-foreground"
          >
            Evidence
          </h2>
          {timeline.length > 0 && <button
            type="button"
            onClick={() => setEvidenceModalOpen(true)}
            className="text-xs font-medium text-[var(--iw-primary)] hover:underline dark:text-blue-300"
          >
            View all →
          </button>}
        </div>

        <ul className="space-y-2">
          {timeline.length > 0 ? (
            timeline.map((event) => (
              <li
                key={event.id}
                onClick={() => setEvidenceModalOpen(true)}
                className="group flex cursor-pointer items-start justify-between gap-2 rounded-lg border border-[var(--iw-border)] p-2.5 transition-colors hover:border-[var(--iw-primary)]/40 dark:border-border"
              >
                <div className="flex items-start gap-2.5 min-w-0">
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-[var(--iw-primary-soft)] text-[var(--iw-primary)] dark:bg-primary/20 dark:text-primary">
                    <FileText className="size-3.5" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-medium text-foreground group-hover:text-[var(--iw-primary)]">
                      {event.title}
                    </p>
                    <p className="text-[10px] text-muted-foreground">
                      {event.type} · {railDate(event.timestamp)}
                    </p>
                  </div>
                </div>
                <ExternalLink className="size-3.5 shrink-0 text-muted-foreground group-hover:text-[var(--iw-primary)]" />
              </li>
            ))
          ) : (
            <li className="rounded-lg border border-dashed border-[var(--iw-border)] p-3 text-center text-xs text-muted-foreground dark:border-border">
              No attached evidence events recorded.
            </li>
          )}
        </ul>
      </section>

      {/* ── Section 4: Twin Prepared Card ─────────────────────── */}
      {pendingProposal ? (
        <section
          aria-label="Twin prepared"
          className="rounded-xl border border-[var(--iw-primary)]/20 bg-[var(--iw-primary-soft)]/40 p-4 dark:border-primary/30 dark:bg-primary/10"
        >
          <header className="flex items-center justify-between gap-2">
            <p className="flex items-center gap-1.5 text-xs font-semibold text-[var(--iw-primary)] dark:text-primary-foreground">
              <Sparkles aria-hidden="true" className="size-4" />
              Twin prepared
            </p>
            <span className="text-[10px] text-muted-foreground">
              {railDate(pendingProposal.created_at || (pendingProposal as any).timestamp)}
            </span>
          </header>

          <h4 className="mt-2 text-xs font-semibold text-foreground">{pendingProposal.title}</h4>
          <p className="mt-1 text-xs leading-relaxed text-[#425466] dark:text-muted-foreground">
            {pendingProposal.description}
          </p>

          <div className="mt-4 flex flex-col gap-2">
            <button
              type="button"
              onClick={() => setReviewModalOpen(true)}
              className="inline-flex min-h-9 w-full items-center justify-center rounded-lg bg-[var(--iw-primary)] px-3 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[var(--iw-primary-hover)]"
            >
              Review plan
            </button>
            <button
              type="button"
              onClick={() => setEvidenceModalOpen(true)}
              className="inline-flex min-h-9 w-full items-center justify-center rounded-lg border border-[var(--iw-border)] bg-card px-3 text-xs font-semibold text-[var(--iw-primary)] shadow-xs transition-colors hover:bg-muted/50 dark:border-border"
            >
              View evidence
            </button>
          </div>
        </section>
      ) : (
        <section
          aria-label="Twin prepared"
          className="rounded-xl border border-dashed border-[var(--iw-border)] bg-muted/20 p-4 text-center dark:border-border"
        >
          <div className="flex items-center justify-center gap-1.5 text-xs font-semibold text-muted-foreground">
            <Sparkles aria-hidden="true" className="size-4" />
            <span>Twin suggestions</span>
          </div>
          <p className="mt-2 text-xs font-medium text-foreground">No pending proposals</p>
          <p className="mt-0.5 text-[11px] leading-relaxed text-muted-foreground">
            The Twin will suggest actions when operational signals require attention.
          </p>
        </section>
      )}

      {/* ── Section 5: Verified Outcome ───────────────────────── */}
      <section aria-label="Verified outcome" className="mt-auto border-t border-[var(--iw-border)] pt-4 dark:border-border">
        <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          <Clock aria-hidden="true" className="size-3.5" />
          Verified outcome
        </p>
        <p className="mt-1.5 text-xs text-muted-foreground">
          No verified outcome yet. Results appear after an approved action runs and its outcome is confirmed.
        </p>
      </section>

      {/* Review Modal */}
      {reviewModalOpen && pendingProposal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-xl border border-[var(--iw-border)] bg-card p-6 shadow-xl dark:border-border">
            <div className="flex items-center justify-between border-b pb-3">
              <div className="flex items-center gap-2 text-primary font-semibold text-sm">
                <Sparkles className="size-4" />
                Review Proposal: {pendingProposal.id}
              </div>
              <button
                type="button"
                onClick={() => setReviewModalOpen(false)}
                className="rounded p-1 text-muted-foreground hover:bg-muted"
              >
                <X className="size-4" />
              </button>
            </div>
            <div className="mt-4 space-y-3 text-xs text-muted-foreground">
              <h4 className="font-semibold text-sm text-foreground">{pendingProposal.title}</h4>
              <p>{pendingProposal.description}</p>
              <div className="rounded bg-muted/60 p-3 text-foreground space-y-1 text-[11px]">
                <p><span className="font-semibold">Capability:</span> {pendingProposal.capability_id}</p>
                <p><span className="font-semibold">Entity:</span> {pendingProposal.entity_id} ({pendingProposal.entity_type})</p>
                <p><span className="font-semibold">Created By:</span> {pendingProposal.created_by}</p>
              </div>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setReviewModalOpen(false)}
                className="rounded-lg border px-3 py-1.5 text-xs font-medium"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  if (onApproveProposal) {
                    onApproveProposal(pendingProposal.id, {
                      kind: pendingProposal.owner.kind,
                      id: pendingProposal.owner.id,
                    } as ContextActionOwner);
                  }
                  setReviewModalOpen(false);
                }}
                className="rounded-lg bg-[var(--iw-primary)] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[var(--iw-primary-hover)]"
              >
                Confirm Approval
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Evidence Modal */}
      {evidenceModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-xl border border-[var(--iw-border)] bg-card p-6 shadow-xl dark:border-border">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-semibold text-sm text-foreground">Attached Evidence</h3>
              <button
                type="button"
                onClick={() => setEvidenceModalOpen(false)}
                className="rounded p-1 text-muted-foreground hover:bg-muted"
              >
                <X className="size-4" />
              </button>
            </div>
            <div className="mt-4 space-y-3 text-xs">
              {timeline.length > 0 ? (
                timeline.map((event) => (
                  <div key={event.id} className="rounded-lg border p-3">
                    <p className="font-semibold text-foreground">{event.title}</p>
                    <p className="text-muted-foreground">{event.type} · {railDate(event.timestamp)}</p>
                  </div>
                ))
              ) : (
                <p className="text-center text-xs text-muted-foreground py-4">No attached evidence events recorded.</p>
              )}
            </div>
            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setEvidenceModalOpen(false)}
                className="rounded-lg bg-[var(--iw-primary)] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[var(--iw-primary-hover)]"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}

export function KpiStrip({ bundle }: { bundle: ActiveContextBundle }) {
  const kpis = bundle.businessContext?.kpis ?? [];
  if (kpis.length === 0) return null;
  return (
    <section aria-label="Key indicators" className="grid gap-3 border-y border-[var(--iw-border)] py-4 dark:border-border sm:grid-cols-3">
      {kpis.slice(0, 3).map((kpi) => (
        <div key={kpi.label} className="flex items-center gap-3">
          <span
            className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-[var(--iw-primary-soft)] text-[var(--iw-primary)]"
            aria-hidden="true"
          >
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
