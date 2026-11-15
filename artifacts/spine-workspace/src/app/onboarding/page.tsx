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
  const next = typeof rawNext === "string" && rawNext.trim() ? workspaceEntryPath(rawNext) : null;

  const entryDomain = onboardingEntryDomain(query, new Headers(incoming), next);

  const params = new URLSearchParams({...(next ? {next} : {}),...(entryDomain ? {entry_domain:entryDomain} : {})});
  redirect(`/onboarding/welcome${params.size ? `?${params}` : ""}`);
}
