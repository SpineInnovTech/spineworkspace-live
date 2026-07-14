/**
 * Canonical Twin controls
 *
 * The Workbench exposes one human control grammar for contextual work:
 *
 *   Observe → Store in Spine
 *   Orient  → Ask Your Twin
 *   Decide  → Assign Your Twin
 *   Act     → Approve Twin's Action
 *
 * This is deliberately an inline, context-bound primitive. It neither opens a
 * generic chat surface nor claims that a browser has stored or executed work.
 * The authenticated Bridge facade handles every mutation and approval; the
 * typed browser event is emitted only after that facade accepts the request.
 */
"use client";

import { useMemo, useState, type FormEvent } from "react";
import { Archive, Brain, CheckCircle2, MessageSquare, ShieldCheck, X } from "lucide-react";
import type { TwinIntervention, TwinInterventionAction } from "@integratewise/types";
import { useActiveContext, type WorkbenchContextInput } from "./active-context-provider";
import { submitCanonicalTwinControl } from "@/lib/canonical-twin-controls-client";
import { useTwinChat, type TwinChatResponse } from "@/hooks/use-twin-chat";
import { cn } from "@/lib/utils";

export const CANONICAL_TWIN_CONTROL_EVENT = "iw:canonical-twin-control";

export type CanonicalTwinAction =
  | "STORE_IN_SPINE"
  | "ASK_YOUR_TWIN"
  | "ASSIGN_YOUR_TWIN"
  | "APPROVE_TWINS_ACTION";

export type SpineObservationKind = "fact" | "decision" | "commitment" | "evidence" | "outcome";

/**
 * A browser-local request envelope. Its free text is intentionally not put in
 * ActiveContext metadata: active context is a bounded reference, not a path
 * for an ungoverned browser write into the Spine.
 */
export interface CanonicalTwinControlRequest {
  action: CanonicalTwinAction;
  requestedAt: string;
  context: {
    contextId: string;
    route: string;
    viewId: string;
    entity?: { type: string; id: string; name?: string };
    work?: { id: string; state?: string };
  };
  message?: string;
  observationKind?: SpineObservationKind;
  interventionId?: string;
  executionPlanRef?: string;
  proposalRef?: string;
}

export interface CanonicalTwinControlsProps {
  /** Grounded interventions currently visible at this work location. */
  interventions: TwinIntervention[];
  /**
   * @deprecated Approval is submitted through the authenticated Bridge facade.
   * Kept temporarily so existing placement hosts remain source compatible.
   */
  onInterventionAction?: (action: TwinInterventionAction, intervention: TwinIntervention) => void;
  /** Optional integration seam for a local, governed action host. */
  onRequest?: (request: CanonicalTwinControlRequest) => void;
  /** Use the denser form for a quiet contextual slot. */
  compact?: boolean;
  className?: string;
}

type ComposerMode = "store" | "ask" | "assign" | null;

type PlanCandidate = {
  intervention: TwinIntervention;
  executionPlanRef?: string;
  proposalRef?: string;
};

type InlineTwinResult = {
  mode: "ask" | "assign";
  request: string;
  response: TwinChatResponse;
};

const CONTROL_COPY = {
  store: {
    action: "STORE_IN_SPINE" as const,
    eventType: "evidence.attached" as const,
    label: "Store in Spine",
    title: "Preserve a fact, decision, commitment, evidence, or outcome for this work.",
    description:
      "Preserve a fact, decision, commitment, evidence, or outcome in the governed Spine.",
    prompt: "What changed in this work?",
    submit: "Store in Spine",
    source: "spine-store-request",
  },
  ask: {
    action: "ASK_YOUR_TWIN" as const,
    eventType: "entity.focused" as const,
    label: "Ask Your Twin",
    title: "Understand the current work using the context already grounded here.",
    description: "Ask about this work. The request stays grounded in the current context.",
    prompt: "For example: Why is this at risk?",
    submit: "Ask Your Twin",
    source: "contextual-twin-question",
  },
  assign: {
    action: "ASSIGN_YOUR_TWIN" as const,
    eventType: "capability.considered" as const,
    label: "Assign Your Twin",
    title: "Delegate cognitive preparation; connected actions still require a reviewable plan.",
    description:
      "Delegate the preparation, not the consequences. Your Twin returns reviewable work.",
    prompt: "For example: Prepare what I need to resolve this before Thursday.",
    submit: "Assign Your Twin",
    source: "contextual-twin-assignment",
  },
} as const;

function planCandidateFor(interventions: TwinIntervention[]): PlanCandidate | null {
  for (const intervention of interventions) {
    const executionPlanRef = intervention.executionPlanRef;
    const proposalRef = intervention.proposalRef;

    // Approve is meaningful only for a concrete, reviewable plan reference.
    if (intervention.kind === "PLAN_READY" && (executionPlanRef || proposalRef)) {
      return { intervention, executionPlanRef, proposalRef };
    }
  }

  return null;
}

/** Exported for hosts that want to decide whether to reserve approval space. */
export function hasReviewableExecutionPlan(interventions: TwinIntervention[]): boolean {
  return planCandidateFor(interventions) !== null;
}

function actionButtonClass(tone: "store" | "ask" | "assign" | "approve", active = false): string {
  const tones = {
    store:
      "border-[var(--iw-forest)]/20 bg-[var(--iw-forest)]/8 text-[var(--iw-forest)] hover:bg-[var(--iw-forest)]/14",
    ask: "border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100",
    assign: "border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-100",
    approve: "border-violet-200 bg-violet-50 text-violet-700 hover:bg-violet-100",
  } as const;

  return cn(
    "inline-flex min-h-9 items-center justify-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-45",
    tones[tone],
    active && "ring-2 ring-ring ring-offset-2"
  );
}

function currentWorkLabel(
  entity: { name?: string } | undefined,
  work: { id: string } | undefined
): string {
  if (entity?.name) return entity.name;
  if (work?.id) return "this work item";
  return "this work";
}

function errorMessage(error: unknown, fallback: string): string {
  if (typeof error === "object" && error !== null && "message" in error) {
    const message = (error as { message?: unknown }).message;
    if (typeof message === "string" && message.trim()) return message;
  }
  return fallback;
}

function twinInstructionFor(mode: "ask" | "assign", request: string, workLabel: string): string {
  if (mode === "assign") {
    return [
      `Prepare reviewable work for ${workLabel}.`,
      `Objective: ${request}`,
      "Use only grounded continuity. Do not execute or imply that any external action occurred.",
      "Return the objective, supporting evidence, assumptions or gaps, risks, proposed next steps, and explicit approvals required before any connected action.",
    ].join("\n\n");
  }

  return [
    `Answer this question about ${workLabel}: ${request}`,
    "Use only grounded continuity. State uncertainty or missing evidence plainly, and do not imply that any external action occurred.",
  ].join("\n\n");
}

export function CanonicalTwinControls({
  interventions,
  onRequest,
  compact = false,
  className,
}: CanonicalTwinControlsProps) {
  const { context, latestEvent, publishContext } = useActiveContext();
  const { status: twinStatus, isStreaming: isTwinStreaming, send: sendTwin } = useTwinChat();
  const [composer, setComposer] = useState<ComposerMode>(null);
  const [message, setMessage] = useState("");
  const [observationKind, setObservationKind] = useState<SpineObservationKind>("fact");
  const [confirmingApproval, setConfirmingApproval] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isApproving, setIsApproving] = useState(false);
  const [approvedPlanReference, setApprovedPlanReference] = useState<string | null>(null);
  const [pendingTwinRequest, setPendingTwinRequest] = useState<{
    mode: "ask" | "assign";
    request: string;
  } | null>(null);
  const [inlineTwinResult, setInlineTwinResult] = useState<InlineTwinResult | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const planCandidate = useMemo(() => planCandidateFor(interventions), [interventions]);
  const planReference =
    planCandidate?.executionPlanRef ||
    planCandidate?.proposalRef ||
    planCandidate?.intervention.interventionId;
  const planAlreadyApproved = Boolean(planReference && approvedPlanReference === planReference);
  const workLabel = currentWorkLabel(context.entity, context.work);
  const isBusy = isSubmitting || isApproving || isTwinStreaming;

  const publishActionContext = (
    eventType: WorkbenchContextInput["eventType"],
    metadata: WorkbenchContextInput["metadata"]
  ) => {
    publishContext({
      route: latestEvent.route,
      viewId: latestEvent.viewId,
      contextType: latestEvent.contextType || context.entity?.type,
      contextId: latestEvent.contextId || context.contextId,
      entityType: latestEvent.entityType || context.entity?.type,
      entityId: latestEvent.entityId || context.entity?.id,
      workId: latestEvent.workId || context.work?.id,
      eventType,
      metadata,
    });
  };

  // The browser event is a post-acceptance notification seam only. The
  // authenticated server facade remains the one and only mutation/approval path.
  const notifyAcceptedRequest = (request: CanonicalTwinControlRequest) => {
    onRequest?.(request);

    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent<CanonicalTwinControlRequest>(CANONICAL_TWIN_CONTROL_EVENT, {
          detail: request,
        })
      );
    }
  };

  const openComposer = (next: Exclude<ComposerMode, null>) => {
    if (isBusy) return;
    setComposer((current) => (current === next ? null : next));
    setMessage("");
    setConfirmingApproval(false);
    setNotice(null);
  };

  const submitComposer = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = message.trim();
    const mode = composer;
    if (!mode || !trimmed || isBusy) return;

    const copy = CONTROL_COPY[mode];
    const metadata = {
      source: "canonical-twin-controls",
      entityName: context.entity?.name,
      ...(mode === "store"
        ? { evidenceKind: `${copy.source}:${observationKind}` }
        : { interaction: mode, explicitAsk: mode === "ask" }),
    };
    const request: CanonicalTwinControlRequest = {
      action: copy.action,
      requestedAt: new Date().toISOString(),
      context: {
        contextId: context.contextId,
        route: latestEvent.route,
        viewId: latestEvent.viewId,
        entity: context.entity,
        work: context.work,
      },
      message: trimmed,
      observationKind: mode === "store" ? observationKind : undefined,
    };

    publishActionContext(copy.eventType, metadata);
    setIsSubmitting(true);
    setNotice(null);
    if (mode !== "store") {
      setPendingTwinRequest({ mode, request: trimmed });
      setInlineTwinResult(null);
    }

    try {
      const accepted = await submitCanonicalTwinControl({
        action: copy.action,
        message: trimmed,
        observationKind: mode === "store" ? observationKind : undefined,
      });
      notifyAcceptedRequest(request);
      setComposer(null);
      setMessage("");

      if (mode === "store") {
        setNotice(
          accepted.status === "pending_promotion"
            ? "Submitted to the governed Spine pipeline. It will be promoted only after validation."
            : "The governed Spine pipeline accepted the submission. It will be promoted only after validation."
        );
        return;
      }

      const response = await sendTwin(twinInstructionFor(mode, trimmed, workLabel), {
        entityId: context.entity?.id,
      });
      setPendingTwinRequest(null);

      if (!response?.content.trim()) {
        setNotice(
          "The inquiry was accepted, but the Twin did not return a grounded response. No action was taken."
        );
        return;
      }

      setInlineTwinResult({ mode, request: trimmed, response });
    } catch (error) {
      setPendingTwinRequest(null);
      setNotice(
        errorMessage(
          error,
          mode === "store"
            ? "The Spine submission was not accepted. Please try again."
            : "The contextual Twin request was not accepted. No action was taken."
        )
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const confirmApproval = async () => {
    if (!planCandidate || isBusy) return;

    publishActionContext("capability.considered", {
      source: "canonical-twin-controls",
      entityName: context.entity?.name,
    });
    const request: CanonicalTwinControlRequest = {
      action: "APPROVE_TWINS_ACTION",
      requestedAt: new Date().toISOString(),
      context: {
        contextId: context.contextId,
        route: latestEvent.route,
        viewId: latestEvent.viewId,
        entity: context.entity,
        work: context.work,
      },
      interventionId: planCandidate.intervention.interventionId,
      executionPlanRef: planCandidate.executionPlanRef,
      proposalRef: planCandidate.proposalRef,
    };

    setIsApproving(true);
    setNotice(null);
    try {
      const accepted = await submitCanonicalTwinControl({
        action: request.action,
        executionPlanRef: request.executionPlanRef,
        proposalRef: request.proposalRef,
      });
      notifyAcceptedRequest(request);
      setConfirmingApproval(false);
      setApprovedPlanReference(planReference || null);
      setNotice(
        accepted.status === "approved"
          ? "Governance accepted your approval. Any linked execution proceeds through its authorized capability; no browser-side action was run."
          : "The approval was accepted for governed processing. No browser-side action was run."
      );
    } catch (error) {
      setNotice(errorMessage(error, "The approval was not accepted. No action was run."));
    } finally {
      setIsApproving(false);
    }
  };

  const copy = composer ? CONTROL_COPY[composer] : null;

  return (
    <section
      aria-label="Canonical Twin controls"
      className={cn(
        "rounded-2xl border border-border bg-card/75 shadow-[0_1px_0_rgba(12,12,12,0.04)]",
        compact ? "p-3" : "p-3 sm:p-4",
        className
      )}
    >
      <div
        className={cn(
          "flex flex-wrap gap-3",
          compact ? "items-center" : "flex-col sm:flex-row sm:items-start sm:justify-between"
        )}
      >
        <div className={cn(compact && "mr-auto")}>
          <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
            Human control
          </p>
          <p className={cn("text-sm font-medium text-foreground", compact ? "mt-0.5" : "mt-1")}>
            For {workLabel}
          </p>
        </div>
        {!compact && (
          <p className="max-w-sm text-xs leading-5 text-muted-foreground sm:text-right">
            Preserve, understand, delegate, then authorize a reviewable consequence.
          </p>
        )}
        <div
          className={cn(
            "flex flex-wrap gap-2",
            compact ? "w-full sm:ml-auto sm:w-auto sm:justify-end" : "sm:w-full"
          )}
          role="group"
          aria-label="Twin actions for current work"
        >
          <button
            type="button"
            title={CONTROL_COPY.store.title}
            aria-pressed={composer === "store"}
            onClick={() => openComposer("store")}
            disabled={isBusy}
            className={actionButtonClass("store", composer === "store")}
          >
            <Archive className="h-3.5 w-3.5" aria-hidden />
            Store in Spine
          </button>
          <button
            type="button"
            title={CONTROL_COPY.ask.title}
            aria-pressed={composer === "ask"}
            onClick={() => openComposer("ask")}
            disabled={isBusy}
            className={actionButtonClass("ask", composer === "ask")}
          >
            <MessageSquare className="h-3.5 w-3.5" aria-hidden />
            Ask Your Twin
          </button>
          <button
            type="button"
            title={CONTROL_COPY.assign.title}
            aria-pressed={composer === "assign"}
            onClick={() => openComposer("assign")}
            disabled={isBusy}
            className={actionButtonClass("assign", composer === "assign")}
          >
            <Brain className="h-3.5 w-3.5" aria-hidden />
            Assign Your Twin
          </button>
          {planCandidate && !planAlreadyApproved && (
            <button
              type="button"
              title="Authorize this reviewable execution plan through governance."
              aria-expanded={confirmingApproval}
              onClick={() => {
                if (isBusy) return;
                setConfirmingApproval((current) => !current);
                setComposer(null);
                setNotice(null);
              }}
              disabled={isBusy}
              className={actionButtonClass("approve", confirmingApproval)}
            >
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden />
              Approve Twin&apos;s Action
            </button>
          )}
        </div>
      </div>

      {copy && (
        <form
          onSubmit={submitComposer}
          className="mt-3 rounded-xl border border-border bg-background/65 p-3"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-foreground">{copy.label}</p>
              <p className="mt-0.5 text-xs leading-5 text-muted-foreground">{copy.description}</p>
            </div>
            <button
              type="button"
              onClick={() => !isBusy && setComposer(null)}
              disabled={isBusy}
              className="rounded-md p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              aria-label="Close Twin action"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {composer === "store" && (
            <label className="mt-3 block">
              <span className="text-xs font-semibold text-foreground">
                What are you preserving?
              </span>
              <select
                value={observationKind}
                onChange={(event) => setObservationKind(event.target.value as SpineObservationKind)}
                disabled={isBusy}
                className="mt-1.5 h-9 w-full rounded-lg border border-border bg-card px-2.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring sm:max-w-xs"
              >
                <option value="fact">Fact</option>
                <option value="decision">Decision</option>
                <option value="commitment">Commitment</option>
                <option value="evidence">Evidence</option>
                <option value="outcome">Outcome</option>
              </select>
            </label>
          )}

          <label className="mt-3 block">
            <span className="sr-only">{copy.label} message</span>
            <textarea
              autoFocus
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              disabled={isBusy}
              rows={3}
              placeholder={copy.prompt}
              className="w-full resize-y rounded-lg border border-border bg-card px-3 py-2.5 text-sm leading-5 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </label>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <p className="text-[11px] leading-4 text-muted-foreground">
              {composer === "store"
                ? "Storage is governed; this control does not write directly from the browser."
                : composer === "assign"
                  ? "Preparation can use permitted context. Execution remains subject to review."
                  : "The request carries the active work context; you do not need to reconstruct it."}
            </p>
            <button
              type="submit"
              disabled={!message.trim() || isBusy}
              className="inline-flex min-h-9 items-center gap-2 rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-45"
            >
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden />
              {isSubmitting ? "Submitting…" : copy.submit}
            </button>
          </div>
        </form>
      )}

      {confirmingApproval && planCandidate && !planAlreadyApproved && (
        <section
          className="mt-3 rounded-xl border border-violet-200 bg-violet-50/70 p-3"
          aria-label="Confirm plan approval"
        >
          <div className="flex items-start gap-2.5">
            <span className="mt-0.5 rounded-lg bg-violet-100 p-1.5 text-violet-700" aria-hidden>
              <ShieldCheck className="h-4 w-4" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-foreground">
                {planCandidate.intervention.title}
              </p>
              <p className="mt-1 text-xs leading-5 text-muted-foreground">
                You are authorizing this reviewable plan, not a free-form Twin response. Governance
                validates scope and policy before any connected capability runs.
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmingApproval(false)}
                  disabled={isApproving}
                  className="min-h-9 rounded-lg border border-border bg-card px-3 py-2 text-xs font-semibold text-foreground transition-colors hover:bg-muted focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  Review later
                </button>
                <button
                  type="button"
                  onClick={confirmApproval}
                  disabled={isBusy}
                  className="inline-flex min-h-9 items-center gap-2 rounded-lg bg-violet-700 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-violet-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden />
                  {isApproving ? "Submitting approval…" : "Approve Twin's Action"}
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      {pendingTwinRequest && (
        <section
          aria-live="polite"
          aria-label={
            pendingTwinRequest.mode === "ask"
              ? "Twin grounding your question"
              : "Twin preparing work"
          }
          className="mt-3 flex items-start gap-2.5 rounded-xl border border-blue-200 bg-blue-50/70 p-3"
        >
          <span className="mt-0.5 rounded-lg bg-blue-100 p-1.5 text-blue-700" aria-hidden>
            <Brain className="h-4 w-4" />
          </span>
          <div>
            <p className="text-sm font-semibold text-foreground">
              {pendingTwinRequest.mode === "ask"
                ? "Grounding your question"
                : "Preparing reviewable work"}
            </p>
            <p className="mt-0.5 text-xs leading-5 text-muted-foreground">
              {twinStatus || "Reading the current continuity before responding."}
            </p>
          </div>
        </section>
      )}

      {inlineTwinResult && (
        <section
          aria-label={inlineTwinResult.mode === "ask" ? "Twin answer" : "Twin prepared work"}
          className={cn(
            "mt-3 rounded-xl border p-3",
            inlineTwinResult.mode === "ask"
              ? "border-blue-200 bg-blue-50/55"
              : "border-amber-200 bg-amber-50/65"
          )}
        >
          <div className="flex items-start gap-2.5">
            <span
              className={cn(
                "mt-0.5 rounded-lg p-1.5",
                inlineTwinResult.mode === "ask"
                  ? "bg-blue-100 text-blue-700"
                  : "bg-amber-100 text-amber-700"
              )}
              aria-hidden
            >
              {inlineTwinResult.mode === "ask" ? (
                <MessageSquare className="h-4 w-4" />
              ) : (
                <Brain className="h-4 w-4" />
              )}
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-sm font-semibold text-foreground">
                  {inlineTwinResult.mode === "ask" ? "Twin answer" : "Prepared for your review"}
                </p>
                {inlineTwinResult.response.contextChip && (
                  <span className="rounded-full border border-border/70 bg-background/70 px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                    {inlineTwinResult.response.contextChip.name} ·{" "}
                    {inlineTwinResult.response.contextChip.type}
                  </span>
                )}
              </div>
              <p className="mt-1 text-xs leading-5 text-muted-foreground">
                {inlineTwinResult.mode === "ask" ? "Question" : "Objective"}:{" "}
                {inlineTwinResult.request}
              </p>
              <div className="mt-2 whitespace-pre-wrap text-sm leading-6 text-foreground">
                {inlineTwinResult.response.content}
              </div>
              <p className="mt-3 border-t border-border/60 pt-2 text-[11px] leading-4 text-muted-foreground">
                {inlineTwinResult.mode === "ask"
                  ? "This is a grounded explanation. It did not run a connected action."
                  : "This is prepared work for review. A connected consequence still needs an immutable plan and your explicit approval."}
              </p>
            </div>
          </div>
        </section>
      )}

      {notice && (
        <p
          className="mt-3 rounded-lg bg-muted/60 px-3 py-2 text-xs leading-5 text-muted-foreground"
          role="status"
        >
          {notice}
        </p>
      )}
    </section>
  );
}
