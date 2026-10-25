"use client";

/** Identity → durable work profile → verified host reports → authorized workspace. */
import { useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  WORK_ROLE_OPTIONS,
  workProfileFromMetadata,
  workProfileEntryPath,
  safeWorkspacePath,
  estateProjectionIdForLabel,
  WORK_PROJECTIONS,
  WORK_ALIASES,
  CANONICAL_SOLUTION_ENTRIES,
  resolveSolutionEntry,
  resolveOperationalProjection,
  type WorkProfile,
  type WorkRole,
} from "@spineworkspace/workbench-config";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PlatformBrandLink } from "@/components/brand/platform-brand-link";
import { Loader2, ArrowRight, CheckCircle, Globe, Copy, Check, ExternalLink, Sparkles } from "lucide-react";

interface HostReport {
  id: string; kind: string; status: "discovered" | "declared" | "unavailable";
  mcpServers: number | null; skills: number | null; plugins: number | null; agents: number | null;
}
interface DiscoveryResult { hosts: HostReport[]; externalAccounts: { provider: string; account: string; hosts: string[] }[] }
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
  "technical-account-success": "cs-manager",
  sales: "sales-rep",
  revops: "revops",
  marketing: "marketing",
  content: "marketing",
  service: "operations",
  support: "support",
  productengineering: "engineering",
  product: "product",
  finance: "finance",
  humanresources: "hr",
  legal: "legal",
  founderops: "founder",
  operations: "operations",
  ops: "founder",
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
  ops: "founder",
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

function hostSummary(host: HostReport): string {
  const counts = [[host.mcpServers, "MCP servers"], [host.skills, "skills"], [host.plugins, "plugins"], [host.agents, "agents"]] as const;
  const known = counts.filter(([count]) => typeof count === "number");
  if (!known.length) return "Environment reported; tool counts are unavailable.";
  return `${known.map(([count, label]) => `${count} ${label}`).join(" · ")} reported${known.length < counts.length ? " · Other tool counts are unknown." : ""}`;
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

  // Extract from nextPath
  let nextPathDomain: string | null = null;
  if (nextPath) {
    const match = nextPath.match(/\/workspace\/work\/([^/?#]+)/);
    if (match) nextPathDomain = match[1];
  }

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
  const [savedProfile, setSavedProfile] = useState<WorkProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [roleError, setRoleError] = useState<string | null>(null);
  const [discovery, setDiscovery] = useState<DiscoveryResult | null>(null);
  const [discovering, setDiscovering] = useState(false);
  const [discoveryError, setDiscoveryError] = useState<string | null>(null);
  const [copiedMcpUrl, setCopiedMcpUrl] = useState(false);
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

  const copyMcp = useCallback(async () => {
    try {
      await navigator.clipboard.writeText("https://mcp.spineworkspace.com");
      setCopiedMcpUrl(true);
      setTimeout(() => setCopiedMcpUrl(false), 2000);
    } catch {
      // ignore clipboard error
    }
  }, []);

  const loadChoices = useCallback(async () => {
    setLoading(true); setRoleError(null);
    try {
      const response = await fetch("/api/onboarding/start-workspace", { cache: "no-store" });
      if (response.status === 401) { router.replace("/login?next=%2Fonboarding%2Fwelcome"); return; }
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
        "cs-manager";
      let resolvedRole: WorkRole = targetRole;
      if (!permittedRoles.includes(targetRole)) {
        // Find matching role for this projection if available
        const matching = WORK_ROLE_OPTIONS.find(
          (opt) => permittedRoles.includes(opt.role) && opt.projectionId === canonicalDomain
        );
        resolvedRole = matching ? matching.role : permittedRoles[0];
      }

      setRole(existing?.role && !initialEntryDomain && !searchParamDomain ? existing.role : resolvedRole);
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
  }, [router, canonicalDomain, initialEntryDomain, searchParamDomain]);
  useEffect(() => { void loadChoices(); }, [loadChoices]);

  async function explore() {
    setDiscovering(true); setDiscoveryError(null); setDiscovery(null);
    try {
      const response = await fetch("/api/onboarding/host-discovery", { cache: "no-store" });
      if (response.status === 401) { router.replace("/login?next=%2Fonboarding%2Fwelcome"); return; }
      if (!response.ok) throw new Error("discovery_unavailable");
      const data = await response.json() as DiscoveryResult;
      if (!Array.isArray(data.hosts) || !Array.isArray(data.externalAccounts)) throw new Error("invalid_report");
      setDiscovery(data);
    } catch { setDiscoveryError("We couldn't load host reports. This does not tell us whether your host has connected tools."); }
    finally { setDiscovering(false); }
  }

  const isOwner =
    membershipRole === "owner" ||
    membershipRole === "admin" ||
    membershipRole === "founder";

  async function saveRole() {
    if (!role || !industry.trim() || !organization.trim() || saving) return;
    setSaving(true); setRoleError(null);
    try {
      const payload: Record<string, unknown> = {
        role,
        industry: industry.trim(),
        organization: organization.trim(),
        entryDomain: canonicalDomain,
      };
      if (isOwner && !operatingProfile) {
        payload.operatingProfile = {
          offeringCategory: selectedCategory,
        };
      }
      const response = await fetch("/api/onboarding/start-workspace", {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (response.status === 401) { router.replace("/login?next=%2Fonboarding%2Fwelcome"); return; }
      const data = await response.json() as { workProfile?: WorkProfile; next?: string };
      const profile = workProfileFromMetadata({ work_profile: data.workProfile });
      if (!response.ok || !profile || profile.role !== role) throw new Error("role_not_saved");
      setSavedProfile(profile);

      // Trigger host discovery non-blockingly in the background
      void fetch("/api/onboarding/host-discovery", { cache: "no-store" }).catch(() => {});

      // Direct navigation to domain dashboard (or safe nextPath)
      const defaultDestination = `/workspace/work/${canonicalDomain}/dashboard`;
      const hasExplicitNext = Boolean(nextPath && nextPath !== "/workspace/my-work");
      const destination =
        (hasExplicitNext && nextPath && safeWorkspacePath(nextPath) && (!nextPath.startsWith("/workspace/work/") || nextPath.startsWith(`/workspace/work/${canonicalDomain}/`)))
          ? nextPath
          : (data.next || defaultDestination);

      router.replace(destination);
      router.refresh();
    } catch { setRoleError("Your work profile wasn't saved. Retry before continuing to the workspace."); }
    finally { setSaving(false); }
  }

  const reported = discovery?.hosts.filter((host) => host.status === "discovered") ?? [];
  return (
    <main className="min-h-screen bg-[var(--iw-bg-hero,#EAF4FF)]">
      <div className="mx-auto max-w-3xl space-y-8 px-5 py-12 sm:px-8">
        <PlatformBrandLink />
        <div className="rounded-2xl border border-border bg-background p-6 shadow-sm sm:p-8 space-y-6">
          {!savedProfile ? <>
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3.5 py-1.5 text-xs font-semibold text-primary">
                <Sparkles className="size-3.5" />
                <span>Selected Solution Workbench: {domainLabel}</span>
              </div>
              <header className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-primary">Ready on day one</p>
                <h1 className="text-2xl font-bold text-foreground">Set up your workspace</h1>
                <p className="text-sm text-muted-foreground">Every domain is already projected from Spine Fabric. Your domain workbench opens directly with your organization context.</p>
                {tenantName ? <p className="text-sm">Current workspace: {tenantName}</p> : null}
              </header>
            </div>
            {loading ? <p role="status" className="flex items-center gap-2"><Loader2 className="size-4 animate-spin" />Loading your role options…</p> : null}
            {roleError ? <div role="alert" className="space-y-2 text-sm text-destructive"><p>{roleError}</p><Button variant="outline" onClick={() => void loadChoices()}>Retry role options</Button><a className="ml-3 underline" href="/login?next=%2Fonboarding%2Fwelcome">Sign in</a></div> : null}
            {!loading && choices.length > 0 ? <>
              {isOwner && !operatingProfile ? (
                <fieldset className="grid gap-3 sm:grid-cols-2">
                  <legend className="mb-3 font-medium">Organization operating model</legend>
                  <label className={`flex cursor-pointer items-start gap-3 rounded-lg border p-4 ${selectedCategory === "product" ? "border-primary bg-primary/5" : "border-border"}`}>
                    <input type="radio" name="operating-model" value="product" checked={selectedCategory === "product"} onChange={() => setSelectedCategory("product")} disabled={saving} />
                    <div>
                      <span className="text-sm font-semibold block">Product Organization</span>
                      <span className="text-xs text-muted-foreground block mt-0.5">Software, SaaS, subscriptions, adoption & retention</span>
                    </div>
                  </label>
                  <label className={`flex cursor-pointer items-start gap-3 rounded-lg border p-4 ${selectedCategory === "services" ? "border-primary bg-primary/5" : "border-border"}`}>
                    <input type="radio" name="operating-model" value="services" checked={selectedCategory === "services"} onChange={() => setSelectedCategory("services")} disabled={saving} />
                    <div>
                      <span className="text-sm font-semibold block">Services Organization</span>
                      <span className="text-xs text-muted-foreground block mt-0.5">Consulting, deliverables, milestones & utilization</span>
                    </div>
                  </label>
                </fieldset>
              ) : operatingProfile ? (
                <div className="rounded-lg border border-border bg-muted/30 p-3 text-xs text-muted-foreground flex items-center justify-between">
                  <span>Organization operating model:</span>
                  <Badge variant="outline" className="font-medium text-foreground">
                    {operatingProfile.primary_category === "services" ? "Services Organization" : "Product Organization"}
                  </Badge>
                </div>
              ) : null}
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="space-y-2 text-sm font-medium">Organization or personal workspace
                  <input className="block w-full rounded-lg border bg-background px-3 py-2" value={organization} onChange={(event) => setOrganization(event.target.value)} maxLength={200} disabled={saving} />
                </label>
                <label className="space-y-2 text-sm font-medium">Industry
                  <select className="block w-full rounded-lg border bg-background px-3 py-2" value={industry} onChange={(event) => setIndustry(event.target.value)} disabled={saving}>
                    <option value="">Choose your industry</option>
                    {[["saas", "SaaS / Technology"], ["retail", "Retail / Commerce"], ["services", "Professional Services"], ["healthcare", "Healthcare"], ["fintech", "Financial Services"], ["manufacturing", "Manufacturing"], ["other", "Other / Personal"]].map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                  </select>
                </label>
              </div>
              <p className="text-xs text-muted-foreground">The organization name labels this account. It does not create a second account, join another tenant, or change membership permissions.</p>
              <Button size="lg" onClick={() => void saveRole()} disabled={saving || !role || !industry || !organization.trim()} className="gap-2">
                {saving ? <Loader2 className="size-4 animate-spin" /> : <ArrowRight className="size-4" />}Save role and continue
              </Button>
            </> : null}
          </> : <>
            <header className="space-y-2">
              <p className="text-sm font-semibold text-primary">{WORK_ROLE_OPTIONS.find((option) => option.role === savedProfile.role)?.label} · profile saved</p>
              <h1 className="text-2xl font-bold">{discovering ? "Loading host reports" : discoveryError ? "Host discovery unavailable" : reported.length > 0 ? "This account already has a host connection" : "No host reports yet"}</h1>
              <p className="text-sm text-muted-foreground">One sign-in covers the account. A host connection is reused for every domain. SpineWorkspace does not open a second connection for a tool the host already has, and it does not copy the host’s credentials.</p>
              {savedProfile.role === "founder" ? <p className="text-sm text-muted-foreground">As founder you see every domain from this one account. Each domain reads the same Spine Fabric.</p> : <p className="text-sm text-muted-foreground">Your role opens its views first. Those views read the same Spine Fabric as the rest of the account.</p>}
            </header>
            {discovering ? <p role="status" className="flex items-center gap-2"><Loader2 className="size-4 animate-spin" />Checking reported environments…</p> : null}
            {discoveryError ? <div role="alert" className="space-y-3"><p className="text-sm text-destructive">{discoveryError}</p><Button variant="outline" onClick={() => void explore()}>Retry discovery</Button></div> : null}
            {!discovering && !discoveryError && reported.length === 0 ? (
              <div className="rounded-xl border border-primary/20 bg-primary/5 p-5 space-y-4">
                <div className="flex items-center gap-2 text-primary font-semibold text-sm">
                  <Sparkles className="size-4" />
                  <span>Connect your first AI Host or Data Source</span>
                </div>
                <p className="text-sm text-muted-foreground">
                  SpineWorkspace connects once to your existing tools and host environment. Add the Governed MCP endpoint (<code className="font-mono text-xs">spinenetworkMCP</code>) to ChatGPT, Claude, or Cursor to begin automatic discovery (with <code className="font-mono text-xs">SPINEWORKSPACE_TENANT_ID</code>, <code className="font-mono text-xs">SPINEWORKSPACE_ORGANIZATION_ID</code>, <code className="font-mono text-xs">SPINEWORKSPACE_CLIENT_ID</code>):
                </p>
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                  <code className="flex-1 rounded-md border border-border bg-background px-3 py-2 text-xs font-mono select-all break-all">
                    https://mcp.spineworkspace.com
                  </code>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => void copyMcp()}
                    className="gap-2 shrink-0"
                  >
                    {copiedMcpUrl ? <Check className="size-3.5 text-emerald-600" /> : <Copy className="size-3.5" />}
                    {copiedMcpUrl ? "Copied" : "Copy MCP URL"}
                  </Button>
                </div>
                <div className="pt-2 flex flex-wrap items-center justify-between gap-2 border-t border-border/50 text-xs text-muted-foreground">
                  <span>Prefer connecting SaaS systems first?</span>
                  <a
                    href="/workspace/connected-ecosystem"
                    className="text-primary hover:underline inline-flex items-center gap-1 font-medium"
                  >
                    Connected Ecosystem <ExternalLink className="size-3" />
                  </a>
                </div>
              </div>
            ) : null}
            {!discovering && !discoveryError && reported.length > 0 ? <p className="text-sm text-muted-foreground">These host reports are the account’s connections. Open the workspace. Do not connect the same host again.</p> : null}
            <ul className="space-y-3">
              {discovery?.hosts.map((host) => <li key={host.id} className="flex items-start gap-3 rounded-lg border p-4">
                {host.status === "discovered" ? <CheckCircle className="size-5 text-primary" /> : <Globe className="size-5 text-muted-foreground" />}
                <div className="min-w-0 flex-1"><p className="font-medium">{host.id}</p><p className="text-xs text-muted-foreground">{host.status === "discovered" ? hostSummary(host) : "Tools remain unknown until this host submits an authorized report."}</p></div>
                <Badge variant="secondary">{host.status === "discovered" ? "Reported" : host.status === "declared" ? "Not reported" : "Unavailable"}</Badge>
              </li>)}
            </ul>
            <div className="flex flex-wrap gap-3">
              <Button onClick={() => { router.replace(workProfileEntryPath(savedProfile, nextPath)); router.refresh(); }} className="gap-2">Continue to workspace<ArrowRight className="size-4" /></Button>
              <Button variant="outline" disabled={discovering} onClick={() => { setSavedProfile(null); setDiscovery(null); }}>Change work role</Button>
            </div>
          </>}
        </div>
      </div>
    </main>
  );
}
