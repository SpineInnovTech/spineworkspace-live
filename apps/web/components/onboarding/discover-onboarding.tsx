"use client";

/** Identity → durable work profile → authorized workspace. */
import { useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  WORK_ROLE_OPTIONS,
  workProfileFromMetadata,
  safeWorkspacePath,
  estateProjectionIdForLabel,
  WORK_PROJECTIONS,
  CANONICAL_SOLUTION_ENTRIES,
  resolveSolutionEntry,
  resolveOperationalProjection,
  type WorkProfile,
  type WorkRole,
} from "@spineworkspace/workbench-config";
import { domainFromWorkspaceEntryPath } from "@/lib/auth/marketing-entry";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PlatformBrandLink } from "@/components/brand/platform-brand-link";
import { Loader2, ArrowRight, Building2, PanelsTopLeft } from "lucide-react";

interface RoleResponse {
  availableWorkRoles?: WorkRole[];
  workProfile?: WorkProfile | null;
  tenantName?: string | null;
  membershipRole?: string | null;
  operatingProfile?: {
    primary_category?: "product" | "services";
    offering_label?: string;
    delivery_model?: string;
  } | null;
}

export interface DiscoverOnboardingProps {
  nextPath?: string | null;
  entryDomain?: string | null;
}

const BASE_ROLE_BY_PROJECTION: Record<string, WorkRole> = {
  "account-success": "cs-manager",
  "technical-account-success": "tam",
  sales: "sales-rep",
  revops: "revops",
  marketing: "marketing",
  content: "content",
  service: "service",
  support: "support",
  productengineering: "engineering",
  product: "product",
  finance: "finance",
  humanresources: "hr",
  legal: "legal",
  founderops: "founder",
  operations: "operations",
  ops: "ops",
  personal: "personal",
};

const HYPHENATED_SOLUTION_ALIASES: Record<string, string> = {
  "human-resources": "humanresources",
  "product-engineering": "productengineering",
  "founder-ops": "founderops",
};

export const DOMAIN_TO_DEFAULT_ROLE: Record<string, WorkRole> = {
  ...Object.fromEntries(
    CANONICAL_SOLUTION_ENTRIES.flatMap((entry) => {
      const defaultRole = BASE_ROLE_BY_PROJECTION[entry.operationalProjection] ?? "cs-manager";
      const keys = [
        entry.publicSolutionSlug,
        entry.operationalProjection,
        ...entry.approvedHostnameAliases,
      ];
      return keys.map((key) => [key, defaultRole]);
    })
  ),
  "human-resources": "hr",
  "product-engineering": "engineering",
  "founder-ops": "founder",
  founder: "founder",
  ops: "ops",
};

export function resolveDomainLabel(domain: string): string {
  const normalized = domain.trim().toLowerCase();
  const canonical =
    HYPHENATED_SOLUTION_ALIASES[normalized] ||
    resolveOperationalProjection(domain) ||
    estateProjectionIdForLabel(domain) ||
    domain;
  const entry = resolveSolutionEntry(domain) || resolveSolutionEntry(canonical);
  if (entry?.title) {
    return entry.title.replace(" & ", " ");
  }
  const proj = WORK_PROJECTIONS.find((p) => p.projectionId === canonical || p.label === canonical);
  if (proj?.title) return proj.title;
  return domain.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

export function DiscoverOnboarding({ nextPath, entryDomain: initialEntryDomain }: DiscoverOnboardingProps) {
  const router = useRouter();

  // Safely extract search params (handling test mocks or lack of Suspense boundary)
  let searchParamDomain: string | null = null;
  try {
    const sp = typeof useSearchParams === "function" ? useSearchParams() : null;
    searchParamDomain = sp?.get("solution") || sp?.get("entry_domain") || sp?.get("domain") || null;
  } catch {
    // fallback if outside Suspense
  }
  if (!searchParamDomain && typeof window !== "undefined" && window.location?.search) {
    const sp = new URLSearchParams(window.location.search);
    searchParamDomain = sp.get("solution") || sp.get("entry_domain") || sp.get("domain") || null;
  }

  const nextPathDomain = domainFromWorkspaceEntryPath(nextPath);

  // Extract from cookies
  let cookieDomain: string | null = null;
  if (typeof document !== "undefined" && document.cookie) {
    const match = document.cookie.match(/spine_entry_domain=([^;]+)/);
    if (match) {
      try { cookieDomain = decodeURIComponent(match[1].trim()); } catch { /* ignore */ }
    }
  }

  const [choices, setChoices] = useState<WorkRole[]>([]);
  const [role, setRole] = useState<WorkRole | null>(null);
  const [industry, setIndustry] = useState("");
  const [organization, setOrganization] = useState("");
  const [tenantName, setTenantName] = useState<string | null>(null);
  const [membershipRole, setMembershipRole] = useState<string | null>(null);
  const [operatingProfile, setOperatingProfile] = useState<RoleResponse["operatingProfile"] | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<"product" | "services">("product");
  const [destination, setDestination] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [roleError, setRoleError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [profileDomain, setProfileDomain] = useState<string | null>(null);

  const isFounderHost =
    (typeof window !== "undefined" && window.location?.hostname?.startsWith("founder")) ||
    membershipRole === "founder";

  const rawDomainCandidate =
    initialEntryDomain ||
    searchParamDomain ||
    nextPathDomain ||
    cookieDomain ||
    profileDomain ||
    (isFounderHost ? "founderops" : "account-success");

  const normalizedDomain = rawDomainCandidate.trim().toLowerCase();
  const canonicalDomain =
    HYPHENATED_SOLUTION_ALIASES[normalizedDomain] ||
    resolveOperationalProjection(normalizedDomain) ||
    estateProjectionIdForLabel(normalizedDomain) ||
    normalizedDomain;
  const domainLabel = resolveDomainLabel(canonicalDomain);
  const defaultDestination = canonicalDomain === "personal" ? "/workspace/personal/notes"
    : `/workspace/work/${canonicalDomain}/${resolveSolutionEntry(canonicalDomain)?.defaultView ?? "dashboard"}`;
  const signInHref = `/login?${new URLSearchParams({
    next: safeWorkspacePath(nextPath) || defaultDestination, entry_domain: canonicalDomain,
  })}`;

  const loadChoices = useCallback(async () => {
    setLoading(true); setRoleError(null);
    try {
      const response = await fetch("/api/onboarding/start-workspace", { cache: "no-store" });
      if (response.status === 401) { router.replace(signInHref); return; }
      if (!response.ok) throw new Error("roles_unavailable");
      const data = await response.json() as RoleResponse;
      const permitted = WORK_ROLE_OPTIONS.filter((option) => data.availableWorkRoles?.includes(option.role));
      if (!permitted.length) throw new Error("roles_unavailable");
      const permittedRoles = permitted.map((option) => option.role);
      setChoices(permittedRoles);
      const existing = workProfileFromMetadata({ work_profile: data.workProfile });

      const domainForProfile = existing?.projectionId || null;
      if (domainForProfile) setProfileDomain(domainForProfile);

      // Auto-derive default role for this domain
      const targetRole =
        DOMAIN_TO_DEFAULT_ROLE[canonicalDomain] ||
        DOMAIN_TO_DEFAULT_ROLE[normalizedDomain] ||
        null;
      const existingRole = existing?.projectionId === canonicalDomain && permittedRoles.includes(existing.role) ? existing.role : null;
      const matching = WORK_ROLE_OPTIONS.find((option) => option.projectionId === canonicalDomain && permittedRoles.includes(option.role));
      const resolvedRole = existingRole ?? (targetRole && permittedRoles.includes(targetRole) ? targetRole : matching?.role);
      if (!resolvedRole) {
        setChoices([]);
        setRole(null);
        setRoleError("Your account does not have access to this workbench. Sign in with an authorized account.");
        return;
      }
      setRole(resolvedRole);
      setIndustry(existing?.industry ?? "");
      setOrganization(existing?.organization ?? data.tenantName ?? "");
      setTenantName(data.tenantName ?? null);
      setMembershipRole(data.membershipRole ?? null);
      setOperatingProfile(data.operatingProfile ?? null);
      if (data.operatingProfile?.primary_category) {
        setSelectedCategory(data.operatingProfile.primary_category);
      }
    } catch { setRoleError("We couldn't load your workspace membership. Retry or return to sign in."); }
    finally { setLoading(false); }
  }, [router, canonicalDomain, normalizedDomain, signInHref]);
  useEffect(() => { void loadChoices(); }, [loadChoices]);

  const isOwner =
    membershipRole === "owner" ||
    membershipRole === "admin" ||
    membershipRole === "founder";

  async function saveRole() {
    if (!role || !industry.trim() || saving) return;
    setSaving(true); setSaveError(null);
    try {
      const payload: Record<string, unknown> = {
        role,
        industry: industry.trim(),
        entryDomain: canonicalDomain,
      };
      if (organization.trim()) {
        payload.organization = organization.trim();
      }
      if (isOwner && !operatingProfile) {
        payload.operatingProfile = {
          offeringCategory: selectedCategory,
        };
      }
      const response = await fetch("/api/onboarding/start-workspace", {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (response.status === 401) { router.replace(signInHref); return; }
      const data = await response.json() as { workProfile?: WorkProfile; next?: string };
      const profile = workProfileFromMetadata({ work_profile: data.workProfile });
      if (!response.ok || !profile || profile.role !== role || profile.projectionId !== canonicalDomain) throw new Error("role_not_saved");

      // Trigger host discovery non-blockingly in the background
      void fetch("/api/onboarding/host-discovery", { cache: "no-store" }).catch(() => {});

      // Direct navigation to domain dashboard (or safe nextPath)
      const hasExplicitNext = Boolean(nextPath && nextPath !== "/workspace/my-work");
      const destination =
        (hasExplicitNext && nextPath && safeWorkspacePath(nextPath) && (!nextPath.startsWith("/workspace/work/") || nextPath.startsWith(`/workspace/work/${canonicalDomain}/`)))
          ? nextPath
          : (data.next || defaultDestination);

      setDestination(destination);
      router.replace(destination);
      router.refresh();
    } catch { setDestination(null); setSaveError("Your preferences could not be saved. Please try again."); }
    finally { setSaving(false); }
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-[#EBF7FF] via-[#F4FAFF] to-background text-foreground">
      <div className="mx-auto max-w-2xl space-y-8 px-5 py-8 sm:px-8 sm:py-14">
        <PlatformBrandLink />
        <div className="rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-10 space-y-7 text-card-foreground">
          {!destination ? <>
            <div className="space-y-5">
              <div className="flex items-center gap-3 text-sm text-[#526479] dark:text-slate-400">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary"><PanelsTopLeft className="size-5" aria-hidden="true" /></span>
                <div><p className="font-medium text-foreground">{domainLabel} workbench</p>{tenantName ? <p className="mt-0.5 flex items-center gap-1.5 text-xs"><Building2 className="size-3" aria-hidden="true" />{tenantName}</p> : null}</div>
              </div>
              <header className="space-y-2">
                <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">Set up your workspace</h1>
                <p className="text-sm leading-relaxed text-[#526479] dark:text-slate-400">Choose your industry to tailor your workspace.</p>
              </header>
            </div>
            {loading ? <p role="status" className="flex items-center gap-2"><Loader2 className="size-4 animate-spin" />Loading workspace options…</p> : null}
            {roleError ? <div role="alert" className="space-y-2 text-sm text-destructive"><p>{roleError}</p><Button variant="outline" onClick={() => void loadChoices()}>Retry role options</Button><a className="ml-3 underline" href={signInHref}>Sign in</a></div> : null}
            {!loading && !roleError && choices.length > 0 ? <form className="space-y-6" onSubmit={(event) => { event.preventDefault(); void saveRole(); }}>
              {isOwner && !operatingProfile ? (
                <fieldset className="grid gap-3 sm:grid-cols-2">
                  <legend className="mb-3 font-medium">Organization operating model</legend>
                  <label className={`flex cursor-pointer items-start gap-3 rounded-lg border p-4 ${selectedCategory === "product" ? "border-primary bg-primary/5" : "border-border"}`}>
                    <input type="radio" name="operating-model" value="product" checked={selectedCategory === "product"} onChange={() => setSelectedCategory("product")} disabled={saving} />
                    <div>
                      <span className="text-sm font-semibold block">Product Organization</span>
                      <span className="text-xs text-[#526479] dark:text-slate-400 block mt-0.5">Software, SaaS, subscriptions, adoption & retention</span>
                    </div>
                  </label>
                  <label className={`flex cursor-pointer items-start gap-3 rounded-lg border p-4 ${selectedCategory === "services" ? "border-primary bg-primary/5" : "border-border"}`}>
                    <input type="radio" name="operating-model" value="services" checked={selectedCategory === "services"} onChange={() => setSelectedCategory("services")} disabled={saving} />
                    <div>
                      <span className="text-sm font-semibold block">Services Organization</span>
                      <span className="text-xs text-[#526479] dark:text-slate-400 block mt-0.5">Consulting, deliverables, milestones & utilization</span>
                    </div>
                  </label>
                </fieldset>
              ) : operatingProfile ? (
                <div className="rounded-lg border border-border bg-muted/30 p-3 text-xs text-[#526479] dark:text-slate-400 flex items-center justify-between">
                  <span>Organization operating model:</span>
                  <Badge variant="outline" className="font-medium text-foreground">
                    {operatingProfile.primary_category === "services" ? "Services Organization" : "Product Organization"}
                  </Badge>
                </div>
              ) : null}
              <div className="space-y-2">
                <label className="space-y-2 text-sm font-medium block">Industry
                  <select className="block min-h-11 w-full rounded-lg border bg-background px-3 py-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" required value={industry} onChange={(event) => setIndustry(event.target.value)} disabled={saving}>
                    <option value="">Choose your industry</option>
                    {[["saas", "SaaS / Technology"], ["retail", "Retail / Commerce"], ["services", "Professional Services"], ["healthcare", "Healthcare"], ["fintech", "Financial Services"], ["manufacturing", "Manufacturing"], ["other", "Other / Personal"]].map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                  </select>
                </label>
              </div>
              {saveError ? <p role="alert" className="text-sm text-destructive">{saveError}</p> : null}
              <div className="border-t border-border pt-6">
                <Button size="lg" type="submit" disabled={saving || !role || !industry.trim()} className="w-full gap-2">
                  {saving ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
                  {saving ? "Saving your preferences…" : "Continue to Workbench"}
                  {!saving ? <ArrowRight className="size-4" aria-hidden="true" /> : null}
                </Button>
                <p className="mt-3 text-center text-xs text-[#526479] dark:text-slate-400">You can connect your tools from the workbench.</p>
              </div>
            </form> : null}
          </> : <>
            <div role="status" className="space-y-4 py-8 text-center">
              <Loader2 className="mx-auto size-7 animate-spin text-primary" aria-hidden="true" />
              <h1 className="text-2xl font-semibold tracking-tight">Opening your workspace…</h1>
              <p className="text-sm text-[#526479] dark:text-slate-400">Your preferences are saved.</p>
            </div>
            <a href={destination} className="flex items-center justify-center gap-2 rounded-md text-sm font-medium text-primary underline underline-offset-4 focus-visible:ring-2 focus-visible:ring-ring">Open workbench <ArrowRight className="size-4" aria-hidden="true" /></a>
          </>}
        </div>
      </div>
    </main>
  );
}
