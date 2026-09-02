"use client";

/**
 * Onboarding step shells — honest placeholders for steps whose backend wiring
 * lands in later phases of the onboarding rebuild
 * (.opencode/plans/onboarding-canon-rebuild.md).
 *
 * A shell NEVER fabricates progress: it states what the step will do, which
 * phase wires it, and — when the step is skippable — offers an explicit skip.
 */

import { onboardingStepMeta, type OnboardingStepId } from "@/lib/onboarding/steps";

interface StepShellProps {
  step: OnboardingStepId;
  /** Honest status note for the current phase (e.g. "No sources connected yet."). */
  note?: string;
}

function PhaseBadge({ phase }: { phase: number }) {
  return (
    <span className="inline-flex items-center rounded-full border border-border bg-secondary px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
      Wiring lands in Phase {phase}
    </span>
  );
}

export function OnboardingStepShell({ step, note }: StepShellProps) {
  const meta = onboardingStepMeta(step);

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-xl font-semibold text-foreground mb-2">{meta.title}</h2>
        <p className="text-muted-foreground">{meta.description}</p>
      </div>

      <div className="space-y-3">
        <PhaseBadge phase={meta.wiringPhase} />
        {note ? (
          <div className="rounded-lg border border-border bg-secondary/50 px-4 py-3">
            <p className="text-sm text-muted-foreground">{note}</p>
          </div>
        ) : null}
        <p className="text-sm text-muted-foreground">
          {meta.skippable
            ? "You can skip this step for now — the consequence is shown honestly later."
            : "This step is required before your Workbench can render hydrated context."}
        </p>
      </div>
    </div>
  );
}

// Named wrappers keep the container readable and give each step a place to
// grow its real content without touching the flow logic.

export function ConnectStepShell(props: Omit<StepShellProps, "step">) {
  return <OnboardingStepShell step="connect" {...props} />;
}

export function DiscoverStepShell(props: Omit<StepShellProps, "step">) {
  return <OnboardingStepShell step="discover" {...props} />;
}

export function ConfigureStepShell(props: Omit<StepShellProps, "step">) {
  return <OnboardingStepShell step="configure" {...props} />;
}

export function ActivateStepShell(props: Omit<StepShellProps, "step">) {
  return <OnboardingStepShell step="activate" {...props} />;
}

export function HydrationStepShell(props: Omit<StepShellProps, "step">) {
  return <OnboardingStepShell step="hydration" {...props} />;
}

export function ProjectionsStepShell(props: Omit<StepShellProps, "step">) {
  return <OnboardingStepShell step="projections" {...props} />;
}
