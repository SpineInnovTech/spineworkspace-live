"use client";

import * as React from "react";

type BrainExecution = {
  id?: string;
  title?: string;
  status?: string;
  action_type?: string;
};

type BrainState = {
  active_executions?: BrainExecution[];
  pending_approvals?: { id?: string; title?: string }[];
  is_paused?: boolean;
};

/**
 * TenantBrain + Hermes execution readback strip on every Work surface (honest when unavailable).
 */
export function AgentRuntimeWiringPanel({
  domainId,
  viewId,
}: {
  domainId: string;
  viewId: string;
}) {
  const [state, setState] = React.useState<BrainState | null>(null);
  const [note, setNote] = React.useState<string | null>(null);

  const loadBrainState = React.useCallback(async () => {
    try {
      const res = await fetch("/api/agents/brain/state", { cache: "no-store" });
      if (res.status === 401) {
        setNote("Sign in to load TenantBrain continuity (executions + approvals).");
        return;
      }
      if (!res.ok) {
        setNote(`TenantBrain unavailable (${res.status}) — DO binding may be offline in this env.`);
        return;
      }
      const body = (await res.json()) as { state?: BrainState };
      setState(body.state ?? null);
      setNote(null);
    } catch {
      setNote("Could not reach agent runtime BFF.");
    }
  }, []);

  React.useEffect(() => {
    void loadBrainState();
    const onRefresh = () => void loadBrainState();
    window.addEventListener("iw:work-projection-refresh", onRefresh);
    return () => window.removeEventListener("iw:work-projection-refresh", onRefresh);
  }, [domainId, viewId, loadBrainState]);

  const executions = state?.active_executions ?? [];
  const approvals = state?.pending_approvals ?? [];

  return (
    <section
      aria-label="Agent runtime continuity"
      className="mx-6 mb-4 rounded-md border border-border/80 bg-card/30 px-4 py-3"
      data-testid="agent-runtime-wiring-panel"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-xs font-semibold text-foreground">Runtime wiring (TenantBrain / Hermes)</h3>
        <span className="font-mono text-[10px] text-muted-foreground">
          {domainId}/{viewId}
        </span>
      </div>
      {note ? (
        <p className="mt-1 text-[11px] text-muted-foreground" data-testid="agent-runtime-note">
          {note}
        </p>
      ) : (
        <ul className="mt-2 flex flex-wrap gap-3 text-[11px] text-muted-foreground">
          <li data-testid="agent-runtime-executions">
            Active executions:{" "}
            <span className="font-mono text-foreground">{executions.length}</span>
            {executions.slice(0, 2).map((ex) => (
              <span key={ex.id ?? ex.title} className="ml-1 text-foreground/80">
                · {ex.title ?? ex.id} ({ex.status ?? "queued"})
              </span>
            ))}
          </li>
          <li data-testid="agent-runtime-approvals">
            Pending approvals:{" "}
            <span className="font-mono text-foreground">{approvals.length}</span>
          </li>
          {state?.is_paused ? (
            <li className="text-amber-600 dark:text-amber-400">TenantBrain paused</li>
          ) : null}
        </ul>
      )}
    </section>
  );
}
