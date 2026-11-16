"use client";
import { useCallback, useEffect, useState } from "react";
import { Banner, Button, Panel } from "@spineworkspace/design-system/primitives";
import { parseApprovalWorkResumption, type ApprovalWorkResumption } from "@spineworkspace/contracts";
import { consoleRecordClass, consoleRecordTitleClass } from "@/components/console/console-fields";
import { BOARD_SCOPE_HEADER, boardScopeKey, type BoardScope } from "@/lib/board-scope";

/** Restores a known Work context by reading both its decision owner and promotion owner. */
export function ApprovalWorkReadback({ scope, reference }: { scope: BoardScope; reference: { planId: string; workId: string } }) {
  const { tenantId, workspaceId, userId } = scope;
  const { planId, workId } = reference;
  const scopeKey = boardScopeKey(scope);
  const [result, setResult] = useState<ApprovalWorkResumption | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [attempt, setAttempt] = useState(0);
  const read = useCallback(async (signal: AbortSignal) => {
    const response = await fetch(`/api/v1/govern/approvals/${planId}/resume`, {
      headers: { [BOARD_SCOPE_HEADER]: scopeKey }, cache: "no-store", credentials: "same-origin", signal,
    });
    if (!response.ok) throw new Error(response.status === 403 || response.status === 404 ?
      "This saved Work context is not available to your current account and workspace." : "Work continuity could not be verified. Refresh to retry the read.");
    const body = await response.json() as { resumption?: unknown };
    const parsed = parseApprovalWorkResumption(body.resumption, { tenantId, workspaceId, actorId: userId, planId, workId });
    if (!parsed) throw new Error("The Work continuity evidence did not match this saved plan.");
    return parsed;
  }, [tenantId, workspaceId, userId, scopeKey, planId, workId]);
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true); setError(""); setResult(null);
    void read(controller.signal).then((value) => { if (!controller.signal.aborted) setResult(value); })
      .catch((e: unknown) => { if (!controller.signal.aborted) setError(e instanceof Error ? e.message : "Work readback unavailable."); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [read, attempt]);
  return <Panel title="Saved Work context" description="The same owned Work item, verified against its decision, execution receipt and recorded continuity.">
    <div className="space-y-3">
      {error && <Banner variant="warning" title="Work context unavailable">{error}</Banner>}
      {loading ? (
        <div role="status" className={consoleRecordClass}>
          <p className="text-sm leading-6 text-muted-foreground">Verifying saved Work context…</p>
        </div>
      ) : null}
      {result && <>
        <h2 className={consoleRecordTitleClass}>{result.work.title}</h2>
        <p className="text-sm leading-6">Work: <code className="break-all">{result.work.id}</code> · {result.work.state}</p>
        <p role="status" className="text-sm leading-6 text-muted-foreground">{result.continuity.state === "ready" ? "Work context restored with independently verified execution and saved continuity." : "Work context found. Execution or continuity recording is still pending."}</p>
        {result.continuity.runId && <p className="text-sm leading-6">Continuity record: <code className="break-all">{result.continuity.runId}</code></p>}
        <p className="text-sm leading-6 text-muted-foreground">Reading this context does not create a new Work item or repeat the action.</p>
      </>}
      <Button variant="outline" disabled={loading} onClick={() => setAttempt((value) => value + 1)}>Refresh Work context</Button>
    </div>
  </Panel>;
}
