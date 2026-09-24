"use client";

/**
 * Work entity detail — renders the governed Work state carried by the
 * authorized projection (objective, finding, evidence, last execution) and
 * the Twin proposal seam attached to that Work.
 *
 * Flow: POST /api/twin/propose {work_id} → render intent/rationale/
 * governance/uses → human confirms → POST the returned prepare_body to
 * /api/handoff/prepare → follow GET /api/handoff/{id}/state → on terminal
 * outcome, router.refresh() re-reads the authorized projection — Spine
 * (not the handoff response) is the UI authority for Work state.
 */

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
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

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</p>
      <div className="mt-1 text-sm">{children}</div>
    </div>
  );
}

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
  const finding = typeof data.finding === "string" ? data.finding : null;
  const objective = typeof data.objective === "string" ? data.objective : null;
  const evidenceRefs = asStringArray(data.evidence_refs);
  const lastExecution = asRecord(data.last_execution);
  const lastReconciledAt =
    typeof data.last_reconciled_at === "string" ? data.last_reconciled_at : null;
  const evidenceById = new Map(evidenceEntities.map((e) => [e.id, e]));

  // Fetch the Twin proposal for this Work entity. The proposal is
  // Spine-derived — the Gateway binds the Work's finding + activated managed
  // capability routes; the browser never reconstructs either.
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

  // Follow the handoff state machine while a package is executing. On a
  // terminal state, refresh the authorized projection — Spine reconciles the
  // outcome into the same Work entity, and the card re-renders from it.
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

  const host = phase.kind === "executing" || phase.kind === "terminal"
    ? phase.handoff.adapter_target?.replace(/^host:/, "")
    : undefined;

  return (
    <div className="space-y-4 border-t pt-4" data-testid="work-entity-detail">
      {objective && <Field label="Objective">{objective}</Field>}

      <Field label="Finding">{finding ?? "No finding recorded."}</Field>

      <Field label="Evidence">
        {evidenceRefs.length === 0 ? (
          <span className="text-muted-foreground">No verified executions yet.</span>
        ) : (
          <ul className="space-y-1">
            {evidenceRefs.map((ref) => {
              const ev = evidenceById.get(ref);
              const evData = ev ? asRecord(ev.metadata) : null;
              const evObserved =
                evData && typeof evData.observed_at === "string" ? evData.observed_at : null;
              const evHost = evData && typeof evData.host === "string" ? evData.host : null;
              return (
                <li key={ref} className="flex items-baseline gap-2">
                  <span>{ev?.name ?? ref}</span>
                  {ev?.status && (
                    <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs text-primary">
                      {ev.status}
                    </span>
                  )}
                  <span className="text-xs text-muted-foreground">
                    {[evHost, evObserved].filter(Boolean).join(" · ")}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </Field>

      {lastExecution && (
        <Field label="Last execution">
          {[
            typeof lastExecution.status === "string" ? lastExecution.status : null,
            lastExecution.host ? `via ${String(lastExecution.host)}` : null,
            typeof lastExecution.observed_at === "string" ? lastExecution.observed_at : null,
          ]
            .filter(Boolean)
            .join(" · ")}
          {lastReconciledAt && (
            <span className="block text-xs text-muted-foreground">
              Reconciled {lastReconciledAt}
            </span>
          )}
        </Field>
      )}

      {/* Twin proposal — bounded next action attached to this Work. */}
      <section
        aria-label="Twin proposal"
        className="space-y-2 rounded-md border bg-muted/40 p-3"
        data-testid="twin-proposal"
      >
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          Twin suggests
        </p>

        {phase.kind === "loading" && (
          <p className="text-sm text-muted-foreground">Assembling proposal…</p>
        )}

        {phase.kind === "unavailable" && (
          <p className="text-sm text-muted-foreground">{phase.message}</p>
        )}

        {phase.kind === "proposal" && (
          <>
            <p className="text-sm font-medium">{phase.proposal.intent}</p>
            {phase.proposal.rationale && (
              <p className="text-sm text-muted-foreground">{phase.proposal.rationale}</p>
            )}
            {phase.proposal.resolved_routes.length > 0 && (
              <p className="text-sm">
                <span className="text-muted-foreground">Uses </span>
                {[...new Set(phase.proposal.resolved_routes.map((r) => r.provider))].join(" · ")}
              </p>
            )}
            <p className="text-xs text-muted-foreground">{phase.proposal.governance.note}</p>
            <button
              type="button"
              onClick={() => confirm(phase.proposal)}
              className="rounded-md bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground hover:bg-primary/90"
            >
              {phase.proposal.governance.approval === "auto_read" ? "Verify" : "Approve & run"}
            </button>
          </>
        )}

        {phase.kind === "executing" && (
          <p className="text-sm">
            <span className="font-medium">{phase.handoff.state.toLowerCase()}</span>
            {host ? ` via ${host}` : ""}
            <span className="block text-xs text-muted-foreground">
              Executing governed action — the Work card updates when Spine reconciles the
              outcome.
            </span>
          </p>
        )}

        {phase.kind === "terminal" && (
          <p className="text-sm">
            <span className="font-medium">{phase.handoff.state.toLowerCase()}</span>
            {host ? ` via ${host}` : ""}
            <span className="block text-xs text-muted-foreground">
              Outcome returned — Spine reconciled this Work. Refreshing projection…
            </span>
          </p>
        )}
      </section>
    </div>
  );
}
