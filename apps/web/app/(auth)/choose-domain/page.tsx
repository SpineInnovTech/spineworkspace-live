import { BUSINESS_DOMAINS, DOMAIN_WORKBENCHES, canonicalProductPath, resolveRequestedDomain } from "@spineworkspace/workbench-config";
import { WEB_APP_ORIGIN } from "@/lib/runtime-url-bindings";
import { AuthHeroShell } from "../_components/auth-hero-shell";

export default async function ChooseDomain({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const query = await searchParams;
  const intent = query.intent === "signup" ? "signup" : "login";
  const raw = Array.isArray(query.next) ? query.next[0] : query.next;
  const next = canonicalProductPath(raw) ?? "/work";
  const choices = [...BUSINESS_DOMAINS.map((domain) => ({ label: domain.label, projectionId: domain.projectionId })), { label: "Personal", projectionId: "personal" }];
  return <AuthHeroShell caption="Choose where you want to work, then sign in to that workspace.">
    <div className="space-y-5">
      <h1 className="text-lg font-semibold">Choose your work domain</h1>
      <p className="text-sm text-muted-foreground">Your account permissions determine which views you can open.</p>
      <div className="grid max-h-[55vh] grid-cols-1 gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
        {choices.map((domain) => {
          if (!domain.projectionId) return <span key={domain.label} aria-disabled="true" className="rounded-lg border border-border px-3 py-3 text-sm text-muted-foreground">{domain.label}<span className="ml-2 text-xs">Unavailable</span></span>;
          const host = DOMAIN_WORKBENCHES.find((candidate) => resolveRequestedDomain({ host: candidate.hostname }).domain === domain.projectionId)?.hostname;
          const origin = host ? `https://${host}` : WEB_APP_ORIGIN;
          const params = new URLSearchParams({ next, entry_domain: domain.projectionId });
          return <a key={domain.label} className="rounded-lg border border-border px-3 py-3 text-sm font-medium hover:border-primary hover:bg-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" href={`${origin}/${intent}?${params}`}>{domain.label}</a>;
        })}
      </div>
    </div>
  </AuthHeroShell>;
}
