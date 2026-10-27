"use client";

import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import {
  Check,
  Cloud,
  DollarSign,
  HeartHandshake,
  Megaphone,
  Plug,
  Users,
  Zap,
  Globe,
  Bot,
} from "lucide-react";

import { traceHeaders } from "@/lib/trace";
import { onboardingStepMeta } from "@/lib/onboarding/steps";
import type { OnboardingStepId } from "@/lib/onboarding/steps";

/**
 * Connect Reality — the real, governed connector step.
 *
 * Catalog comes from the gateway's onboarding discovery endpoint; OAuth
 * connections go through a Nango Connect session minted server-side
 * (`/api/onboarding/connectors` → gateway). The browser never holds provider
 * credentials and never talks to Nango directly — it opens Nango's hosted
 * Connect page with a short-lived session token.
 */

export interface CatalogConnector {
  id: string;
  name: string;
  category: string;
  flowType: string;
  connectionMethod: "nango" | "api_wrapper" | "ai_provider" | string;
  status: "connected" | "available" | string;
  supportedEntities?: string[];
  authType?: string;
  departments?: string[];
}

export interface CatalogResponse {
  connectors?: CatalogConnector[];
  domain?: string | null;
  total?: number;
  catalogSize?: number;
  error?: string;
}

const CATEGORY_ICON: Record<string, ReactNode> = {
  crm: <Cloud className="size-4" />,
  finance: <DollarSign className="size-4" />,
  support: <HeartHandshake className="size-4" />,
  marketing: <Megaphone className="size-4" />,
  productivity: <Plug className="size-4" />,
  collaboration: <Zap className="size-4" />,
  comms: <Zap className="size-4" />,
  hr: <Users className="size-4" />,
};

const NANGO_CONNECT_URL = "https://connect.nango.dev";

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
  const [catalog, setCatalog] = useState<CatalogResponse | null>(null);
  const [hostDiscovery, setHostDiscovery] = useState<HostDiscoveryResult | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [connectingId, setConnectingId] = useState<string | null>(null);

  // Load both connector catalog and host discovery
  const loadCatalog = useCallback(async () => {
    setIsLoading(true);
    try {
      const [catalogRes, discoveryRes] = await Promise.all([
        fetch("/api/onboarding/connectors", { headers: traceHeaders("GET") }),
        fetch("/api/onboarding/host-discovery", { headers: traceHeaders("GET") }),
      ]);
      const payload: CatalogResponse = await catalogRes.json().catch(() => ({}));
      if (!catalogRes.ok) {
        onError(payload?.error || "Unable to load the connector catalog.");
        setCatalog(null);
      } else {
        onError(null);
        setCatalog(payload);
      }
      if (discoveryRes.ok) {
        const discovery = (await discoveryRes.json().catch(() => ({
          hosts: [],
          resources: [],
          externalAccounts: [],
        }))) as HostDiscoveryResult;
        setHostDiscovery(discovery);
      }
    } catch {
      onError("Unable to load the connector catalog.");
    }
    setIsLoading(false);
  }, [onError]);

  useEffect(() => {
    void loadCatalog();
  }, [loadCatalog]);

  // Refresh connected status when the user returns from Nango Connect.
  useEffect(() => {
    const onFocus = () => void loadCatalog();
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [loadCatalog]);

  const connectors = useMemo(() => catalog?.connectors ?? [], [catalog]);
  const connected = useMemo(
    () => new Set(connectors.filter((c) => c.status === "connected").map((c) => c.id)),
    [connectors]
  );

  const grouped = useMemo(() => {
    const groups: Record<string, CatalogConnector[]> = {};
    for (const connector of connectors) {
      const key = connector.category || "Other";
      (groups[key] ??= []).push(connector);
    }
    return groups;
  }, [connectors]);

  const toggle = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const connectOne = async (connector: CatalogConnector): Promise<boolean> => {
    if (connector.connectionMethod !== "nango") return false;
    setConnectingId(connector.id);
    try {
      const res = await fetch("/api/onboarding/connectors", {
        method: "POST",
        headers: { "content-type": "application/json", ...traceHeaders("POST") },
        body: JSON.stringify({ connectorId: connector.id }),
      });
      const payload: { token?: string; session_token?: string; error?: string } = await res
        .json()
        .catch(() => ({}) as { error?: string });
      const sessionToken = payload?.token ?? payload?.session_token;
      if (!res.ok || !sessionToken) {
        onError(payload?.error || `Could not start connecting ${connector.name}.`);
        return false;
      }
      // Nango hosted Connect page — the OAuth round trip happens there; the
      // gateway's public callback completes the install. No secrets here.
      window.open(
        `${NANGO_CONNECT_URL}?session_token=${encodeURIComponent(sessionToken)}`,
        "nango-connect",
        "width=520,height=680"
      );
      return true;
    } catch {
      onError(`Could not start connecting ${connector.name}.`);
      return false;
    } finally {
      setConnectingId(null);
    }
  };

  const handleConnectSelected = async () => {
    onError(null);
    const nangoSelected = connectors.filter(
      (c) => selected.has(c.id) && c.connectionMethod === "nango" && c.status !== "connected"
    );
    for (const connector of nangoSelected) {
      const ok = await connectOne(connector);
      if (!ok) return;
    }
    // Non-OAuth selections are queued honestly — they need key entry or
    // marketplace plugin install, which lands after onboarding.
    void loadCatalog();
  };

  const finish = () => {
    onComplete([...connected], [...selected]);
  };

  if (isLoading && !catalog) {
    return (
      <div className="space-y-4 py-8 text-center">
        <p className="text-sm text-muted-foreground">Loading the connector catalog…</p>
      </div>
    );
  }

  if (!catalog || connectors.length === 0) {
    return (
      <div className="space-y-6 py-8">
        <div>
          <h2 className="text-xl font-semibold text-foreground mb-2">{meta.title}</h2>
          <p className="text-muted-foreground">
            The connector catalog is not reachable right now. You can continue — the workspace will
            show an honest empty state until a source is connected — or try again.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void loadCatalog()}
          className="px-4 py-2 text-sm rounded-lg border border-border hover:bg-secondary"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-foreground mb-2">{meta.title}</h2>
        <p className="text-muted-foreground">{meta.description}</p>
        {catalog.domain ? (
          <p className="mt-1 text-xs text-muted-foreground">
            Showing sources relevant to <span className="font-medium">{catalog.domain}</span>.
          </p>
        ) : null}
      </div>

      {/* Host Environment Discovery */}
      {hostDiscovery && hostDiscovery.hosts.some((h) => h.status === "discovered") && (
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Globe className="size-4 text-primary" />
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Your Connected Environment
            </span>
          </div>
          <p className="text-xs text-muted-foreground">
            These are tools, MCP servers, and skills your host environments already have connected.
            Connections stay with the environments that own them.
          </p>
          <div className="grid gap-2 md:grid-cols-2">
            {hostDiscovery.hosts
              .filter((h) => h.status === "discovered")
              .map((host) => (
                <div
                  key={host.id}
                  className="flex items-start gap-3 rounded-lg border border-primary/30 bg-primary/5 p-3"
                >
                  <Bot className="mt-0.5 size-4 shrink-0 text-primary" />
                  <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-foreground">{host.id}</span>
                      <span className="rounded-full bg-emerald-500/15 px-1.5 py-0.5 text-[10px] text-emerald-600">
                        discovered
                      </span>
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {[
                        host.mcpServers > 0 && `${host.mcpServers} MCP server${host.mcpServers > 1 ? "s" : ""}`,
                        host.skills > 0 && `${host.skills} skill${host.skills > 1 ? "s" : ""}`,
                        host.plugins > 0 && `${host.plugins} plugin${host.plugins > 1 ? "s" : ""}`,
                        host.agents > 0 && `${host.agents} agent${host.agents > 1 ? "s" : ""}`,
                      ]
                        .filter(Boolean)
                        .join(" · ") || "No resources discovered"}
                    </span>
                  </div>
                  <Check className="mt-0.5 size-4 shrink-0 text-primary" />
                </div>
              ))}
          </div>
          {hostDiscovery.externalAccounts.length > 0 && (
            <div className="rounded-lg border border-border bg-secondary/50 px-4 py-3">
              <p className="text-xs text-muted-foreground">
                <span className="font-medium text-foreground">
                  {hostDiscovery.externalAccounts.length} external account{hostDiscovery.externalAccounts.length > 1 ? "s" : ""}
                </span>{" "}
                found across hosts — these will be unified into canonical accounts during workspace setup.
              </p>
            </div>
          )}
        </div>
      )}

      {/* Connector Catalog */}
      <div className="max-h-[420px] overflow-y-auto pr-1 space-y-5">
        {Object.entries(grouped).map(([category, categoryConnectors]) => (
          <div key={category} className="space-y-3">
            <div className="flex items-center gap-2">
              {CATEGORY_ICON[category.toLowerCase()] ?? <Plug className="size-4" />}
              <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                {category}
              </span>
            </div>
            <div className="grid gap-2 md:grid-cols-2">
              {categoryConnectors.map((connector) => {
                const isConnected = connected.has(connector.id);
                const isSelected = selected.has(connector.id);
                return (
                  <button
                    key={connector.id}
                    type="button"
                    onClick={() => (isConnected ? undefined : toggle(connector.id))}
                    disabled={isConnected || connectingId === connector.id}
                    className={`flex items-start gap-3 rounded-lg border p-3 text-left transition-colors ${
                      isConnected
                        ? "border-primary/60 bg-primary/5"
                        : isSelected
                          ? "border-primary bg-primary/5"
                          : "border-border hover:border-primary/40 hover:bg-secondary/40"
                    } ${connectingId === connector.id ? "opacity-60" : ""}`}
                  >
                    <div className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-md bg-secondary">
                      {CATEGORY_ICON[connector.category?.toLowerCase()] ?? (
                        <Plug className="size-4" />
                      )}
                    </div>
                    <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-medium text-foreground">
                          {connector.name}
                        </span>
                        <span
                          className={`rounded-full px-1.5 py-0.5 text-[10px] uppercase tracking-wider ${
                            isConnected
                              ? "bg-emerald-500/15 text-emerald-600"
                              : "bg-secondary text-muted-foreground"
                          }`}
                        >
                          {isConnected ? "connected" : connector.connectionMethod}
                        </span>
                      </div>
                      {connector.supportedEntities?.length ? (
                        <span className="text-xs text-muted-foreground truncate">
                          Entities: {connector.supportedEntities.slice(0, 5).join(", ")}
                        </span>
                      ) : null}
                    </div>
                    {isConnected ? (
                      <Check className="mt-0.5 size-4 shrink-0 text-primary" />
                    ) : (
                      <div
                        className={`mt-0.5 flex size-5 shrink-0 items-center justify-center rounded border transition ${
                          isSelected ? "border-primary bg-primary" : "border-border"
                        }`}
                      >
                        {isSelected ? <Check className="size-3 text-primary-foreground" /> : null}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {selected.size > 0 && (
        <div className="rounded-lg border border-border bg-secondary/50 px-4 py-3">
          <p className="text-sm text-foreground">
            {selected.size} selected. OAuth sources open a secure connection window; key-based
            sources are queued for key entry after onboarding — this is shown honestly, not silently
            skipped.
          </p>
        </div>
      )}

      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => void handleConnectSelected()}
          disabled={selected.size === 0 || connectingId !== null}
          className="px-4 py-2 text-sm rounded-lg border border-border disabled:opacity-50 disabled:cursor-not-allowed hover:bg-secondary"
        >
          {connectingId ? "Connecting…" : "Connect selected"}
        </button>
        <button
          type="button"
          onClick={finish}
          className="px-4 py-2 text-sm rounded-lg bg-primary text-primary-foreground hover:shadow"
        >
          {connected.size > 0
            ? `Continue with ${connected.size} connected`
            : "Continue without connecting"}
        </button>
      </div>
    </div>
  );
}
