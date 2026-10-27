import { resolveSolutionEntry } from "@spineworkspace/workbench-config";
import { domainFromWorkspaceEntryPath } from "@/lib/auth/marketing-entry";

type Query = Record<string, string | string[] | undefined>;
const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);
const canonical = (value?: string | null) =>
  value ? (resolveSolutionEntry(value)?.operationalProjection ?? null) : null;

/** Only current entry intent may select a profile during automatic onboarding.
 * A previous visit's cookie must never trigger a profile change. */
export function onboardingEntryDomain(
  query: Query,
  incoming: Headers,
  nextPath?: string | null
): string | null {
  return (
    canonical(first(query.solution ?? query.entry_domain ?? query.domain)) ??
    domainFromWorkspaceEntryPath(nextPath) ??
    canonical(incoming.get("x-projection-id") || incoming.get("x-spine-domain"))
  );
}
