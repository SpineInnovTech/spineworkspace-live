import { resolveSolutionEntry } from "@spineworkspace/workbench-config";
import { domainFromWorkspaceEntryPath } from "@/lib/auth/marketing-entry";

type Query = Record<string, string | string[] | undefined>;
const first = (value: string | string[] | undefined) => Array.isArray(value) ? value[0] : value;
const canonical = (value?: string | null) => value ? resolveSolutionEntry(value)?.operationalProjection ?? null : null;

/** Current explicit entry wins over a previous visit's cookie. Hints never grant access. */
export function onboardingEntryDomain(query: Query, incoming: Headers, nextPath?: string | null): string | null {
  let cookieDomain: string | null = null;
  const cookie = incoming.get("cookie")?.match(/(?:^|;\s*)spine_entry_domain=([^;]+)/)?.[1];
  if (cookie) { try { cookieDomain = decodeURIComponent(cookie); } catch { /* malformed hint */ } }
  return canonical(first(query.solution ?? query.entry_domain ?? query.domain))
    ?? domainFromWorkspaceEntryPath(nextPath)
    ?? canonical(incoming.get("x-projection-id") || incoming.get("x-spine-domain"))
    ?? canonical(cookieDomain);
}
