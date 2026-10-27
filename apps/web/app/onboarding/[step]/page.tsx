/** Authenticated onboarding; identity and tenant are always resolved server-side. */
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { OnboardingContainer } from "@/components/onboarding/onboarding-container";
import { crossAuthLink, resolveMarketingAuthEntry, domainFromWorkspaceEntryPath } from "@/lib/auth/marketing-entry";
import { onboardingEntryDomain } from "@/lib/onboarding/entry-context";
import { ConnectOnboarding } from "@/components/onboarding/connect-onboarding";
import { resolveSolutionEntry } from "@spineworkspace/workbench-config";
import { DiscoverOnboarding } from "@/components/onboarding/discover-onboarding";
import { onboardingStepForRoute, ONBOARDING_ROUTE_SEGMENTS } from "@/lib/onboarding/routes";
import { onboardingStepMeta } from "@/lib/onboarding/steps";
import { readWorkspaceIdentity } from "@/lib/server/workspace-identity";
import { workspaceEntryPath } from "@/lib/auth/session-identity";

interface OnboardingStepPageProps {
  params: Promise<{ step: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}
export function generateStaticParams() { return ONBOARDING_ROUTE_SEGMENTS.map((step) => ({ step })); }
export async function generateMetadata({ params }: OnboardingStepPageProps) {
  const { step } = await params;
  const id = onboardingStepForRoute(step);
  const meta = id ? onboardingStepMeta(id) : null;
  return { title: meta ? `Onboarding — ${meta.label} - SpineWorkspace` : "Onboarding - SpineWorkspace" };
}
export default async function OnboardingStepPage({ params, searchParams }: OnboardingStepPageProps) {
  const [{ step }, query, incoming] = await Promise.all([params, searchParams, headers()]);
  const routeStep = onboardingStepForRoute(step);
  if (!routeStep) redirect("/onboarding/welcome");
  const rawNext = Array.isArray(query.next) ? query.next[0] : query.next;
  const requestedNext = rawNext ? workspaceEntryPath(rawNext) : null;
  const entryDomain = onboardingEntryDomain(query, new Headers(incoming), requestedNext);
  const entry = resolveMarketingAuthEntry(new URLSearchParams({
    ...(requestedNext ? { next: requestedNext } : {}),
    ...(entryDomain ? { entry_domain: entryDomain } : {}),
  }));
  const next = entry.next;
  const welcome = `/onboarding/welcome?${new URLSearchParams({ next, ...(entryDomain ? { entry_domain: entryDomain } : {}) })}`;
  const identity = await readWorkspaceIdentity(new Headers(incoming));
  if (identity.status === 401) redirect(crossAuthLink("login", entry));
  if (!identity.user) return <main role="alert" className="mx-auto max-w-xl space-y-4 p-8">
    <h1 className="text-xl font-semibold">{identity.status === 403 ? "Workspace access denied" : "Onboarding unavailable"}</h1>
    <p>We couldn't verify your workspace membership. Retry or return to sign-in.</p>
    <a className="text-primary underline" href={welcome}>Retry</a>
  </main>;
  const user = identity.user;
  if (step === "welcome") return <DiscoverOnboarding nextPath={next} entryDomain={entryDomain} />;
  // Keep the existing later-stage components, with real tenant identity and a
  // saved role prerequisite. No preview or failed lookup supplies a demo tenant.
  if (!user.tenantId || user.needsTenantSelection || !user.workProfile) redirect(welcome);
  if (step === "connect") return <ConnectOnboarding nextPath={next} organization={user.tenantName} domainLabel={resolveSolutionEntry(domainFromWorkspaceEntryPath(next) ?? user.workProfile.projectionId)?.title ?? "Your workbench"} />;
  return <OnboardingContainer userId={user.userId} tenantId={user.tenantId}
    initialName={user.name ?? ""} initialEmail={user.email ?? ""} routeStep={routeStep} nextPath={next} />;
}
