"use client";

import { useCallback, useEffect, useState } from "react";
import { Bot, Globe, ShieldCheck } from "lucide-react";
import type { SupportedHostType } from "@spineworkspace/contracts";

import Link from "next/link";
import { ConnectHostDrawer, HostLogo } from "@/components/platform/connect-host-drawer";
import { ProviderAuthorizationPanel } from "@/components/connections/provider-authorization-panel";
import { useConnectedEcosystem } from "@/lib/platform/connected-ecosystem-client";
import {
  HOST_CONNECTION_STAGES,
  SUPPORTED_HOSTS,
  deriveHostConnectionStage,
  hasAnyVerifiedHostBinding,
  type HostKind,
} from "@/lib/hosts/host-registry";
import { traceHeaders } from "@/lib/trace";
import { onboardingStepMeta } from "@/lib/onboarding/steps";
import type { OnboardingStepId } from "@/lib/onboarding/steps";
import { cn } from "@/lib/utils";

/**
 * Connect hosts after One Auth.
 *
 * The user is already signed in. This step links AI hosts and developer tools
 * to that identity. The host owns tool authorization; SpineWorkspace never
 * starts its own OAuth flow here and never marks a host connected without a
 * gateway-verified binding.
 */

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

interface HostDiscoveryResult {
  hosts: DiscoveredHost[];
  resources: { id: string; type: string; name: string; host: string }[];
  externalAccounts: { provider: string; account: string; hosts: string[] }[];
}

interface ConnectStepProps {
  onComplete: () => void;
  onError: (message: string | null) => void;
}

const KIND_GROUPS: { kind: HostKind; label: string }[] = [
  { kind: "ai_host", label: "AI hosts" },
  { kind: "dev_tool", label: "Developer tools" },
  { kind: "mcp_client", label: "Other clients" },
];

export function ConnectStep({ onComplete, onError }: ConnectStepProps) {
  const meta = onboardingStepMeta("connect" as OnboardingStepId);
  const [hostDiscovery, setHostDiscovery] = useState<HostDiscoveryResult | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedHost, setSelectedHost] = useState<SupportedHostType>("chatgpt");
  const [hostLinkOpened, setHostLinkOpened] = useState(false);
  const [activationMessage, setActivationMessage] = useState<string | null>(null);
  const [activating, setActivating] = useState(false);
  const [showProviders, setShowProviders] = useState(false);
  const ecosystem = useConnectedEcosystem();
  const estate = !ecosystem.loading && !ecosystem.error ? ecosystem.data?.estate : undefined;
  const anyVerified = hasAnyVerifiedHostBinding(estate);

  const loadDiscovery = useCallback(async () => {
    setIsLoading(true);
    try {
      const discoveryRes = await fetch("/api/onboarding/host-discovery", {
        headers: traceHeaders("GET"),
      });
      if (!discoveryRes.ok) {
        onError("Host discovery is not reachable right now. You can still link a host.");
        setHostDiscovery(null);
      } else {
        onError(null);
        const discovery = (await discoveryRes.json().catch(() => ({
          hosts: [],
          resources: [],
          externalAccounts: [],
        }))) as HostDiscoveryResult;
        setHostDiscovery(discovery);
      }
    } catch {
      onError("Host discovery is not reachable right now. You can still link a host.");
    }
    setIsLoading(false);
  }, [onError]);

  useEffect(() => {
    void loadDiscovery();
  }, [loadDiscovery]);

  const openHost = (hostId: SupportedHostType) => {
    setSelectedHost(hostId);
    setHostLinkOpened(true);
    setDrawerOpen(true);
  };

  const handleDrawerChange = (open: boolean) => {
    setDrawerOpen(open);
    // Closing the drawer is the natural moment to read back the binding.
    if (!open) void ecosystem.refetch();
  };

  const requestManagedActivation = async () => {
    setActivating(true);
    setActivationMessage(null);
    try {
      const response = await fetch("/api/connectors/managed-activation", {
        method: "POST",
        headers: { "content-type": "application/json", ...traceHeaders("POST") },
        body: JSON.stringify({ provider: "unspecified" }),
      });
      const payload = (await response.json().catch(() => ({}))) as {
        state?: string;
        detail?: string;
      };
      if (payload.state === "activation_required") {
        setActivationMessage(
          payload.detail ||
            "No managed provider consent path is configured. Link a host instead.",
        );
        return;
      }
      setActivationMessage("Managed activation did not return a configured consent path.");
    } catch {
      setActivationMessage("Managed activation is unavailable. Link a host instead.");
    } finally {
      setActivating(false);
    }
  };

  const discovered = hostDiscovery?.hosts.filter((host) => host.status === "discovered") ?? [];

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="mb-2 text-xl font-semibold text-foreground text-balance">{meta.title}</h2>
        <p className="text-muted-foreground text-pretty">{meta.description}</p>
        <p className="mt-2 flex items-start gap-2 text-sm leading-relaxed text-muted-foreground">
          <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
          <span>
            You are signed in with One Auth. Choose where you work, and that host will use
            SpineWorkspace under the same identity and permissions.
          </span>
        </p>
      </div>

      <div className="flex flex-col gap-4">
        {KIND_GROUPS.map((group) => {
          const hosts = SUPPORTED_HOSTS.filter((host) => host.kind === group.kind);
          if (hosts.length === 0) return null;
          return (
            <section key={group.kind} aria-labelledby={`host-group-${group.kind}`} className="flex flex-col gap-2">
              <h3
                id={`host-group-${group.kind}`}
                className="text-xs font-semibold uppercase tracking-wider text-muted-foreground"
              >
                {group.label}
              </h3>
              <div className="grid gap-2 sm:grid-cols-2">
                {hosts.map((host) => {
                  const stage = deriveHostConnectionStage({ estate, host, setupStarted: false });
                  const stageLabel = HOST_CONNECTION_STAGES.find((item) => item.id === stage)?.label;
                  const linked = stage === "binding_verified" || stage === "capabilities_discovered";
                  return (
                    <button
                      key={host.id}
                      type="button"
                      onClick={() => openHost(host.id)}
                      aria-label={`Connect ${host.name}`}
                      className={cn(
                        "flex min-h-12 items-center gap-3 rounded-lg border px-3 py-2.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        linked ? "border-primary/60 bg-primary/5" : "border-border hover:bg-secondary",
                      )}
                    >
                      <HostLogo host={host} />
                      <span className="flex-1 text-sm font-medium text-foreground">{host.name}</span>
                      {estate && stage !== "selected" ? (
                        <span
                          className={cn(
                            "rounded-full px-2 py-0.5 text-[11px] font-medium",
                            linked ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground",
                          )}
                        >
                          {stageLabel}
                        </span>
                      ) : null}
                    </button>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>

      {isLoading ? (
        <p className="text-sm text-muted-foreground">Looking for hosts already visible to this workspace…</p>
      ) : null}

      {discovered.length > 0 ? (
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <Globe className="size-4 text-primary" aria-hidden="true" />
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Discovered hosts
            </span>
          </div>
          <p className="text-xs text-muted-foreground">
            These hosts are visible. Visibility is not a connection, and it does not make their
            tools eligible.
          </p>
          <div className="grid gap-2 md:grid-cols-2">
            {discovered.map((host) => (
              <div
                key={host.id}
                className="flex items-start gap-3 rounded-lg border border-border bg-secondary/40 p-3"
              >
                <Bot className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-foreground" translate="no">
                      {host.id}
                    </span>
                    <span className="rounded-full bg-secondary px-1.5 py-0.5 text-[10px] uppercase tracking-wider text-muted-foreground">
                      Discovered
                    </span>
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {[
                      host.mcpServers > 0 && `${host.mcpServers} MCP servers`,
                      host.skills > 0 && `${host.skills} skills`,
                    ]
                      .filter(Boolean)
                      .join(" · ") || "No resources reported"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => openHost(selectedHost)}
          className="rounded-lg border border-border px-4 py-2 text-sm text-foreground hover:bg-secondary"
        >
          Link a host
        </button>
        <button
          type="button"
          onClick={() => void requestManagedActivation()}
          disabled={activating}
          className="rounded-lg border border-border px-4 py-2 text-sm text-foreground hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-50"
        >
          {activating ? "Checking managed activation…" : "Check managed availability"}
        </button>
      </div>

      {hostLinkOpened && !anyVerified ? (
        <p className="text-sm leading-relaxed text-foreground">
          Add the server URL in your host and finish authorization there. This page updates once
          the gateway reports a verified binding.
        </p>
      ) : null}

      {activationMessage ? (
        <p className="rounded-lg border border-border bg-secondary/50 px-4 py-3 text-sm text-foreground" role="status">
          {activationMessage}
        </p>
      ) : null}

      <div className="rounded-lg border border-border bg-card p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-foreground">Direct SaaS & Workspace App Connections</h3>
            <p className="text-xs text-muted-foreground">
              Authorize HubSpot, Salesforce, Slack, Google Workspace, Notion, or Jira directly in this onboarding flow.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowProviders((open) => !open)}
              className="rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-foreground hover:bg-secondary"
            >
              {showProviders ? "Hide workspace apps" : "Browse & authorize workspace apps"}
            </button>
            <Link
              href="/workspace/setup#setup-connection"
              className="text-xs text-primary underline underline-offset-4"
            >
              Workspace Setup
            </Link>
          </div>
        </div>
        {showProviders ? <ProviderAuthorizationPanel browseCatalog /> : null}
      </div>

      <div className="flex flex-wrap items-center justify-end gap-3">
        {!anyVerified ? (
          <span className="text-xs text-muted-foreground">You can link hosts later from Platform.</span>
        ) : null}
        <button
          type="button"
          onClick={() => onComplete()}
          className={cn(
            "rounded-lg px-4 py-2 text-sm",
            anyVerified
              ? "bg-primary text-primary-foreground hover:shadow"
              : "border border-border text-foreground hover:bg-secondary",
          )}
        >
          {anyVerified ? "Continue" : "Continue without a host"}
        </button>
      </div>

      <ConnectHostDrawer
        key={selectedHost}
        open={drawerOpen}
        onOpenChange={handleDrawerChange}
        initialHost={selectedHost}
      />
    </div>
  );
}
