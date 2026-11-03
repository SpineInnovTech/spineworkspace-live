"use client";

import { useCallback, useEffect, useState } from "react";
import { Bot, Globe, Link2, Loader2, ShieldCheck } from "lucide-react";

import { Button } from "@/components/ui/button";
import { ConnectHostDrawer } from "@/components/platform/connect-host-drawer";
import { CONNECTABLE_HOSTS, ConnectHostPicker } from "./connect-host-picker";
import { traceHeaders } from "@/lib/trace";
import { onboardingStepMeta } from "@/lib/onboarding/steps";
import type { OnboardingStepId } from "@/lib/onboarding/steps";

/**
 * Connect only what is missing.
 *
 * The host owns tool authorization. This step links a host or asks for a
 * managed activation. It does not start a Spine-owned OAuth flow.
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

export function ConnectStep({ onComplete, onError }: ConnectStepProps) {
  const meta = onboardingStepMeta("connect" as OnboardingStepId);
  const [hostDiscovery, setHostDiscovery] = useState<HostDiscoveryResult | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [hostLinkOpened, setHostLinkOpened] = useState(false);
  const [activationMessage, setActivationMessage] = useState<string | null>(null);
  const [activating, setActivating] = useState(false);
  const [selectedHost, setSelectedHost] = useState<string | null>(null);
  const selectedHostName = CONNECTABLE_HOSTS.find((host) => host.id === selectedHost)?.name ?? null;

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
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-xl font-semibold tracking-tight text-foreground text-balance">{meta.title}</h2>
          <p className="mt-1 text-sm text-muted-foreground text-pretty">{meta.description}</p>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1.5 text-xs font-medium text-primary">
          <Link2 aria-hidden="true" className="size-3" />
          Host-owned connections
        </span>
      </div>

      <ConnectHostPicker value={selectedHost} onChange={setSelectedHost} />

      {selectedHostName ? (
        <div className="flex flex-wrap items-center gap-2">
          <Button
            onClick={() => {
              setHostLinkOpened(true);
              setDrawerOpen(true);
            }}
          >
            Connect {selectedHostName}
          </Button>
        </div>
      ) : null}

      <section
        aria-labelledby="discovered-hosts-heading"
        className="overflow-hidden rounded-xl border border-border bg-card shadow-xs"
      >
        <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
          <h3 id="discovered-hosts-heading" className="text-sm font-semibold text-foreground">
            Discovered hosts
          </h3>
          <p className="hidden text-xs text-muted-foreground sm:block">Visibility is not a connection</p>
        </div>

        {isLoading ? (
          <div className="flex items-center gap-3 px-4 py-4 text-sm text-muted-foreground">
            <Loader2 aria-hidden="true" className="size-4 animate-spin text-primary motion-reduce:animate-none" />
            Looking for hosts already visible to this workspace…
          </div>
        ) : discovered.length > 0 ? (
          <ul className="divide-y divide-border">
            {discovered.map((host) => (
              <li key={host.id} className="flex items-center gap-3 px-4 py-3.5">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Bot aria-hidden="true" className="size-4" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold text-foreground" translate="no">
                    {host.id}
                  </span>
                  <span className="block truncate text-sm text-muted-foreground">
                    {[
                      host.mcpServers > 0 && `${host.mcpServers} MCP servers`,
                      host.skills > 0 && `${host.skills} skills`,
                    ]
                      .filter(Boolean)
                      .join(" · ") || "No resources reported"}
                  </span>
                </span>
                <span className="shrink-0 rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">
                  Discovered
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <div className="flex items-start gap-3 px-4 py-5">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
              <Globe aria-hidden="true" className="size-4" />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-foreground">No hosts found yet</p>
              <p className="text-sm text-muted-foreground text-pretty">
                Link the AI host that already has your tools, or check for a managed connection.
              </p>
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2 border-t border-border bg-muted/30 px-4 py-3">
          <Button
            onClick={() => {
              setHostLinkOpened(true);
              setDrawerOpen(true);
            }}
          >
            Link a host
          </Button>
          <Button variant="outline" onClick={() => void requestManagedActivation()} disabled={activating}>
            {activating ? "Checking managed activation…" : "Check managed availability"}
          </Button>
        </div>
      </section>

      {hostLinkOpened ? (
        <p className="rounded-lg border border-border bg-muted/40 px-4 py-3 text-sm text-foreground">
          Add the MCP endpoint in your host and finish authorization there. Reported connections
          are checked for permission when you use them.
        </p>
      ) : null}

      {activationMessage ? (
        <p className="rounded-lg border border-border bg-muted/40 px-4 py-3 text-sm text-foreground" role="status">
          {activationMessage}
        </p>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-primary/10 px-4 py-3">
        <span className="inline-flex items-center gap-2 text-sm font-medium text-primary">
          <ShieldCheck aria-hidden="true" className="size-4 shrink-0" />
          SpineWorkspace never creates its own tool connections
        </span>
        <Button onClick={() => onComplete()}>Continue</Button>
      </div>

      <ConnectHostDrawer open={drawerOpen} onOpenChange={setDrawerOpen} />
    </div>
  );
}
