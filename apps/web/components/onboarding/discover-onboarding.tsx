"use client";

/**
 * Onboarding: Discover — the single onboarding step.
 *
 * Explores the user's ALREADY CONNECTED environment.
 * Does NOT force new connections. Does NOT ask for identity
 * (Descope already provided it). Does NOT ask for organization/role
 * (resolved server-side from Descope tenant).
 *
 * Flow:
 *   Descope auth → automatic host discovery → show what's connected → workspace
 *
 * Design: honest states. Never celebrate when nothing was found.
 */

import { startTransition, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Loader2,
  CheckCircle,
  Monitor,
  Globe,
  Database,
  Plug,
  Bot,
  ArrowRight,
  Terminal,
} from "lucide-react";
import { getHostLogo } from "@/lib/host-logos";
import { workspaceEntryPath } from "@/lib/auth/session-identity";
import { PlatformBrandLink } from "@/components/brand/platform-brand-link";
import { IndustryStep, OrganizationStep, RoleStep } from "./steps";
import type { Industry, Role } from "@/lib/data/types";

interface DiscoveredHost {
  id: string;
  kind: string;
  status: "discovered" | "declared" | "unavailable";
  mcpServers: number;
  skills: number;
  plugins: number;
  agents: number;
  externalAccounts: string[];
}

interface ExternalAccount {
  provider: string;
  account: string;
  hosts: string[];
}

interface DiscoveryResult {
  hosts: DiscoveredHost[];
  externalAccounts: ExternalAccount[];
  observedAt: string;
}

const HOST_ICONS: Record<string, typeof Monitor> = {
  "ai-agent": Bot,
  cli: Terminal,
  editor: Monitor,
  repo: Database,
  "shared-root": Globe,
};

interface DiscoverOnboardingProps {
  nextPath?: string;
}

export function DiscoverOnboarding({ nextPath }: DiscoverOnboardingProps) {
  const router = useRouter();
  const [discovery, setDiscovery] = useState<DiscoveryResult | null>(null);
  const [role, setRole] = useState<Role | null>(null);
  const [industry, setIndustry] = useState<Industry | null>(null);
  const [organization, setOrganization] = useState("");
  const [accountContext, setAccountContext] = useState<"personal" | "organization" | null>(null);
  const [hostContext, setHostContext] = useState<"ai-host" | "enterprise-sso" | "workspace" | null>(null);
  const [loading, setLoading] = useState(true);
  const [completing, setCompleting] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function runDiscovery() {
      try {
        const res = await fetch("/api/onboarding/host-discovery", {
          method: "GET",
        });
        if (!res.ok) throw new Error(`Discovery failed: ${res.status}`);
        const data = (await res.json()) as DiscoveryResult;
        if (!cancelled) setDiscovery(data);
      } catch (err) {
        console.error("Host discovery failed:", err);
        if (!cancelled) {
          setDiscovery({
            hosts: [],
            externalAccounts: [],
            observedAt: new Date().toISOString(),
          });
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    startTransition(() => {
      void runDiscovery();
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const profileComplete =
    accountContext === "personal"
      ? Boolean(role && industry)
      : Boolean(role && industry && organization.trim());

  const handleContinue = async () => {
    if (!profileComplete) return;
    setCompleting(true);
    const destination = workspaceEntryPath(nextPath);
    try {
      const started = await fetch(
        `/api/onboarding/start-workspace?next=${encodeURIComponent(destination)}`,
        { method: "POST" }
      );
      if (started.status === 401) {
        router.replace(`/login?next=${encodeURIComponent("/onboarding/welcome")}`);
        return;
      }
      const startedBody = (await started.json().catch(() => null)) as { tenantId?: string } | null;
      if (!started.ok || !startedBody?.tenantId) {
        setCompleting(false);
        return;
      }

      // 2. Create tenant schema based on discovered hosts
      if (discovery && discovery.hosts.length > 0) {
        try {
          const hostCapabilities = discovery.hosts.flatMap((h) => {
            const caps: string[] = [];
            if (h.mcpServers > 0) caps.push("mcp");
            if (h.skills > 0) caps.push("skills");
            if (h.plugins > 0) caps.push("plugins");
            caps.push(h.kind);
            return caps;
          });

          await fetch("/api/onboarding/schema", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              hosts: discovery.hosts.map((h) => ({
                id: h.id,
                kind: h.kind,
                mcpServers: h.mcpServers,
                skills: h.skills,
              })),
              externalAccounts: discovery.externalAccounts,
              capabilities: [...new Set(hostCapabilities)],
            }),
          });
        } catch {
          // Best-effort — schema creation failure doesn't block onboarding
        }
      }

      // 3. Mark onboarding as complete
      await fetch("/api/onboarding/state", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tenantId: startedBody.tenantId,
          profile:
            accountContext === "personal" && role && industry
              ? { accountContext, role, industry, hostContext }
              : accountContext === "organization" && role && industry && organization.trim()
                ? { accountContext, role, industry, organization: organization.trim(), hostContext }
                : undefined,
          completed: true,
        }),
      });
    } catch {
      setCompleting(false);
      return;
    }
    router.replace(destination);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center space-y-3">
          <Loader2 className="w-6 h-6 animate-spin text-primary mx-auto" />
          <p className="text-sm text-muted-foreground">
            Discovering your connected environment…
          </p>
        </div>
      </div>
    );
  }

  const hosts = discovery?.hosts ?? [];
  const accounts = discovery?.externalAccounts ?? [];
  const discoveredHosts = hosts.filter((h) => h.status === "discovered");
  const declaredHosts = hosts.filter((h) => h.status === "declared");
  const hasAnything = hosts.length > 0 || accounts.length > 0;

  return (
    <div
      className="min-h-screen"
      style={{ background: "var(--iw-bg-hero, linear-gradient(160deg,#EAF4FF 0%,#F7FBFF 55%,#FFFFFF 100%))" }}
    >
      <div className="max-w-2xl mx-auto px-6 py-16 space-y-8">
        <PlatformBrandLink />
        {/* Header — different copy based on discovery results */}
        <div className="space-y-3">
          {hasAnything ? (
            <>
              <div className="flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-emerald-500" />
                <h1 className="text-xl font-bold text-foreground">
                  Your environment is connected
                </h1>
              </div>
              <p className="text-sm text-muted-foreground max-w-lg">
                We found {hosts.length} host{hosts.length !== 1 ? "s" : ""}{" "}
                and {accounts.length} account
                {accounts.length !== 1 ? "s" : ""} already connected. No new
                connections needed — SpineWorkspace works with what you already
                have.
              </p>
            </>
          ) : (
            <>
              <h1 className="text-xl font-bold text-foreground">
                Nothing discovered yet
              </h1>
              <p className="text-sm text-muted-foreground max-w-lg">
                We did not find any connected tools on this machine. The
                workspace will show an honest empty state — never placeholder
                data. You can connect tools later from the Connected Ecosystem.
              </p>
            </>
          )}
        </div>

        {/* Discovered hosts */}
        {discoveredHosts.length > 0 && (
          <div className="space-y-2">
            <h2 className="text-sm font-semibold text-foreground">
              Discovered hosts
            </h2>
            {discoveredHosts.map((host) => {
              const Icon = HOST_ICONS[host.kind] || Monitor;
              const logo = getHostLogo(host.id);
              return (
                <div
                  key={host.id}
                  className="flex items-center gap-3 py-2 border-b border-border/50"
                >
                  {logo ? (
                    <img
                      src={logo.src}
                      alt={logo.alt}
                      className="w-5 h-5 rounded shrink-0"
                    />
                  ) : (
                    <Icon className="w-4 h-4 text-muted-foreground shrink-0" />
                  )}
                  <div className="flex-1 min-w-0">
                    <span className="text-sm font-medium text-foreground">
                      {host.id}
                    </span>
                    <span className="text-xs text-muted-foreground ml-2">
                      {host.mcpServers > 0 && `${host.mcpServers} MCP`}
                      {host.skills > 0 && ` · ${host.skills} skills`}
                      {host.plugins > 0 && ` · ${host.plugins} plugins`}
                    </span>
                  </div>
                  <Badge
                    variant="secondary"
                    className="text-emerald-600 bg-emerald-500/10 text-[10px]"
                  >
                    Active
                  </Badge>
                </div>
              );
            })}
          </div>
        )}

        {/* Declared hosts */}
        {declaredHosts.length > 0 && (
          <div className="space-y-2">
            <h2 className="text-sm font-semibold text-foreground">
              Configured but not detected
            </h2>
            {declaredHosts.map((host) => (
              <div
                key={host.id}
                className="flex items-center gap-3 py-2 opacity-60 border-b border-border/50"
              >
                <Plug className="w-4 h-4 text-muted-foreground shrink-0" />
                <div className="flex-1 min-w-0">
                  <span className="text-sm font-medium text-foreground">
                    {host.id}
                  </span>
                </div>
                <Badge variant="outline" className="text-[10px]">
                  Not detected
                </Badge>
              </div>
            ))}
          </div>
        )}

        {/* External accounts */}
        {accounts.length > 0 && (
          <div className="space-y-2">
            <h2 className="text-sm font-semibold text-foreground">
              External accounts
            </h2>
            <p className="text-xs text-muted-foreground">
              Connected through your hosts. Credentials stay with the host.
            </p>
            {accounts.map((acct) => {
              const logo = getHostLogo(acct.provider);
              return (
                <div
                  key={`${acct.provider}-${acct.account}`}
                  className="flex items-center gap-3 py-2 border-b border-border/50"
                >
                  {logo ? (
                    <img
                      src={logo.src}
                      alt={logo.alt}
                      className="w-5 h-5 rounded shrink-0"
                    />
                  ) : (
                    <Globe className="w-4 h-4 text-muted-foreground shrink-0" />
                  )}
                  <div className="flex-1 min-w-0">
                    <span className="text-sm font-medium text-foreground">
                      {acct.provider}
                    </span>
                    <span className="text-xs text-muted-foreground ml-2">
                      {acct.account} · via {acct.hosts.join(", ")}
                    </span>
                  </div>
                  <Badge variant="secondary" className="text-[10px]">
                    Connected
                  </Badge>
                </div>
              );
            })}
          </div>
        )}

        {/* Work profile — required before the workspace launches.
            Organization establishes the tenant binding; industry provides
            business metadata; role scopes which projections are provisioned.
            Joining an existing organization goes through its approval policy —
            entering a name here never grants access by itself. */}
        <div className="space-y-8 pt-2">
          {/* Account context — personal workspace or organization tenant.
              Organization context creates/claims a tenant binding; personal
              keeps the user in their own workspace scope. */}
          <div>
            <h2 className="text-xl font-semibold text-foreground mb-2">How will you use SpineWorkspace?</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4">
              {([
                { id: "personal" as const, name: "Personal", desc: "Your own workspace — no organization" },
                { id: "organization" as const, name: "Organization", desc: "Join or create an organization workspace" },
              ]).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setAccountContext(opt.id)}
                  className={`rounded-lg border p-4 text-left transition-colors ${
                    accountContext === opt.id
                      ? "border-primary bg-primary/5"
                      : "border-border hover:border-primary/50"
                  }`}
                >
                  <p className="font-medium text-foreground">{opt.name}</p>
                  <p className="text-xs text-muted-foreground mt-1">{opt.desc}</p>
                  {accountContext === opt.id && (
                    <p className="mt-2 text-xs font-medium text-primary">Selected</p>
                  )}
                </button>
              ))}
            </div>
          </div>

          {accountContext === "organization" && (
            <OrganizationStep
              tenant={organization}
              onTenantChange={setOrganization}
              isValid={organization.trim().length > 0}
            />
          )}
          <IndustryStep selectedIndustry={industry} onIndustrySelect={setIndustry} />
          <RoleStep selectedRole={role} onRoleSelect={setRole} />

          {/* Host environment — records where the user intends to work from.
              The actual binding happens later through the real OAuth/federation
              flows; this pick only shapes the first-workspace guidance. */}
          <div>
            <h2 className="text-xl font-semibold text-foreground mb-2">Where will you work from?</h2>
            <p className="text-sm text-muted-foreground mb-4">
              You can connect or change hosts later — this only sets your starting guidance.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {([
                { id: "ai-host" as const, name: "AI host", desc: "ChatGPT, Claude, Perplexity, Cursor…" },
                { id: "enterprise-sso" as const, name: "Enterprise SSO", desc: "Okta or your identity provider" },
                { id: "workspace" as const, name: "Just the workspace", desc: "Work in SpineWorkspace directly" },
              ]).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setHostContext(opt.id)}
                  className={`rounded-lg border p-4 text-left transition-colors ${
                    hostContext === opt.id
                      ? "border-primary bg-primary/5"
                      : "border-border hover:border-primary/50"
                  }`}
                >
                  <p className="font-medium text-foreground text-sm">{opt.name}</p>
                  <p className="text-xs text-muted-foreground mt-1">{opt.desc}</p>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Continue */}
        <div className="pt-4">
          <Button
            onClick={handleContinue}
            disabled={completing || !profileComplete}
            size="lg"
            className="gap-2"
          >
            {completing ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <ArrowRight className="w-4 h-4" />
            )}
            {completing ? "Setting up workspace…" : "Continue to workspace"}
          </Button>
        </div>
      </div>
    </div>
  );
}
