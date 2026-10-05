"use client";

import * as React from "react";

import type { WorkTwinLoopState } from "@/lib/iw/work-twin-execution-loop";
import { INITIAL_WORK_TWIN_LOOP_STATE } from "@/lib/iw/work-twin-execution-loop";
import { runObservedWorkTwinProof } from "@/lib/iw/work-twin-observed-proof";
import { Button } from "@/components/ui/button";

const PROOF_WORK = {
  domainId: "account-success",
  viewId: "cs-today",
  workId: "work:cs-renewal-acme",
};

/**
 * Observable proof harness for CS Today — runs reference state machine and optional Gateway propose.
 */
export function WorkTwinLoopPanel({
  domainId,
  viewId,
}: {
  domainId: string;
  viewId: string;
}) {
  const isProofSurface =
    domainId === PROOF_WORK.domainId && viewId === PROOF_WORK.viewId;

  const [loopState, setLoopState] = React.useState<WorkTwinLoopState>(
    INITIAL_WORK_TWIN_LOOP_STATE
  );
  const [gatewayNote, setGatewayNote] = React.useState<string | null>(null);
  const [running, setRunning] = React.useState(false);

  if (!isProofSurface) return null;

  const runObservedProof = async () => {
    setRunning(true);
    setGatewayNote(null);
    try {
      const result = await runObservedWorkTwinProof({
        workId: PROOF_WORK.workId,
        submitPrepare: async (body) => {
          const res = await fetch("/api/handoff/prepare", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body),
          });
          return { ok: res.ok, status: res.status };
        },
      });
      setGatewayNote(result.gatewayNote);
      setLoopState(result.loopState);
    } catch {
      setGatewayNote("Gateway unreachable — reference path only.");
      setLoopState(INITIAL_WORK_TWIN_LOOP_STATE);
    } finally {
      setRunning(false);
    }
  };

  return (
    <section
      aria-label="Governed Twin execution proof"
      className="mx-6 mb-6 rounded-md border border-border bg-muted/20 p-4"
      data-testid="work-twin-loop-panel"
    >
      <h3 className="text-sm font-semibold">Governed execution proof (CS Today)</h3>
      <p className="mt-1 text-xs text-muted-foreground">
        Evidence → contextual proposal → exact-version approval → Hermes → independent readback →
        reconciliation → refreshed context → session resumption → learning publication path.
      </p>
      <Button
        type="button"
        size="sm"
        className="mt-3"
        disabled={running}
        onClick={() => void runObservedProof()}
        data-testid="work-twin-run-proof"
      >
        {running ? "Running proof…" : "Run observed transition proof"}
      </Button>
      {gatewayNote ? (
        <p className="mt-2 text-xs text-muted-foreground" data-testid="work-twin-gateway-note">
          {gatewayNote}
        </p>
      ) : null}
      {loopState.transitionLog.length > 0 ? (
        <ol
          className="mt-3 list-decimal space-y-1 pl-5 text-xs text-muted-foreground"
          data-testid="work-twin-transition-log"
        >
          {loopState.transitionLog.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      ) : null}
      {loopState.executionPhase === "session_resumable" &&
      loopState.learningPhase === "org_recall_permitted" ? (
        <p
          className="mt-2 text-xs font-medium text-foreground"
          data-testid="work-twin-proof-complete"
        >
          Proof complete — execution and organizational learning loops closed.
        </p>
      ) : null}
    </section>
  );
}
