"use client";

/** Identity → durable work profile → verified host reports → authorized workspace. */
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { WORK_ROLE_OPTIONS, workProfileFromMetadata, workProfileEntryPath, type WorkProfile, type WorkRole } from "@spineworkspace/workbench-config";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PlatformBrandLink } from "@/components/brand/platform-brand-link";
import { workspaceEntryPath } from "@/lib/auth/session-identity";
import { Loader2, ArrowRight, CheckCircle, Globe, Copy, Check, ExternalLink, Sparkles } from "lucide-react";

interface HostReport {
  id: string; kind: string; status: "discovered" | "declared" | "unavailable";
  mcpServers: number | null; skills: number | null; plugins: number | null; agents: number | null;
}
interface DiscoveryResult { hosts: HostReport[]; externalAccounts: { provider: string; account: string; hosts: string[] }[] }
interface RoleResponse { availableWorkRoles?: WorkRole[]; workProfile?: WorkProfile | null; tenantName?: string | null }

function hostSummary(host: HostReport): string {
  const counts = [[host.mcpServers, "MCP servers"], [host.skills, "skills"], [host.plugins, "plugins"], [host.agents, "agents"]] as const;
  const known = counts.filter(([count]) => typeof count === "number");
  if (!known.length) return "Environment reported; tool counts are unavailable.";
  return `${known.map(([count, label]) => `${count} ${label}`).join(" · ")} reported${known.length < counts.length ? " · Other tool counts are unknown." : ""}`;
}

export function DiscoverOnboarding({ nextPath }: { nextPath?: string | null }) {
  const router = useRouter();
  // Session exchange decides whether this identity still needs onboarding.
  // Carry the final workspace path through reauthentication, without nesting
  // another onboarding URL that would discard the original destination.
  const signInPath = `/login?next=${encodeURIComponent(workspaceEntryPath(nextPath))}`;
  const [choices, setChoices] = useState<WorkRole[]>([]);
  const [role, setRole] = useState<WorkRole | null>(null);
  const [industry, setIndustry] = useState("");
  const [organization, setOrganization] = useState("");
  const [tenantName, setTenantName] = useState<string | null>(null);
  const [savedProfile, setSavedProfile] = useState<WorkProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [roleError, setRoleError] = useState<string | null>(null);
  const [discovery, setDiscovery] = useState<DiscoveryResult | null>(null);
  const [discovering, setDiscovering] = useState(false);
  const [discoveryError, setDiscoveryError] = useState<string | null>(null);
  const [copiedMcpUrl, setCopiedMcpUrl] = useState(false);

  const copyMcp = useCallback(async () => {
    try {
      await navigator.clipboard.writeText("https://mcp.spineworkspace.com/mcp");
      setCopiedMcpUrl(true);
      setTimeout(() => setCopiedMcpUrl(false), 2000);
    } catch {
      // ignore clipboard error
    }
  }, []);

  const explore = useCallback(async () => {
    setDiscovering(true); setDiscoveryError(null); setDiscovery(null);
    try {
      const response = await fetch("/api/onboarding/host-discovery", { cache: "no-store" });
      if (response.status === 401) { router.replace(signInPath); return; }
      if (!response.ok) throw new Error("discovery_unavailable");
      const data = await response.json() as DiscoveryResult;
      if (!Array.isArray(data.hosts) || !Array.isArray(data.externalAccounts)) throw new Error("invalid_report");
      setDiscovery(data);
    } catch { setDiscoveryError("We couldn't load host reports. This does not tell us whether your host has connected tools."); }
    finally { setDiscovering(false); }
  }, [router, signInPath]);

  const loadChoices = useCallback(async () => {
    setLoading(true); setRoleError(null);
    try {
      const response = await fetch("/api/onboarding/start-workspace", { cache: "no-store" });
      if (response.status === 401) { router.replace(signInPath); return; }
      if (!response.ok) throw new Error("roles_unavailable");
      const data = await response.json() as RoleResponse;
      const existing = workProfileFromMetadata({ work_profile: data.workProfile });
      const permitted = WORK_ROLE_OPTIONS.filter((option) => data.availableWorkRoles?.includes(option.role));
      if (!permitted.length && !existing) throw new Error("roles_unavailable");
      setChoices(permitted.map((option) => option.role));
      setRole(existing?.role ?? null);
      setIndustry(existing?.industry ?? "");
      setOrganization(existing?.organization ?? data.tenantName ?? "");
      setTenantName(data.tenantName ?? null);
      if (existing) {
        setSavedProfile(existing);
        void explore();
      }
    } catch { setRoleError("We couldn't load your workspace membership. Retry or return to sign in."); }
    finally { setLoading(false); }
  }, [router, signInPath, explore]);
  useEffect(() => { void loadChoices(); }, [loadChoices]);

  async function saveRole() {
    if (!role || !industry.trim() || !organization.trim() || saving) return;
    setSaving(true); setRoleError(null);
    try {
      const response = await fetch("/api/onboarding/start-workspace", {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ role, industry: industry.trim(), organization: organization.trim() }),
      });
      if (response.status === 401) { router.replace(signInPath); return; }
      const data = await response.json() as { workProfile?: WorkProfile };
      const profile = workProfileFromMetadata({ work_profile: data.workProfile });
      if (!response.ok || !profile || profile.role !== role) throw new Error("role_not_saved");
      setSavedProfile(profile);
      await explore();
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
            <header className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-primary">Ready on day one</p>
              <h1 className="text-2xl font-bold text-foreground">Choose your work role</h1>
              <p className="text-sm text-muted-foreground">Every domain is already projected from Spine Fabric. Your role chooses which views open first. A founder sees the complete account. Nothing here is engineered per department, and account information stays on this one account.</p>
              {tenantName ? <p className="text-sm">Current workspace: {tenantName}</p> : null}
            </header>
            {loading ? <p role="status" className="flex items-center gap-2"><Loader2 className="size-4 animate-spin" />Loading your role options…</p> : null}
            {roleError ? <div role="alert" className="space-y-2 text-sm text-destructive"><p>{roleError}</p><Button variant="outline" onClick={() => void loadChoices()}>Retry role options</Button><a className="ml-3 underline" href={signInPath}>Sign in</a></div> : null}
            {!loading && choices.length > 0 ? <>
              <fieldset className="grid gap-3 sm:grid-cols-2">
                <legend className="mb-3 font-medium">Work role</legend>
                {WORK_ROLE_OPTIONS.filter((option) => choices.includes(option.role)).map((option) => <label key={option.role} className={`flex cursor-pointer items-center gap-3 rounded-lg border p-4 ${role === option.role ? "border-primary bg-primary/5" : "border-border"}`}>
                  <input type="radio" name="work-role" value={option.role} checked={role === option.role} onChange={() => setRole(option.role)} disabled={saving} />
                  <span className="text-sm font-medium">{option.label}</span>
                </label>)}
              </fieldset>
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
                  SpineWorkspace connects once to your existing tools and host environment. Add the Governed MCP endpoint to ChatGPT, Claude, or Cursor to begin automatic discovery:
                </p>
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                  <code className="flex-1 rounded-md border border-border bg-background px-3 py-2 text-xs font-mono select-all break-all">
                    https://mcp.spineworkspace.com/mcp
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
