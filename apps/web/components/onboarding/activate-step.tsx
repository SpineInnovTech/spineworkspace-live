"use client";

import { onboardingStepMeta } from "@/lib/onboarding/steps";

/**
 * Activate — flips the activation state and hands off to the activation
 * experience. Per the onboarding plan (D5), the body of activation lives with
 * the Activation app; this step records the request durably and resumes.
 */

interface ActivateStepProps {
  onComplete: () => void;
}

export function ActivateStep({ onComplete }: ActivateStepProps) {
  const meta = onboardingStepMeta("activate");

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-foreground mb-2">{meta.title}</h2>
        <p className="text-muted-foreground">{meta.description}</p>
      </div>

      <div className="space-y-3">
        {[
          "Twin becomes available on your projections (Orient / Decide affordances).",
          "Governed capabilities unlock per your posture — every mutation still requires approval.",
          "Signals and proposals flow from your connected reality into shared work.",
        ].map((line) => (
          <div key={line} className="flex items-start gap-3 rounded-lg border border-border p-3">
            <span className="mt-1 size-2 shrink-0 rounded-full bg-primary" />
            <span className="text-sm text-foreground">{line}</span>
          </div>
        ))}
      </div>

      <p className="text-xs text-muted-foreground">
        Activation state is recorded with your onboarding progress; the dedicated activation
        experience takes over refinement after you land in the Workbench.
      </p>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={onComplete}
          className="px-4 py-2 text-sm rounded-lg bg-primary text-primary-foreground hover:shadow"
        >
          Activate and continue
        </button>
      </div>
    </div>
  );
}
