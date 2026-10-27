"use client";

/**
 * Goals v1 Platform scope — operating profile is configured here; objective/goal
 * CRUD remains on Gateway `/api/v1/spine/goals*` until a governed owner UI ships.
 */

import { useGoalsContext } from "@/lib/hooks/use-goals-context";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function GoalsV1ScopeNote() {
  const fetched = useGoalsContext(undefined, undefined);

  const evaluations =
    fetched.status === "ok" ? fetched.data.evaluations.slice(0, 5) : [];

  return (
    <Card data-testid="goals-v1-scope-note">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium">Goals (v1 scope)</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2 text-sm text-muted-foreground">
        <p>
          Platform Activation configures the <strong className="font-medium text-foreground">operating profile</strong>{" "}
          only. Creating or editing objectives and goals uses the governed Spine API (
          <code className="text-xs">/api/v1/spine/goals</code>) — not duplicate L1 dashboards.
        </p>
        {evaluations.length > 0 ? (
          <ul className="list-disc space-y-1 pl-4 text-xs">
            {evaluations.map((ev) => (
              <li key={ev.goal_id}>
                {ev.goal_title ?? ev.goal_id}
                {ev.result ? ` — ${ev.result.replace(/_/g, " ")}` : ""}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-xs">No goal evaluations in context yet — complete operating profile and connect metrics.</p>
        )}
      </CardContent>
    </Card>
  );
}
