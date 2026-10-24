import { headers } from "next/headers";
import { redirect } from "next/navigation";
import AuthContent from "../_components/signup-content";
import { resolveMarketingAuthEntry } from "@/lib/auth/marketing-entry";

export default async function AuthPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const [query, incoming] = await Promise.all([searchParams, headers()]);
  const hostname = incoming.get("host") ?? "";
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    for (const part of Array.isArray(value) ? value : value === undefined ? [] : [value]) params.append(key, part);
  }
  const entry = resolveMarketingAuthEntry(params, hostname);
  // Old provider callbacks must resume their existing flow on the same origin.
  if (!entry.entryDomain && !params.has("code") && !params.has("state")) {
    redirect(`/choose-domain?intent=signup&next=${encodeURIComponent(entry.next)}`);
  }
  return <AuthContent hostname={hostname} />;
}
