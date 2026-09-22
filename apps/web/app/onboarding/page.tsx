import { redirect } from "next/navigation";

interface OnboardingIndexPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

/** Canonical entry — the frozen flow starts at /onboarding/welcome. */
export default async function OnboardingPage({ searchParams }: OnboardingIndexPageProps) {
  const query = await searchParams;
  const next = Array.isArray(query.next) ? query.next[0] : query.next;
  const suffix = next ? `?next=${encodeURIComponent(next)}` : "";
  redirect(`/onboarding/welcome${suffix}`);
}
