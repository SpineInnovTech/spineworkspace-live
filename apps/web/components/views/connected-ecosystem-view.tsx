"use client";

/**
 * Connected Ecosystem View — shows one provider account with multiple host routes.
 *
 * This is the visual proof of the host-connected model:
 *   External Account → one canonical identity → many HostBindings
 *
 * NOT: three separate "GitHub integrations"
 * YES: GitHub — NirmalPrinceJ → Devin route, Jules route, OpenCode route
 *
 * Phase 17 of the Host-Connected Environment goal.
 */

import { useState, useEffect } from "react";
import {
  Globe,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Shield,
  Zap,
  Bot,
  ExternalLink,
  RefreshCw,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface HostRoute {
  host: string;
  status: "authorized" | "discovered" | "authentication_required" | "unavailable";
  health: "healthy" | "degraded" | "unknown";
  lastObserved?: string;
  capabilities: string[];
}

interface ExternalAccount {
  provider: string;
  accountLabel: string;
  accountId?: string;
  routes: HostRoute[];
}

interface DiscoveryResult {
  hosts: { id: string; status: string; mcpServers: number; skills: number }[];
  externalAccounts: { provider: string; account: string; hosts: string[] }[];
}

const STATUS_META: Record<string, { color: string; icon: typeof CheckCircle2; label: string }> = {
  authorized: { color: "text-emerald-600", icon: CheckCircle2, label: "Authorized · Healthy" },
  discovered: { color: "text-blue-600", icon: Clock, label: "Discovered" },
  authentication_required: { color: "text-amber-600", icon: Shield, label: "Authentication required" },
  unavailable: { color: "text-muted-foreground", icon: AlertTriangle, label: "Unavailable" },
};

const HEALTH_META: Record<string, { color: string; label: string }> = {
  healthy: { color: "text-emerald-600", label: "Healthy" },
  degraded: { color: "text-amber-600", label: "Degraded" },
  unknown: { color: "text-muted-foreground", label: "Unknown" },
};

import { getHostLogo } from "@/lib/host-logos";

function HostRouteCard({ route }: { route: HostRoute }) {
  const statusMeta = STATUS_META[route.status] ?? STATUS_META.unavailable;
  const healthMeta = HEALTH_META[route.health] ?? HEALTH_META.unknown;
  const StatusIcon = statusMeta.icon;
  const hostLogo = getHostLogo(route.host);

  return (
    <div className="flex items-start gap-3 rounded-lg border border-border bg-card p-3">
      {hostLogo ? (
        <img src={hostLogo.src} alt={hostLogo.alt} className="mt-0.5 h-5 w-5 shrink-0 rounded" />
      ) : (
        <StatusIcon className={cn("mt-0.5 h-4 w-4 shrink-0", statusMeta.color)} />
      )}
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-foreground">{route.host}</span>
          <span className={cn("text-[10px]", statusMeta.color)}>{statusMeta.label}</span>
        </div>
        {route.capabilities.length > 0 && (
          <div className="mt-1 flex flex-wrap gap-1">
            {route.capabilities.map((cap) => (
              <span
                key={cap}
                className="rounded-full bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground"
              >
                {cap}
              </span>
            ))}
          </div>
        )}
        {route.lastObserved && (
          <p className="mt-1 text-[10px] text-muted-foreground">
            Last observed: {route.lastObserved}
          </p>
        )}
      </div>
    </div>
  );
}

function ExternalAccountCard({ account }: { account: ExternalAccount }) {
  const authorizedCount = account.routes.filter((r) => r.status === "authorized").length;
  const totalCount = account.routes.length;
  const providerLogo = getHostLogo(account.provider);

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {providerLogo ? (
              <img src={providerLogo.src} alt={providerLogo.alt} className="h-5 w-5 rounded" />
            ) : (
              <Globe className="h-4 w-4 text-primary" />
            )}
            <CardTitle className="text-sm">
              {account.provider} — {account.accountLabel}
            </CardTitle>
          </div>
          <Badge variant="outline" className="text-[10px]">
            {authorizedCount}/{totalCount} routes
          </Badge>
        </div>
        {account.accountId && (
          <p className="text-[10px] text-muted-foreground">ID: {account.accountId}</p>
        )}
      </CardHeader>
      <CardContent className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Connected routes
        </p>
        {account.routes.map((route) => (
          <HostRouteCard key={route.host} route={route} />
        ))}
      </CardContent>
    </Card>
  );
}

export function ConnectedEcosystemView() {
  const [discovery, setDiscovery] = useState<DiscoveryResult | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/onboarding/host-discovery")
      .then((r) => r.json())
      .then((data: any) => {
        if (!cancelled) setDiscovery(data);
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Transform discovery data into ExternalAccount model
  // For now, use the raw discovery data. When the Spine connection model
  // is wired, this will query the canonical ExternalAccount + HostBinding
  // tables instead.
  const accounts: ExternalAccount[] = [];

  if (discovery?.externalAccounts) {
    for (const ea of discovery.externalAccounts) {
      const routes: HostRoute[] = ea.hosts.map((hostId) => ({
        host: hostId,
        status: "authorized" as const,
        health: "healthy" as const,
        capabilities: ["repo.read", "repo.pr.read"],
      }));
      accounts.push({
        provider: ea.provider,
        accountLabel: ea.account,
        routes,
      });
    }
  }

  // Add discovered hosts as separate provider entries
  if (discovery?.hosts) {
    for (const host of discovery.hosts) {
      if (host.status === "discovered" && (host.mcpServers > 0 || host.skills > 0)) {
        const existingAccount = accounts.find((a) => a.provider === host.id);
        if (!existingAccount) {
          accounts.push({
            provider: host.id,
            accountLabel: `${host.mcpServers} MCP · ${host.skills} skills`,
            routes: [
              {
                host: host.id,
                status: "authorized",
                health: "healthy",
                capabilities: [],
              },
            ],
          });
        }
      }
    }
  }

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-xl font-semibold text-foreground">Connected Ecosystem</h1>
        <p className="text-sm text-muted-foreground mt-1">
          One provider account, multiple host routes. Credentials stay with the environments that
          own them.
        </p>
      </div>

      {loading && (
        <div className="flex items-center gap-2 text-muted-foreground">
          <RefreshCw className="h-4 w-4 animate-spin" />
          <span className="text-sm">Discovering connected environment…</span>
        </div>
      )}

      {!loading && accounts.length === 0 && (
        <Card>
          <CardContent className="py-8 text-center">
            <Globe className="h-8 w-8 text-muted-foreground mx-auto mb-3" />
            <p className="text-sm text-muted-foreground">
              No connected accounts discovered yet. Complete onboarding to connect your existing
              environment.
            </p>
          </CardContent>
        </Card>
      )}

      {accounts.length > 0 && (
        <div className="grid gap-4 md:grid-cols-2">
          {accounts.map((account) => (
            <ExternalAccountCard key={`${account.provider}-${account.accountLabel}`} account={account} />
          ))}
        </div>
      )}

      {/* Summary */}
      {!loading && accounts.length > 0 && (
        <Card className="bg-muted/30">
          <CardContent className="py-4">
            <div className="flex items-center gap-6 text-sm">
              <div>
                <span className="font-medium text-foreground">{accounts.length}</span>
                <span className="text-muted-foreground ml-1">external accounts</span>
              </div>
              <div>
                <span className="font-medium text-foreground">
                  {accounts.reduce((sum, a) => sum + a.routes.length, 0)}
                </span>
                <span className="text-muted-foreground ml-1">total routes</span>
              </div>
              <div>
                <span className="font-medium text-emerald-600">
                  {accounts.reduce(
                    (sum, a) => sum + a.routes.filter((r) => r.status === "authorized").length,
                    0
                  )}
                </span>
                <span className="text-muted-foreground ml-1">authorized</span>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
