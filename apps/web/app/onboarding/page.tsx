import { headers } from "next/headers";
import { onboardingEntryDomain } from "@/lib/onboarding/entry-context";
import { redirect } from "next/navigation";
import { workspaceEntryPath } from "@/lib/auth/session-identity";

interface OnboardingIndexPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export const metadata = {
  title: "Onboarding - SpineWorkspace",
  description: "Set up your SpineWorkspace work environment",
};

/** Normalize the entry URL; the welcome route owns verified identity and resume. */
export default async function OnboardingPage({ searchParams }: OnboardingIndexPageProps) {
  const [query, incoming] = await Promise.all([searchParams, headers()]);
  const rawNext = Array.isArray(query.next) ? query.next[0] : query.next;
  const requested = typeof rawNext === "string" && rawNext.trim() ? workspaceEntryPath(rawNext) : null;
  // A visitor who opens the onboarding host asked to onboard. Without an explicit destination the
  // step page used to fall back to My Work, which sends them onward instead of back here after
  // sign-in; the proxy would only recover them later. Keep onboarding as the post-auth destination.
  const next = requested ?? "/onboarding/welcome";

  const entryDomain = onboardingEntryDomain(query, new Headers(incoming), next);

  const params = new URLSearchParams({...(next ? {next} : {}),...(entryDomain ? {entry_domain:entryDomain} : {})});
  redirect(`/onboarding/welcome${params.size ? `?${params}` : ""}`);
}
