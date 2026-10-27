"use client";

/**
 * Expandable goals detail panel — complements WorkbenchScopedContextRibbon on deep surfaces.
 */

import { WorkbenchScopedContextRibbon } from "@/components/workbench/workbench-scoped-context-ribbon";
import type { GoalsCanvasSlice } from "@spineworkspace/context-contracts";
import { useGoalsContext } from "@/lib/hooks/use-goals-context";

export function GoalsContextBlock({
  accountId,
  goalsContext,
  domainLabel,
}: {
  accountId?: string;
  goalsContext?: GoalsCanvasSlice | null;
  domainLabel?: string;
}) {
  const fetched = useGoalsContext(accountId, goalsContext ?? undefined);
  const slice =
    goalsContext ?? (fetched.status === "ok" ? fetched.data : null);

  if (fetched.status === "error" && !slice) {
    return (
      <section className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">
        Goals context unavailable for this scope.
      </section>
    );
  }

  const evaluations = slice?.evaluations ?? [];

  return (
    <section className="space-y-4" data-testid="goals-context-block">
      <WorkbenchScopedContextRibbon
        goalsContext={slice}
        accountId={accountId}
        domainLabel={domainLabel}
      />
      {evaluations.length > 0 ? (
        <ul className="space-y-2 rounded-lg border p-3">
          {evaluations.slice(0, 5).map((ev) => (
            <li key={ev.evaluation_id} className="rounded-md bg-muted/40 px-3 py-2 text-sm">
              <div className="font-medium">{ev.goal_title ?? ev.goal_id}</div>
              <div className="text-xs text-muted-foreground">
                {ev.result}
                {ev.progress != null ? ` · ${Math.round(ev.progress * 100)}% progress` : ""}
              </div>
              {ev.explanation ? <div className="text-xs mt-1">{ev.explanation}</div> : null}
            </li>
          ))}
        </ul>
      ) : slice?.coverage_explanation ? (
        <p className="text-xs text-muted-foreground px-1">{slice.coverage_explanation}</p>
      ) : null}
    </section>
  );
}
