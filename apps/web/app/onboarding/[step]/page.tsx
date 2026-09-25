/**
 * Onboarding step page — Descope-aware identity resolution.
 *
 * When Descope is configured:
 *   1. Reads authenticated user from /api/auth/me
 *   2. Passes real userId, tenantId, name, email to OnboardingContainer
 *   3. Onboarding uses real identity throughout
 *
 * When Descope is NOT configured (preview/dev):
 *   1. Uses demo values
 *   2. Shows demo mode banner
 *   3. Progress stored locally until identity integration lands
 */

import { redirect } from "next/navigation";
import { OnboardingContainer } from "@/components/onboarding/onboarding-container";
import { DiscoverOnboarding } from "@/components/onboarding/discover-onboarding";
import { onboardingStepForRoute } from "@/lib/onboarding/routes";
import { ONBOARDING_ROUTE_SEGMENTS } from "@/lib/onboarding/routes";
import { onboardingStepMeta } from "@/lib/onboarding/steps";

const isDemoMode = !process.env.NEXT_PUBLIC_DESCOPE_PROJECT_ID;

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

async function getAuthenticatedUser(requestHeaders?: Headers): Promise<{
  userId: string;
  tenantId: string;
  name: string;
  email: string;
} | null> {
  if (isDemoMode) return null;

  try {
    // Build the request with cookies from the incoming request
    const baseUrl = process.env.NEXT_PUBLIC_IW_API_URL || "http://localhost:3000";
    const res = await fetch(`${baseUrl}/api/auth/me`, {
      headers: requestHeaders ?? {},
    });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      authenticated?: boolean;
      user?: {
        userId?: string;
        email?: string;
        name?: string;
        tenantId?: string;
      } | null;
    };
    if (!data.authenticated || !data.user) return null;
    return {
      userId: data.user.userId || "unknown",
      tenantId: data.user.tenantId || "unknown",
      name: data.user.name || "",
      email: data.user.email || "",
    };
  } catch {
    return null;
  }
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

  // Welcome step: discovery-only onboarding (explore existing environment)
  if (step === "welcome") {
    return <DiscoverOnboarding nextPath={sanitizedNext(query.next)} />;
  }

  // Legacy multi-step onboarding for other steps
  const authUser = await getAuthenticatedUser();

  const container = (
    <OnboardingContainer
      userId={authUser?.userId || "user-demo-001"}
      tenantId={authUser?.tenantId || "saas-demo"}
      initialName={authUser?.name || ""}
      initialEmail={authUser?.email || ""}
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
