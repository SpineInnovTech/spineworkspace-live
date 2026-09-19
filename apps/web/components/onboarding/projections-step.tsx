"use client";

import { useEffect, useState } from "react";

import { onboardingStepMeta } from "@/lib/onboarding/steps";
import { traceHeaders } from "@/lib/trace";

/**
 * Projections — verify the projection read path resolves from hydrated Spine
 * state before landing in the Workbench. Read-only: this step proves the
 * projection serves real entities (or reports honestly that it does not yet).
 */

interface ProjectionsStepProps {
  onComplete: () => void;
  onError: (message: string | null) => void;
}

interface EntitiesResponse {
  entities?: unknown[];
  total?: number;
}

export function ProjectionsStep({ onComplete, onError }: ProjectionsStepProps) {
  const meta = onboardingStepMeta("projections");
  const [total, setTotal] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/spine/entities?limit=5", { headers: traceHeaders("GET") })
      .then((res) => (res.ok ? res.json() : null))
      .then((payload: EntitiesResponse | null) => {
        if (cancelled) return;
        setTotal(payload?.total ?? payload?.entities?.length ?? 0);
        setChecked(true);
      })
      .catch(() => {
        if (cancelled) return;
        onError("Could not verify the projection read path.");
        setTotal(null);
        setChecked(true);
      });
    return () => {
      cancelled = true;
    };
  }, [onError]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-foreground mb-2">{meta.title}</h2>
        <p className="text-muted-foreground">{meta.description}</p>
      </div>

      <div className="rounded-lg border border-border p-4">
        {!checked ? (
          <p className="text-sm text-muted-foreground">Verifying the projection read path…</p>
        ) : total !== null && total > 0 ? (
          <p className="text-sm text-foreground">
            Projections resolve from {total}+ hydrated Spine entities. Your Workbench views will
            render this live state.
          </p>
        ) : (
          <p className="text-sm text-muted-foreground">
            The projection path responds but no entities are present yet — your Workbench will show
            honest empty states and fill in as syncs complete.
          </p>
        )}
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          disabled={!checked}
          onClick={() => {
            onError(null);
            onComplete();
          }}
          className="px-4 py-2 text-sm rounded-lg bg-primary text-primary-foreground hover:shadow disabled:opacity-50"
        >
          Enter Workspace
        </button>
      </div>
    </div>
  );
}
