"use client";

import { useCallback, useEffect, useState } from "react";
import { Bot, Check, Globe } from "lucide-react";

import { ConnectHostDrawer } from "@/components/platform/connect-host-drawer";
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
  onComplete: (connectedIds: string[], selectedIds: string[]) => void;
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
      <div>
        <h2 className="mb-2 text-xl font-semibold text-foreground">{meta.title}</h2>
        <p className="text-muted-foreground">{meta.description}</p>
        <p className="mt-2 text-sm text-muted-foreground">
          SpineWorkspace does not create its own tool connections. Link the AI host that already
          has the tool, or use a managed connection when one is configured.
        </p>
      </div>

      {isLoading ? (
        <p className="text-sm text-muted-foreground">Looking for hosts already visible to this workspace…</p>
      ) : null}

      {discovered.length > 0 ? (
        <div className="space-y-3">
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
          onClick={() => {
            setHostLinkOpened(true);
            setDrawerOpen(true);
          }}
          className="rounded-lg bg-primary px-4 py-2 text-sm text-primary-foreground hover:shadow"
        >
          Link a host
        </button>
        <button
          type="button"
          onClick={() => void requestManagedActivation()}
          disabled={activating}
          className="rounded-lg border border-border px-4 py-2 text-sm hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-50"
        >
          {activating ? "Checking managed activation…" : "Use a managed connection"}
        </button>
      </div>

      {hostLinkOpened ? (
        <p className="flex items-center gap-2 text-sm text-foreground">
          <Check className="size-4 text-primary" aria-hidden="true" />
          Add the MCP endpoint in your host. A tool becomes eligible only after that host reports a
          verified binding.
        </p>
      ) : null}

      {activationMessage ? (
        <p className="rounded-lg border border-border bg-secondary/50 px-4 py-3 text-sm text-foreground" role="status">
          {activationMessage}
        </p>
      ) : null}

      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => onComplete([], [])}
          className="rounded-lg bg-primary px-4 py-2 text-sm text-primary-foreground hover:shadow"
        >
          Continue
        </button>
      </div>

      <ConnectHostDrawer open={drawerOpen} onOpenChange={setDrawerOpen} />
    </div>
  );
}
