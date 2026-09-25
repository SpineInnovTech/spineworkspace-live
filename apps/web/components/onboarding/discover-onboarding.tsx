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
 */

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Loader2,
  CheckCircle,
  Monitor,
  Globe,
  Database,
  Plug,
  Wrench,
  Bot,
  ArrowRight,
  Terminal,
} from "lucide-react";
import { getHostLogo } from "@/lib/host-logos";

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
  "repo": Database,
  "shared-root": Globe,
};

interface DiscoverOnboardingProps {
  nextPath?: string;
}

export function DiscoverOnboarding({ nextPath }: DiscoverOnboardingProps) {
  const router = useRouter();
  const [discovery, setDiscovery] = useState<DiscoveryResult | null>(null);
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
          setDiscovery({ hosts: [], externalAccounts: [], observedAt: new Date().toISOString() });
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    runDiscovery();
    return () => { cancelled = true; };
  }, []);

  const handleContinue = async () => {
    setCompleting(true);
    try {
      // 1. Provision tenant membership (enables AuthorityResolver)
      try {
        await fetch("/api/onboarding/complete-membership", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            userId: "current", // Resolved from session cookie server-side
            tenantId: "current", // Resolved from Descope JWT server-side
            role: "admin",
          }),
        });
      } catch {
        // Best-effort — membership will be auto-provisioned on first projection
      }

      // 2. Create tenant schema based on discovered hosts
      if (discovery && discovery.hosts.length > 0) {
        try {
          const hostCapabilities = discovery.hosts.flatMap(h => {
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
              hosts: discovery.hosts.map(h => ({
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
        body: JSON.stringify({ completed: true }),
      });
    } catch {
      // Best-effort — workspace guard will re-check
    }
    router.replace(nextPath || "/workspace/home");
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center space-y-4">
          <Loader2 className="w-8 h-8 animate-spin text-primary mx-auto" />
          <p className="text-muted-foreground">Discovering your connected environment…</p>
        </div>
      </div>
    );
  }

  const hosts = discovery?.hosts ?? [];
  const accounts = discovery?.externalAccounts ?? [];
  const totalMcp = hosts.reduce((sum, h) => sum + h.mcpServers, 0);
  const totalSkills = hosts.reduce((sum, h) => sum + h.skills, 0);
  const totalPlugins = hosts.reduce((sum, h) => sum + h.plugins, 0);
  const discoveredHosts = hosts.filter((h) => h.status === "discovered");
  const declaredHosts = hosts.filter((h) => h.status === "declared");

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-3xl mx-auto px-6 py-16 space-y-10">
        {/* Header */}
        <div className="text-center space-y-3">
          <CheckCircle className="w-12 h-12 text-green-500 mx-auto" />
          <h1 className="text-3xl font-bold">Your environment is ready</h1>
          <p className="text-muted-foreground max-w-xl mx-auto">
            We discovered your existing connected tools. No new connections needed —
            SpineWorkspace works with what you already have.
          </p>
        </div>

        {/* Summary */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="p-4 text-center">
            <div className="text-2xl font-bold text-primary">{hosts.length}</div>
            <div className="text-xs text-muted-foreground">Hosts</div>
          </Card>
          <Card className="p-4 text-center">
            <div className="text-2xl font-bold text-primary">{totalMcp}</div>
            <div className="text-xs text-muted-foreground">MCP Servers</div>
          </Card>
          <Card className="p-4 text-center">
            <div className="text-2xl font-bold text-primary">{totalSkills}</div>
            <div className="text-xs text-muted-foreground">Skills</div>
          </Card>
          <Card className="p-4 text-center">
            <div className="text-2xl font-bold text-primary">{accounts.length}</div>
            <div className="text-xs text-muted-foreground">External Accounts</div>
          </Card>
        </div>

        {/* Discovered Hosts */}
        {discoveredHosts.length > 0 && (
          <div className="space-y-3">
            <h2 className="text-lg font-semibold">Discovered Hosts</h2>
            <div className="space-y-2">
              {discoveredHosts.map((host) => {
                const Icon = HOST_ICONS[host.kind] || Monitor;
                return (
                  <Card key={host.id} className="p-4 flex items-center gap-4">
                    {(() => {
                      const logo = getHostLogo(host.id);
                      return logo ? (
                        <img src={logo.src} alt={logo.alt} className="w-6 h-6 rounded flex-shrink-0" />
                      ) : (
                        <Icon className="w-5 h-5 text-muted-foreground flex-shrink-0" />
                      );
                    })()}
                    <div className="flex-1 min-w-0">
                      <div className="font-medium">{host.id}</div>
                      <div className="text-xs text-muted-foreground flex gap-3 mt-1">
                        {host.mcpServers > 0 && <span>{host.mcpServers} MCP</span>}
                        {host.skills > 0 && <span>{host.skills} skills</span>}
                        {host.plugins > 0 && <span>{host.plugins} plugins</span>}
                        {host.agents > 0 && <span>{host.agents} agents</span>}
                      </div>
                    </div>
                    <Badge variant="secondary" className="text-green-600 bg-green-500/10">
                      Active
                    </Badge>
                  </Card>
                );
              })}
            </div>
          </div>
        )}

        {/* Declared Hosts */}
        {declaredHosts.length > 0 && (
          <div className="space-y-3">
            <h2 className="text-lg font-semibold">Declared Hosts</h2>
            <p className="text-sm text-muted-foreground">
              These hosts are configured but not yet detected on this machine.
            </p>
            <div className="space-y-2">
              {declaredHosts.map((host) => (
                <Card key={host.id} className="p-4 flex items-center gap-4 opacity-60">
                  <Plug className="w-5 h-5 text-muted-foreground flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="font-medium">{host.id}</div>
                    <div className="text-xs text-muted-foreground">{host.kind}</div>
                  </div>
                  <Badge variant="outline">Not detected</Badge>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* External Accounts */}
        {accounts.length > 0 && (
          <div className="space-y-3">
            <h2 className="text-lg font-semibold">External Accounts</h2>
            <p className="text-sm text-muted-foreground">
              These accounts are connected through your hosts. Credentials stay with the host.
            </p>
            <div className="space-y-2">
              {accounts.map((acct) => {
                const logo = getHostLogo(acct.provider);
                return (
                  <Card key={`${acct.provider}-${acct.account}`} className="p-4 flex items-center gap-4">
                    {logo ? (
                      <img src={logo.src} alt={logo.alt} className="w-6 h-6 rounded flex-shrink-0" />
                    ) : (
                      <Globe className="w-5 h-5 text-muted-foreground flex-shrink-0" />
                    )}
                  <div className="flex-1 min-w-0">
                    <div className="font-medium">{acct.provider}</div>
                    <div className="text-xs text-muted-foreground">
                      {acct.account} · via {acct.hosts.join(", ")}
                    </div>
                  </div>
                  <Badge variant="secondary">Connected</Badge>
                </Card>
                );
              })}
            </div>
          </div>
        )}

        {/* Empty state */}
        {hosts.length === 0 && accounts.length === 0 && (
          <Card className="p-6 text-center">
            <p className="text-muted-foreground">
              No hosts or accounts discovered on this machine. The workspace will show an honest
              empty state — never placeholder data. You can connect tools later from the
              Connected Ecosystem.
            </p>
          </Card>
        )}

        {/* Continue */}
        <div className="flex justify-center pt-4">
          <Button
            onClick={handleContinue}
            disabled={completing}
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
