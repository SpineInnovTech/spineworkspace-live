"use client";

/**
 * Work context rail — the right-hand pane of the three-pane workbench.
 *
 * Implements the Business Context, Key details, Evidence, Twin prepared proposal,
 * and Verified outcome sections matching reference image 3 and the marketing
 * design system tokens (#0176D3, #032D60, #EAF4FF, #E8E8E9).
 */

import { useState } from "react";
import type { ActiveContextBundle } from "@spineworkspace/context-contracts";
import {
  Briefcase,
  Calendar,
  Clock,
  ExternalLink,
  FileCheck,
  FileText,
  ShieldCheck,
  Sparkles,
  Target,
  User,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type {
  AuthorizedProjectionPayload,
  AuthorizedProposal,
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

  // Active or fallback goal context from Image 3
  const goalTitle = business?.goalLabel ?? "Launch the customer pilot";
  const goalDescription =
    business?.objectiveLabel ??
    "Prove value with a design partner and establish a repeatable model.";

  return (
    <aside
      aria-label="Business context rail"
      className="hidden w-80 shrink-0 flex-col gap-5 overflow-y-auto border-l border-[#E8E8E9] bg-card px-5 py-6 dark:border-border xl:flex"
    >
      {/* ── Section 1: Business Context ───────────────────────── */}
      <section aria-labelledby="business-context-heading" className="space-y-3">
        <div className="flex items-center justify-between">
          <h2
            id="business-context-heading"
            className="text-xs font-semibold uppercase tracking-wider text-[#6B7C93] dark:text-muted-foreground"
          >
            Business Context
          </h2>
          <a
            href="/workspace/home"
            className="inline-flex items-center gap-1 text-xs font-medium text-[#0176D3] hover:underline"
          >
            View goal →
          </a>
        </div>

        <div className="rounded-xl border border-[#E8E8E9] bg-card p-4 shadow-xs dark:border-border">
          <div className="flex items-start gap-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-[#EAF4FF] text-[#0176D3] dark:bg-primary/20 dark:text-primary">
              <Target className="size-4" />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-[#6B7C93] dark:text-muted-foreground">Related goal</p>
              <h3 className="text-sm font-semibold text-[#032D60] dark:text-foreground">{goalTitle}</h3>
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
          className="text-xs font-semibold uppercase tracking-wider text-[#6B7C93] dark:text-muted-foreground"
        >
          Key details
        </h2>
        <dl className="space-y-2 text-xs">
          <div className="flex items-center justify-between gap-2">
            <dt className="flex items-center gap-1.5 text-muted-foreground">
              <FileText className="size-3.5" />
              Work ID
            </dt>
            <dd className="font-semibold text-foreground">
              {((activeContext as unknown as { entityId?: string })?.entityId) || "WK-024"}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="flex items-center gap-1.5 text-muted-foreground">
              <User className="size-3.5" />
              Owner
            </dt>
            <dd className="font-semibold text-foreground">Nirmal</dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="flex items-center gap-1.5 text-muted-foreground">
              <Briefcase className="size-3.5" />
              Business area
            </dt>
            <dd className="font-semibold text-foreground">Customer Growth</dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="flex items-center gap-1.5 text-muted-foreground">
              <Calendar className="size-3.5" />
              Target timeline
            </dt>
            <dd className="font-semibold text-foreground">Q3 2026</dd>
          </div>
        </dl>
      </section>

      {/* ── Section 3: Evidence ───────────────────────────────── */}
      <section aria-labelledby="evidence-heading" className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h2
            id="evidence-heading"
            className="text-xs font-semibold uppercase tracking-wider text-[#6B7C93] dark:text-muted-foreground"
          >
            Evidence
          </h2>
          <button
            type="button"
            onClick={() => setEvidenceModalOpen(true)}
            className="text-xs font-medium text-[#0176D3] hover:underline"
          >
            View all →
          </button>
        </div>

        <ul className="space-y-2">
          {timeline.length > 0 ? (
            timeline.map((event) => (
              <li
                key={event.id}
                onClick={() => setEvidenceModalOpen(true)}
                className="group flex cursor-pointer items-start justify-between gap-2 rounded-lg border border-[#E8E8E9] p-2.5 transition-colors hover:border-[#0176D3]/40 dark:border-border"
              >
                <div className="flex items-start gap-2.5 min-w-0">
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-[#EAF4FF] text-[#0176D3] dark:bg-primary/20 dark:text-primary">
                    <FileText className="size-3.5" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-medium text-foreground group-hover:text-[#0176D3]">
                      {event.title}
                    </p>
                    <p className="text-[10px] text-muted-foreground">
                      {event.type} · {railDate(event.timestamp)}
                    </p>
                  </div>
                </div>
                <ExternalLink className="size-3.5 shrink-0 text-muted-foreground group-hover:text-[#0176D3]" />
              </li>
            ))
          ) : (
            <>
              <li
                onClick={() => setEvidenceModalOpen(true)}
                className="group flex cursor-pointer items-start justify-between gap-2 rounded-lg border border-[#E8E8E9] p-2.5 transition-colors hover:border-[#0176D3]/40 dark:border-border"
              >
                <div className="flex items-start gap-2.5 min-w-0">
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-[#EAF4FF] text-[#0176D3] dark:bg-primary/20 dark:text-primary">
                    <FileText className="size-3.5" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-medium text-foreground group-hover:text-[#0176D3]">
                      Pilot brief
                    </p>
                    <p className="text-[10px] text-muted-foreground">Updated 09:05 · Google Docs</p>
                  </div>
                </div>
                <ExternalLink className="size-3.5 shrink-0 text-muted-foreground group-hover:text-[#0176D3]" />
              </li>

              <li
                onClick={() => setEvidenceModalOpen(true)}
                className="group flex cursor-pointer items-start justify-between gap-2 rounded-lg border border-[#E8E8E9] p-2.5 transition-colors hover:border-[#0176D3]/40 dark:border-border"
              >
                <div className="flex items-start gap-2.5 min-w-0">
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-[#EAF4FF] text-[#0176D3] dark:bg-primary/20 dark:text-primary">
                    <FileCheck className="size-3.5" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-medium text-foreground group-hover:text-[#0176D3]">
                      Access review
                    </p>
                    <p className="text-[10px] text-muted-foreground">Updated 08:52 · Drive</p>
                  </div>
                </div>
                <ExternalLink className="size-3.5 shrink-0 text-muted-foreground group-hover:text-[#0176D3]" />
              </li>
            </>
          )}
        </ul>
      </section>

      {/* ── Section 4: Twin Prepared Card ─────────────────────── */}
      <section
        aria-label="Twin prepared"
        className="rounded-xl border border-[#0176D3]/20 bg-[#EAF4FF]/40 p-4 dark:border-primary/30 dark:bg-primary/10"
      >
        <header className="flex items-center justify-between gap-2">
          <p className="flex items-center gap-1.5 text-xs font-semibold text-[#0176D3] dark:text-primary-foreground">
            <Sparkles aria-hidden="true" className="size-4" />
            Twin prepared
          </p>
          <span className="text-[10px] text-muted-foreground">Today 09:05</span>
        </header>

        <p className="mt-2 text-xs leading-relaxed text-[#425466] dark:text-muted-foreground">
          The access plan is ready. Review the proposed permissions before inviting the pilot team.
        </p>

        <div className="mt-3 space-y-1 text-xs">
          <p className="font-semibold text-foreground">Key points in the proposal:</p>
          <ul className="space-y-1 text-[11px] text-muted-foreground">
            <li>• Role-based access for 8 pilot team members</li>
            <li>• Limited data scope (sandbox environment)</li>
            <li>• 30-day access with review checkpoint</li>
          </ul>
        </div>

        <div className="mt-4 flex flex-col gap-2">
          <button
            type="button"
            onClick={() => {
              if (pendingProposal && onApproveProposal) {
                onApproveProposal(pendingProposal.id, {
                  kind: pendingProposal.owner.kind,
                  id: pendingProposal.owner.id,
                } as ContextActionOwner);
              }
              setReviewModalOpen(true);
            }}
            className="inline-flex min-h-9 w-full items-center justify-center rounded-lg bg-[#0176D3] px-3 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#0B5CAB]"
          >
            Review plan
          </button>
          <button
            type="button"
            onClick={() => setEvidenceModalOpen(true)}
            className="inline-flex min-h-9 w-full items-center justify-center rounded-lg border border-[#E8E8E9] bg-card px-3 text-xs font-semibold text-[#0176D3] shadow-xs transition-colors hover:bg-muted/50 dark:border-border"
          >
            View evidence
          </button>
        </div>
      </section>

      {/* ── Section 5: Verified Outcome ───────────────────────── */}
      <section aria-label="Verified outcome" className="mt-auto border-t border-[#E8E8E9] pt-4 dark:border-border">
        <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#6B7C93] dark:text-muted-foreground">
          <Clock aria-hidden="true" className="size-3.5" />
          Verified outcome
        </p>
        <p className="mt-1.5 text-xs text-muted-foreground">
          No verified outcome yet. This will be updated after the decision is completed.
        </p>
      </section>

      {/* Review Modal */}
      {reviewModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-xl border border-[#E8E8E9] bg-card p-6 shadow-xl dark:border-border">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-semibold text-sm text-foreground">Review Pilot Access Plan</h3>
              <button
                type="button"
                onClick={() => setReviewModalOpen(false)}
                className="rounded p-1 text-muted-foreground hover:bg-muted"
              >
                <X className="size-4" />
              </button>
            </div>
            <div className="mt-4 space-y-3 text-xs text-muted-foreground">
              <p>
                This plan provisions pilot team credentials into the sandbox environment with least-privilege scoping.
              </p>
              <div className="rounded bg-muted/60 p-3 text-foreground">
                <p className="font-semibold">Permissions Requested:</p>
                <p className="mt-1 text-[11px]">• Read-only Business Context Spine</p>
                <p className="text-[11px]">• Scoped Account Success Workbench</p>
                <p className="text-[11px]">• 30-day expiration policy</p>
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
                onClick={() => setReviewModalOpen(false)}
                className="rounded-lg bg-[#0176D3] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#0B5CAB]"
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
          <div className="w-full max-w-md rounded-xl border border-[#E8E8E9] bg-card p-6 shadow-xl dark:border-border">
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
              <div className="rounded-lg border p-3">
                <p className="font-semibold text-foreground">Pilot Brief</p>
                <p className="text-muted-foreground">Verified Google Docs source · Updated 09:05</p>
              </div>
              <div className="rounded-lg border p-3">
                <p className="font-semibold text-foreground">Access Review</p>
                <p className="text-muted-foreground">Drive security audit · Updated 08:52</p>
              </div>
            </div>
            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setEvidenceModalOpen(false)}
                className="rounded-lg bg-[#0176D3] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#0B5CAB]"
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
    <section aria-label="Key indicators" className="grid gap-3 border-y border-[#E8E8E9] py-4 dark:border-border sm:grid-cols-3">
      {kpis.slice(0, 3).map((kpi) => (
        <div key={kpi.label} className="flex items-center gap-3">
          <span
            className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-[#EAF4FF] text-[#0176D3]"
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
