import type { OnboardingStepId } from "./steps";

/**
 * Canonical onboarding routes — /onboarding/{welcome,identity,organization,
 * discover,connect,review,ready}.
 *
 * The seven URL segments map onto the frozen step ids as an order-preserving
 * contiguous partition: a segment may cover several consecutive ids (review
 * holds resolve+configure; ready holds activate+hydration+workspace-ready).
 * The state machine stays the source of truth — a segment names where a step
 * lives, never a parallel flow.
 */
export const ONBOARDING_ROUTE_SEGMENTS = [
  "welcome",
  "identity",
  "organization",
  "discover",
  "connect",
  "review",
  "ready",
] as const;

export type OnboardingRouteSegment = (typeof ONBOARDING_ROUTE_SEGMENTS)[number];

const SEGMENT_FOR_STEP: Record<OnboardingStepId, OnboardingRouteSegment> = {
  identity: "welcome",
  organization: "identity",
  "work-profile": "organization",
  discover: "discover",
  connect: "connect",
  resolve: "review",
  schema: "review",
  configure: "review",
  activate: "ready",
  hydration: "ready",
  "workspace-ready": "ready",
};

const STEP_FOR_SEGMENT: Record<OnboardingRouteSegment, OnboardingStepId> = {
  welcome: "identity",
  identity: "organization",
  organization: "work-profile",
  discover: "discover",
  connect: "connect",
  review: "resolve",
  ready: "activate",
};

/** Canonical /onboarding/<segment> path for a frozen step id. */
export function onboardingRouteForStep(step: OnboardingStepId): string {
  return `/onboarding/${SEGMENT_FOR_STEP[step]}`;
}

/** Frozen step id a route segment opens on, or null for unknown segments. */
export function onboardingStepForRoute(segment: string): OnboardingStepId | null {
  return (STEP_FOR_SEGMENT as Record<string, OnboardingStepId>)[segment] ?? null;
}

/** Route segment a frozen step id lives under. */
export function onboardingRouteSegmentForStep(step: OnboardingStepId): OnboardingRouteSegment {
  return SEGMENT_FOR_STEP[step];
}
