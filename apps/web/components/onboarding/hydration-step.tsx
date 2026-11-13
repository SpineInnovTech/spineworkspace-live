"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { onboardingStepMeta } from "@/lib/onboarding/steps";
import { traceHeaders } from "@/lib/trace";
import { SIGNUP_DEMO_RECORDS, SPINE_HUB_TOOLTIP } from "@/lib/workbench/spine-hub";

/**
 * Hydration — triggers initial hydration and reports RECONCILED progress.
 *
 * Completion is never the trigger's 200: the step polls the reconciled entity
 * state (spine entity total + the `creamy` partial-slice flag). If nothing
 * arrives within the polling budget, the user may continue with an honest
 * empty state — placeholders are never fabricated.
 */

interface HydrateTriggerResponse {
  triggered?: Array<{ provider: string; triggered: boolean; error?: string | null }>;
  note?: string;
}

interface HydrateStatusResponse {
  entitiesTotal: number | null;
  creamy: boolean | null;
  entitiesAvailable: boolean;
  providers?: Array<{ id?: string; status?: string }> | null;
  error?: string;
}

type HydrationPhase = "triggering" | "syncing" | "partial" | "hydrated" | "empty";

const POLL_INTERVAL_MS = 4_000;
const MAX_POLLS = 15;

interface HydrationStepProps {
  onComplete: (outcome: {
    entitiesTotal: number | null;
    honest: "hydrated" | "partial" | "empty";
  }) => void;
  onError: (message: string | null) => void;
}

export function HydrationStep({ onComplete, onError }: HydrationStepProps) {
  const meta = onboardingStepMeta("hydration");
  const [phase, setPhase] = useState<HydrationPhase>("triggering");
  const [entitiesTotal, setEntitiesTotal] = useState<number | null>(null);
  const [providers, setProviders] = useState<HydrateStatusResponse["providers"]>(null);
  const [polls, setPolls] = useState(0);
  const triggeredRef = useRef(false);

  const trigger = useCallback(async () => {
    const res = await fetch("/api/onboarding/hydrate", {
      method: "POST",
      headers: { "content-type": "application/json", ...traceHeaders("POST") },
    });
    const payload: HydrateTriggerResponse = await res.json().catch(() => ({}));
    if (!res.ok) {
      onError(
        payload?.note || "Hydration trigger failed. You can retry or continue with an empty state."
      );
      setPhase("empty");
      return;
    }
    const failed = (payload.triggered ?? []).filter((t) => !t.triggered);
    if (failed.length > 0) {
      onError(
        `Some sources could not start syncing: ${failed.map((f) => `${f.provider} (${f.error})`).join("; ")}`
      );
    }
    setPhase("syncing");
  }, [onError]);

  useEffect(() => {
    if (triggeredRef.current) return;
    triggeredRef.current = true;
    void trigger();
  }, [trigger]);

  const poll = useCallback(async () => {
    const res = await fetch("/api/onboarding/hydrate", { headers: traceHeaders("GET") });
    const payload = (await res.json().catch(() => null)) as HydrateStatusResponse | null;
    if (!res.ok || !payload) {
      setPolls((p) => p + 1);
      return;
    }
    setProviders(payload.providers ?? null);
    const total = payload.entitiesTotal;
    setEntitiesTotal(total);

    if (total !== null && total > 0 && payload.creamy === false) {
      setPhase("hydrated");
    } else if (total !== null && total > 0 && payload.creamy === true) {
      setPhase("partial");
    } else if (total === 0 && polls + 1 >= MAX_POLLS) {
      setPhase("empty");
    } else {
      setPolls((p) => p + 1);
    }
  }, [polls]);

  useEffect(() => {
    if (phase !== "syncing") return;
    const timer = window.setInterval(() => void poll(), POLL_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [phase, poll]);

  const budgetExhausted = polls >= MAX_POLLS && phase === "syncing";

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-foreground mb-2">{meta.title}</h2>
        <p className="text-muted-foreground">{meta.description}</p>
      </div>

      <div className="space-y-3 rounded-lg border border-border p-4">
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Business Context Spine entities</span>
          <span className="font-medium text-foreground">
            {entitiesTotal === null ? "…" : entitiesTotal}
          </span>
        </div>
        {providers && providers.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {providers.map((p, idx) => (
              <span
                key={`${p.id ?? "provider"}-${idx}`}
                className="rounded-full border border-border bg-secondary px-2.5 py-1 text-xs text-muted-foreground"
              >
                {p.id ?? "source"}: {p.status ?? "unknown"}
              </span>
            ))}
          </div>
        )}
        <p className="text-xs text-muted-foreground" title={SPINE_HUB_TOOLTIP}>
          {phase === "triggering" &&
            "Loading the creamy Spine slice now. The full sync follows within 12 hours. The workbench reads that projection, not a provider API."}
          {phase === "syncing" &&
            !budgetExhausted &&
            "The creamy slice is loading into Spine. Spokes refresh when that Spine event arrives. The full sync runs within 12 hours."}
          {phase === "hydrated" &&
            "The Spine projection is populated. Later changes arrive as hub events, not as a fresh provider call."}
          {phase === "partial" &&
            "The creamy slice is in Spine. The full sync continues within 12 hours and publishes another Spine event when it lands."}
          {((phase === "empty" && entitiesTotal === 0) || budgetExhausted) &&
            "No Spine entities have arrived yet. The rows below are demo data. They are not executable, and they are replaced when the creamy slice lands."}
        </p>
        {entitiesTotal === null || entitiesTotal === 0 ? (
          <ul className="space-y-2">
            {SIGNUP_DEMO_RECORDS.map((row) => (
              <li key={row.id} className="rounded-md border border-dashed border-border px-3 py-2" title={row.tooltip}>
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="font-medium text-foreground">{row.label}</span>
                  <span className="text-[11px] uppercase tracking-wide text-muted-foreground">Demo</span>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">{row.tooltip}</p>
              </li>
            ))}
          </ul>
        ) : null}
      </div>

      <div className="flex justify-end gap-3">
        {(budgetExhausted || phase === "empty" || phase === "partial" || phase === "hydrated") && (
          <button
            type="button"
            onClick={() => {
              triggeredRef.current = false;
              setPolls(0);
              setPhase("syncing");
              void trigger();
            }}
            className="px-4 py-2 text-sm rounded-lg border border-border hover:bg-secondary"
          >
            Retry hydration
          </button>
        )}
        <button
          type="button"
          disabled={
            phase === "triggering" ||
            (phase === "syncing" && !budgetExhausted && entitiesTotal === 0)
          }
          onClick={() =>
            onComplete({
              entitiesTotal,
              honest: phase === "hydrated" ? "hydrated" : phase === "partial" ? "partial" : "empty",
            })
          }
          className="px-4 py-2 text-sm rounded-lg bg-primary text-primary-foreground hover:shadow disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {phase === "syncing" && !budgetExhausted && entitiesTotal === 0
            ? "Waiting for first entities…"
            : "Continue"}
        </button>
      </div>
    </div>
  );
}
