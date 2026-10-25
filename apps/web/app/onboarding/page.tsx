import { headers } from "next/headers";
import { resolveOperationalProjection } from "@spineworkspace/workbench-config";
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

  const cookieHeader = incoming.get("cookie") ?? "";
  const cookieMatch = cookieHeader.match(/spine_entry_domain=([^;]+)/);
  const cookieDomain = cookieMatch ? decodeURIComponent(cookieMatch[1].trim()) : null;
  const headerDomain = incoming.get("x-projection-id") || incoming.get("x-spine-domain");

  const rawQueryParam = query.solution ?? query.entry_domain ?? query.domain;
  const queryDomain = Array.isArray(rawQueryParam) ? rawQueryParam[0] : rawQueryParam;

  const rawEntryDomain =
    (typeof queryDomain === "string" && queryDomain ? queryDomain : null) ||
    cookieDomain ||
    (typeof headerDomain === "string" && headerDomain ? headerDomain : null) ||
    null;

  const normalizedCandidate =
    rawEntryDomain?.trim().toLowerCase() === "human-resources"
      ? "humanresources"
      : rawEntryDomain;
  const entryDomain = normalizedCandidate
    ? resolveOperationalProjection(normalizedCandidate) ?? normalizedCandidate
    : null;

  return <DiscoverOnboarding nextPath={next} entryDomain={entryDomain} />;
}
