import { headers } from "next/headers";
import { onboardingEntryDomain } from "@/lib/onboarding/entry-context";
import { DiscoverOnboarding } from "@/components/onboarding/discover-onboarding";
import { workspaceEntryPath } from "@/lib/auth/session-identity";

interface OnboardingIndexPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export const metadata = {
  title: "Onboarding - SpineWorkspace",
  description: "Set up your SpineWorkspace work environment",
};

/** Canonical entry — extracts entry context and renders domain-driven onboarding. */
export default async function OnboardingPage({ searchParams }: OnboardingIndexPageProps) {
  const [query, incoming] = await Promise.all([searchParams, headers()]);
  const rawNext = Array.isArray(query.next) ? query.next[0] : query.next;
  const next = typeof rawNext === "string" && rawNext.trim() ? workspaceEntryPath(rawNext) : null;

  const entryDomain = onboardingEntryDomain(query, new Headers(incoming), next);

  return <DiscoverOnboarding nextPath={next} entryDomain={entryDomain} />;
}
