/**
 * Onboarding steps — frozen canon sequence.
 *
 * Founder Canon: "Onboarding goes from blank state to useful work." The order
 * below is the constitutional sequence and must not be reordered without an
 * ADR:
 *
 *   Identity → Organization → Role/Work Profile → Discover Estate → Connect
 *   Missing Systems → Resolve Access → Spine Schema Application → Configure
 *   (configuration fabric) → Activate (agents + Twin) → Initial Hydration
 *   (Business Spine + Personal Spine + Memory) → Workspace Ready → Workbench
 *
 * Spine Schema Application was inserted by
 * docs/canonical/adr/ADR-2026-11-02-01-onboarding-schema-and-activation-stages.md.
 *
 * `wiringPhase` marks when a step gains its real backend wiring (see
 * .opencode/plans/onboarding-canon-rebuild.md). Workspace Ready is the onboarding
 * boundary; projection resolution continues at runtime in the Workbench.
 */

export type OnboardingStepId =
  | "identity"
  | "organization"
  | "work-profile"
  | "discover"
  | "connect"
  | "resolve"
  | "schema"
  | "configure"
  | "activate"
  | "hydration"
  | "workspace-ready";

export interface OnboardingStepMeta {
  id: OnboardingStepId;
  label: string;
  title: string;
  description: string;
  /**
   * Skippable steps may be advanced without completion. Skipping carries an
   * honest consequence (e.g. hydrating with no sources yields an honest
   * "no connected reality" state) — it never fabricates progress.
   */
  skippable: boolean;
  /** Implementation phase in .opencode/plans/onboarding-canon-rebuild.md. */
  wiringPhase: 1 | 2 | 3 | 4;
}

export const ONBOARDING_STEPS: readonly OnboardingStepMeta[] = [
  {
    id: "identity",
    label: "Identity",
    title: "Who are you?",
    description: "Your name and work email.",
    skippable: false,
    wiringPhase: 1,
  },
  {
    id: "organization",
    label: "Organization",
    title: "Where do you work?",
    description: "The organization whose business context you will operate on.",
    skippable: false,
    wiringPhase: 2,
  },
  {
    id: "work-profile",
    label: "Work Profile",
    title: "What is your work?",
    description: "Role, department, and industry — this shapes your projections.",
    skippable: false,
    wiringPhase: 2,
  },
  {
    id: "discover",
    label: "Discover Estate",
    title: "Find what you already use",
    description: "Review the systems and business context already visible to your workspace.",
    skippable: true,
    wiringPhase: 3,
  },
  {
    id: "connect",
    label: "Connect Missing",
    title: "Connect only what is missing",
    description: "Reuse existing routes first, then fill the gaps needed for your work.",
    skippable: true,
    wiringPhase: 3,
  },
  {
    id: "resolve",
    label: "Resolve Access",
    title: "Resolve accounts and capabilities",
    description: "Confirm which accounts, permissions, and governed capabilities are available.",
    skippable: true,
    wiringPhase: 3,
  },
  {
    id: "schema",
    label: "Spine Schema",
    title: "Apply your Spine schema",
    description:
      "Register the business entities your role and connected sources contribute, then validate them.",
    skippable: true,
    wiringPhase: 4,
  },
  {
    id: "configure",
    label: "Configure",
    title: "Configure your workspace",
    description: "Depth, governance posture, and projection preferences.",
    skippable: true,
    wiringPhase: 3,
  },
  {
    id: "activate",
    label: "Activate",
    title: "Activate your workspace",
    description: "Turn on intelligence, Twin, and governed capabilities.",
    skippable: false,
    wiringPhase: 4,
  },
  {
    id: "hydration",
    label: "Hydration",
    title: "Hydrating your Business Context Spine",
    description: "Business Spine, Personal Context, and Memory are being hydrated.",
    skippable: false,
    wiringPhase: 4,
  },
  {
    id: "workspace-ready",
    label: "Workspace Ready",
    title: "Your common workbench is ready",
    description: "Enter the shared workspace. Your current projection will resolve there at runtime.",
    skippable: false,
    wiringPhase: 4,
  },
] as const;

export const ONBOARDING_STEP_ORDER: readonly OnboardingStepId[] = ONBOARDING_STEPS.map(
  (step) => step.id
);

export function onboardingStepMeta(id: OnboardingStepId): OnboardingStepMeta {
  const meta = ONBOARDING_STEPS.find((step) => step.id === id);
  if (!meta) throw new Error(`Unknown onboarding step: ${id}`);
  return meta;
}
