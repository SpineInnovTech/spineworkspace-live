"use client";

/**
 * Spine Marketplace — activate the IW plugin package or individual connectors.
 *
 * - IW Spine Network / IW Continuity Bridge cards trigger app activation,
 *   which records the install, creates pending connections for every tool,
 *   emits an app.installed event, and (per manifest trigger) starts onboarding.
 * - Individual connectors can be requested one at a time; credentials are
 *   owned by the credential provider — IntegrateWise stores only a reference.
 */

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  Network,
  Cable,
  Plug,
  Brain,
  CheckCircle2,
  Loader2,
  ShieldCheck,
  Sparkles,
  ArrowRight,
  CircleDashed,
} from "lucide-react";
import type {
  MarketplaceApp,
  ConnectorRegistryEntry,
  SpineConnection,
  AppInstall,
} from "@/lib/spine/spine-store.server";

interface Props {
  apps: MarketplaceApp[];
  connectors: ConnectorRegistryEntry[];
  connections: SpineConnection[];
  installs: AppInstall[];
  loadError: string | null;
}

export function SpineMarketplace({ apps, connectors, connections, installs, loadError }: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [activatingApp, setActivatingApp] = useState<string | null>(null);
  const [activatingConnector, setActivatingConnector] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(loadError);

  const connectionByConnector = useMemo(() => {
    const map = new Map<string, SpineConnection>();
    for (const c of connections) map.set(c.connector_id, c);
    return map;
  }, [connections]);

  const operational = connectors.filter((c) => c.category === "operational");
  const cognitive = connectors.filter((c) => c.category === "cognitive");

  async function activateApp(appId: string) {
    setError(null);
    setActivatingApp(appId);
    try {
      const res = await fetch("/api/marketplace/activate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ appId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Activation failed");
      if (data.next) {
        router.push(data.next);
        return;
      }
      startTransition(() => router.refresh());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Activation failed");
    } finally {
      setActivatingApp(null);
    }
  }

  async function activateConnector(connectorId: string) {
    setError(null);
    setActivatingConnector(connectorId);
    try {
      const res = await fetch("/api/marketplace/activate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ connectorId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Activation failed");
      startTransition(() => router.refresh());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Activation failed");
    } finally {
      setActivatingConnector(null);
    }
  }

  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="max-w-5xl mx-auto px-6 py-12">
        {/* Header */}
        <header className="mb-10">
          <div className="flex items-center gap-2 text-muted-foreground mb-2">
            <Network className="w-4 h-4" />
            <span className="text-sm font-medium">Connector Marketplace</span>
          </div>
          <h1 className="text-2xl font-semibold text-balance">One click to total continuity</h1>
          <p className="text-muted-foreground mt-2 leading-relaxed max-w-2xl text-pretty">
            Activate the IW Spine Network to install the full 23-tool continuity package, or
            connect tools one at a time. Credentials stay with the provider — IntegrateWise
            stores only governed references.
          </p>
        </header>

        {error && (
          <div
            role="alert"
            className="mb-6 rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive"
          >
            {error}
          </div>
        )}

        {/* IW plugin packages */}
        <section aria-labelledby="iw-apps" className="mb-12">
          <h2 id="iw-apps" className="text-sm font-medium text-muted-foreground mb-4">
            IntegrateWise Packages
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {apps.map((app) => {
              const toolCount = Array.isArray(app.tools) ? app.tools.length : 0;
              const requiresApproval =
                (app.manifest as any)?.governance?.requiresApproval === true;
              const busy = activatingApp === app.id;
              const install = installs.find((i) => i.app_id === app.id);
              const isActive = install?.status === "active";
              const isActivating = install?.status === "activating";
              return (
                <article
                  key={app.id}
                  className="flex flex-col gap-4 rounded-xl border border-border bg-card p-6"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center justify-center w-11 h-11 rounded-lg bg-primary/15 text-primary">
                      {app.id === "iw-spine-network" ? (
                        <Network className="w-5 h-5" />
                      ) : (
                        <Cable className="w-5 h-5" />
                      )}
                    </div>
                    <span className="text-xs text-muted-foreground rounded-full border border-border px-2 py-0.5">
                      v{app.version}
                    </span>
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold">{app.name}</h3>
                    <p className="text-sm text-muted-foreground mt-1 leading-relaxed">
                      {app.description}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Plug className="w-3.5 h-3.5" /> {toolCount} tools
                    </span>
                    <span className="flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      {requiresApproval ? "Governed approval" : "Audited"}
                    </span>
                    {app.onboarding_trigger && (
                      <span className="flex items-center gap-1">
                        <Sparkles className="w-3.5 h-3.5" /> Starts onboarding
                      </span>
                    )}
                  </div>
                  {isActive ? (
                    <div className="inline-flex items-center justify-center gap-2 rounded-lg border border-primary/40 bg-primary/10 text-primary px-4 py-2.5 text-sm font-medium">
                      <CheckCircle2 className="w-4 h-4" />
                      Workspace Active
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => activateApp(app.id)}
                      disabled={busy || isPending}
                      className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary text-primary-foreground px-4 py-2.5 text-sm font-medium transition-opacity hover:opacity-90 disabled:opacity-50"
                    >
                      {busy ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <ArrowRight className="w-4 h-4" />
                      )}
                      {busy
                        ? "Activating…"
                        : isActivating
                          ? "Resume Onboarding"
                          : "Activate Workspace"}
                    </button>
                  )}
                </article>
              );
            })}
          </div>
        </section>

        {/* Connector grid */}
        <ConnectorSection
          id="operational"
          title="Operational Connectors"
          icon={<Plug className="w-4 h-4" />}
          connectors={operational}
          connectionByConnector={connectionByConnector}
          activatingConnector={activatingConnector}
          onActivate={activateConnector}
        />
        <ConnectorSection
          id="cognitive"
          title="Cognitive Providers"
          icon={<Brain className="w-4 h-4" />}
          connectors={cognitive}
          connectionByConnector={connectionByConnector}
          activatingConnector={activatingConnector}
          onActivate={activateConnector}
        />
      </div>
    </main>
  );
}

function ConnectorSection({
  id,
  title,
  icon,
  connectors,
  connectionByConnector,
  activatingConnector,
  onActivate,
}: {
  id: string;
  title: string;
  icon: React.ReactNode;
  connectors: ConnectorRegistryEntry[];
  connectionByConnector: Map<string, SpineConnection>;
  activatingConnector: string | null;
  onActivate: (connectorId: string) => void;
}) {
  if (connectors.length === 0) return null;
  return (
    <section aria-labelledby={id} className="mb-12">
      <h2
        id={id}
        className="flex items-center gap-2 text-sm font-medium text-muted-foreground mb-4"
      >
        {icon} {title}
        <span className="text-xs">({connectors.length})</span>
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {connectors.map((c) => {
          const connection = connectionByConnector.get(c.id);
          const busy = activatingConnector === c.id;
          return (
            <div
              key={c.id}
              className="flex flex-col gap-2 rounded-lg border border-border bg-card p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-medium text-sm">{c.name}</span>
                <StatusBadge status={connection?.status} />
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed flex-1">
                {c.description}
              </p>
              <div className="flex items-center justify-between gap-2 mt-1">
                <span className="text-[11px] uppercase tracking-wide text-muted-foreground">
                  {c.auth_type === "oauth" ? "OAuth" : "API key"}
                </span>
                {connection ? (
                  <span className="text-xs text-muted-foreground">
                    {connection.status === "connected" ? "Connected" : "Requested"}
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => onActivate(c.id)}
                    disabled={busy}
                    className="inline-flex items-center gap-1.5 rounded-md border border-border px-2.5 py-1 text-xs font-medium transition-colors hover:border-primary/60 hover:text-primary disabled:opacity-50"
                  >
                    {busy ? <Loader2 className="w-3 h-3 animate-spin" /> : null}
                    Connect
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

function StatusBadge({ status }: { status?: string }) {
  if (!status) return null;
  if (status === "connected") {
    return (
      <span className="inline-flex items-center gap-1 text-xs text-primary">
        <CheckCircle2 className="w-3.5 h-3.5" /> Active
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
      <CircleDashed className="w-3.5 h-3.5" /> Pending
    </span>
  );
}
