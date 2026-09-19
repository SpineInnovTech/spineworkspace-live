"use client";

import { useState } from "react";

import { onboardingStepMeta } from "@/lib/onboarding/steps";

/**
 * Configure — depth, governance posture, and projection preferences.
 *
 * Preferences are persisted into the tenant's durable onboarding state
 * (`/api/onboarding/state` → tenants service metadata). They feed the
 * governance posture and depth matrix applied when projections are composed.
 * (A dedicated posture endpoint does not exist yet — the gap is documented in
 * the onboarding plan; this step captures the decision durably rather than
 * silently dropping it.)
 */

export interface ConfigurePreferences {
  governancePosture: "standard" | "strict" | "adaptive";
  projectionDepth: "summary" | "standard" | "deep";
  primaryDomain?: string;
}

interface ConfigureStepProps {
  department?: string;
  initial?: ConfigurePreferences | null;
  onComplete: (preferences: ConfigurePreferences) => void;
}

const POSTURES: Array<{
  id: ConfigurePreferences["governancePosture"];
  label: string;
  detail: string;
}> = [
  {
    id: "standard",
    label: "Standard",
    detail: "Mutations require approval; reads and low-risk actions flow.",
  },
  {
    id: "strict",
    label: "Strict",
    detail: "Every consequential action requires approval with evidence.",
  },
  {
    id: "adaptive",
    label: "Adaptive",
    detail: "Posture tightens automatically on risk signals.",
  },
];

const DEPTHS: Array<{
  id: ConfigurePreferences["projectionDepth"];
  label: string;
  detail: string;
}> = [
  { id: "summary", label: "Summary", detail: "Headline metrics and queues only." },
  { id: "standard", label: "Standard", detail: "Metrics, lists, and entity context." },
  { id: "deep", label: "Deep", detail: "Full relationship graphs and histories." },
];

export function ConfigureStep({ department, initial, onComplete }: ConfigureStepProps) {
  const meta = onboardingStepMeta("configure");
  const [posture, setPosture] = useState<ConfigurePreferences["governancePosture"]>(
    initial?.governancePosture ?? "standard"
  );
  const [depth, setDepth] = useState<ConfigurePreferences["projectionDepth"]>(
    initial?.projectionDepth ?? "standard"
  );

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-foreground mb-2">{meta.title}</h2>
        <p className="text-muted-foreground">{meta.description}</p>
      </div>

      <div className="space-y-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Governance posture{department ? ` · ${department}` : ""}
        </p>
        {POSTURES.map((option) => (
          <button
            key={option.id}
            type="button"
            onClick={() => setPosture(option.id)}
            className={`w-full rounded-lg border p-3 text-left transition-colors ${
              posture === option.id
                ? "border-primary bg-primary/5"
                : "border-border hover:border-primary/40 hover:bg-secondary/40"
            }`}
          >
            <span className="text-sm font-medium text-foreground">{option.label}</span>
            <span className="mt-0.5 block text-xs text-muted-foreground">{option.detail}</span>
          </button>
        ))}
      </div>

      <div className="space-y-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Projection depth
        </p>
        <div className="grid gap-2 md:grid-cols-3">
          {DEPTHS.map((option) => (
            <button
              key={option.id}
              type="button"
              onClick={() => setDepth(option.id)}
              className={`rounded-lg border p-3 text-left transition-colors ${
                depth === option.id
                  ? "border-primary bg-primary/5"
                  : "border-border hover:border-primary/40 hover:bg-secondary/40"
              }`}
            >
              <span className="text-sm font-medium text-foreground">{option.label}</span>
              <span className="mt-0.5 block text-xs text-muted-foreground">{option.detail}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={() =>
            onComplete({
              governancePosture: posture,
              projectionDepth: depth,
              primaryDomain: department,
            })
          }
          className="px-4 py-2 text-sm rounded-lg bg-primary text-primary-foreground hover:shadow"
        >
          Save and continue
        </button>
      </div>
    </div>
  );
}
