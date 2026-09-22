import { redirect } from "next/navigation";
import { OnboardingContainer } from "@/components/onboarding/onboarding-container";
import { onboardingStepForRoute } from "@/lib/onboarding/routes";
import { ONBOARDING_ROUTE_SEGMENTS } from "@/lib/onboarding/routes";
import { onboardingStepMeta } from "@/lib/onboarding/steps";

/**
 * Canonical per-step onboarding routes (/onboarding/welcome … /onboarding/ready).
 * Each segment opens on its mapped frozen step id; the state machine remains
 * the source of truth and re-syncs the URL to the reachable segment when a
 * deep-link targets a gated step.
 *
 * Demo identity note: see app/onboarding/page.tsx — until the identity
 * integration lands, onboarding runs in explicit demo mode.
 */
const isDemoMode = !process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;

interface OnboardingStepPageProps {
  params: Promise<{ step: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export function generateStaticParams() {
  return ONBOARDING_ROUTE_SEGMENTS.map((step) => ({ step }));
}

export async function generateMetadata({ params }: OnboardingStepPageProps) {
  const { step } = await params;
  const stepId = onboardingStepForRoute(step);
  const meta = stepId ? onboardingStepMeta(stepId) : null;
  return {
    title: meta ? `Onboarding — ${meta.label} - SpineWorkspace` : "Onboarding - SpineWorkspace",
  };
}

function sanitizedNext(value: string | string[] | undefined): string | null {
  const next = Array.isArray(value) ? value[0] : value;
  if (!next || !next.startsWith("/") || next.startsWith("//")) return null;
  return next;
}

export default async function OnboardingStepPage({
  params,
  searchParams,
}: OnboardingStepPageProps) {
  const [{ step }, query] = await Promise.all([params, searchParams]);
  const routeStep = onboardingStepForRoute(step);
  if (!routeStep) {
    redirect("/onboarding/welcome");
  }

  const container = (
    <OnboardingContainer
      userId="user-demo-001"
      tenantId="saas-demo"
      initialName=""
      initialEmail=""
      routeStep={routeStep}
      nextPath={sanitizedNext(query.next)}
    />
  );

  if (isDemoMode) {
    return (
      <div>
        <div className="fixed top-0 left-0 right-0 z-50 bg-amber-500/15 px-4 py-1.5 text-center text-xs text-amber-600 dark:text-amber-400">
          Demo mode — progress is stored locally until identity integration lands.
        </div>
        <div className="pt-8">{container}</div>
      </div>
    );
  }

  return container;
}
